import { expect } from 'chai';
import { thread, defaultName } from './consts.js';
import { FakeAuth, FakePatterns } from './mocks.js';
import { createPath, createPattern } from '../data-model/mocks.js';
import { Converter } from '../../../src/code/data-model/converter.js';
import type { ISessionStore } from '../../../src/code/stores/session/types.js';
import { SessionStore } from '../../../src/code/stores/session/sessionStore.js';
import { PatternStore } from '../../../src/code/stores/pattern/patternStore.js';
import { DataModelValidator } from '@textyly/crossly-private-persistence-contracts';
import type { IPatternsRepository, OpenedPattern } from '../../../src/code/repositories/patterns/types.js';
import { PatternsRepository } from '../../../src/code/repositories/patterns/patternsRepository.js';

describe('pattern store', () => {
    function createStore(opened?: OpenedPattern) {
        const auth = new FakeAuth();
        const client = new FakePatterns();
        const session = new SessionStore(auth);
        const converter = new Converter();
        const validator = new DataModelValidator();
        const repository = new PatternsRepository(client, converter, validator);
        const blank = { name: defaultName, drawing: createPattern() };
        const store = new PatternStore(repository, session, opened ?? blank);

        return { auth, client, store };
    }

    const oneDot = () => createPattern(createPath(thread, [[1, 1]]));
    const oneSegment = () => createPattern(createPath(thread, [[1, 1], [2, 2]]));
    const twoSegments = () => createPattern(createPath(thread, [[1, 1], [2, 2], [3, 1]]));
    const empty = () => createPattern(createPath(thread, []));

    it('writes nothing when nothing changed', async () => {
        const { auth, client, store } = createStore();

        await store.save();

        expect(client.requests).to.have.length(0);
        expect(auth.started).to.equal(0);
    });

    it('creates no guest for a single dot, which is not a stitch yet', async () => {
        const { auth, client, store } = createStore();

        store.change(oneDot());
        await store.save();

        expect(client.requests).to.have.length(0);
        expect(auth.started).to.equal(0);
    });

    it('creates a guest and a pattern with the default name for the first segment', async () => {
        const { auth, client, store } = createStore();

        store.change(oneSegment());
        await store.save();

        expect(auth.started).to.equal(1);
        expect(client.requests).to.have.length(1);
        expect(client.requests[0].kind).to.equal('create');
        expect(client.requests[0].model.name).to.equal(defaultName);
        expect(client.requests[0].model.pattern[0].needlePath.indexesX).to.deep.equal([1, 2]);
    });

    it('replaces the same pattern after a later change, with the same guest', async () => {
        const { auth, client, store } = createStore();

        store.change(oneSegment());
        await store.save();
        store.change(twoSegments());
        await store.save();

        expect(auth.started).to.equal(1);
        expect(client.requests.map((request) => request.kind)).to.deep.equal(['create', 'replace']);
        expect(client.requests[1].id).to.equal('pattern-1');
        expect(client.requests[1].model.pattern[0].needlePath.indexesX).to.deep.equal([1, 2, 3]);
    });

    it('updates the pattern it was opened with, under its name, once it changes', async () => {
        const opened = { id: 'saved', name: 'Rose', drawing: oneSegment() };
        const { client, store } = createStore(opened);

        await store.save();
        const before = client.requests.length;
        store.change(twoSegments());
        await store.save();

        expect(before).to.equal(0);
        expect(client.requests.map((request) => request.kind)).to.deep.equal(['replace']);
        expect(client.requests[0].id).to.equal('saved');
        expect(client.requests[0].model.name).to.equal('Rose');
    });

    it('creates the pattern with the name it was given before the first save', async () => {
        const { client, store } = createStore();

        store.rename('Rose');
        store.change(oneSegment());
        await store.save();

        expect(client.requests[0].model.name).to.equal('Rose');
    });

    it('sends a new name of a saved pattern, without a change of the drawing', async () => {
        const { client, store } = createStore();

        store.change(oneSegment());
        await store.save();
        store.rename('Rose');
        await store.save();

        expect(client.requests.map((request) => request.kind)).to.deep.equal(['create', 'replace']);
        expect(client.requests[1].model.name).to.equal('Rose');
    });

    const noNames = [undefined, null, '', '   '] as unknown as string[];

    it('cannot be made from a pattern without a name', () => {
        const repository = {} as IPatternsRepository;
        const session = {} as ISessionStore;

        const drawing = createPattern();

        noNames.forEach((name) => expect(() => new PatternStore(repository, session, { name, drawing })).to.throw(/name/));
    });

    it('says the name it saves under', () => {
        const { store } = createStore();

        const before = store.name;
        store.rename('Rose');

        expect([before, store.name]).to.deep.equal([defaultName, 'Rose']);
    });

    it('refuses a missing or blank name and keeps the one it has', async () => {
        const { client, store } = createStore();

        store.rename('Rose');
        noNames.forEach((name) => expect(() => store.rename(name)).to.throw(/name/));
        store.change(oneSegment());
        await store.save();

        expect(client.requests[0].model.name).to.equal('Rose');
    });

    it('writes nothing and creates no guest for a name alone', async () => {
        const { auth, client, store } = createStore();

        store.rename('Rose');
        await store.save();

        expect(client.requests).to.have.length(0);
        expect(auth.started).to.equal(0);
    });

    it('sends nothing again until there is a new change', async () => {
        const { client, store } = createStore();

        store.change(oneSegment());
        await store.save();
        await store.save();

        expect(client.requests).to.have.length(1);
    });

    it('saves the empty drawing when everything is undone after a save', async () => {
        const { client, store } = createStore();

        store.change(oneSegment());
        await store.save();
        store.change(empty());
        await store.save();

        expect(client.requests[1].kind).to.equal('replace');
        expect(client.requests[1].model.pattern).to.have.length(0);
    });

    it('sends one request at a time', async () => {
        const { client, store } = createStore();

        store.change(oneSegment());
        await Promise.all([store.save(), store.save()]);

        expect(client.requests).to.have.length(1);
    });

    it('saves a change made during a save with the next one', async () => {
        const { client, store } = createStore();
        let release!: () => void;
        client.hold = new Promise<void>((resolve) => (release = resolve));

        store.change(oneSegment());
        const saving = store.save();
        store.change(twoSegments());
        release();
        await saving;
        await store.save();

        expect(client.requests.map((request) => request.kind)).to.deep.equal(['create', 'replace']);
    });

    it('waits for a running save, then saves what changed during it, before it is done', async () => {
        const { client, store } = createStore();
        let release!: () => void;
        client.hold = new Promise<void>((resolve) => (release = resolve));

        store.change(oneSegment());
        const saving = store.save();
        store.change(twoSegments());
        const flushing = store.flush();
        release();
        await Promise.all([saving, flushing]);

        expect(client.requests.map((request) => request.kind)).to.deep.equal(['create', 'replace']);
    });

    it('tries again after a failed save', async () => {
        const { client, store } = createStore();
        client.failure = new Error('offline');

        store.change(oneSegment());
        const failed = await store.save().then(() => false, () => true);
        client.failure = undefined;
        await store.save();

        expect(failed).to.equal(true);
        expect(client.requests.map((request) => request.kind)).to.deep.equal(['create', 'create']);
    });
});
