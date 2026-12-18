import { expect } from 'chai';
import { never, often, thread } from './consts.js';
import { FakeAuth, FakePatterns } from './mocks.js';
import { createPath, createPattern } from '../data-model/mocks.js';
import { Converter } from '../../../src/code/data-model/converter.js';
import type { PatternConfig } from '../../../src/code/config/types.js';
import { SessionStore } from '../../../src/code/stores/session/sessionStore.js';
import { PatternStore } from '../../../src/code/stores/pattern/patternStore.js';
import { DataModelValidator, type IDataModelValidator } from '@textyly/crossly-private-persistence-contracts';

describe('pattern store', () => {
    const stores: PatternStore[] = [];

    function createStore(config: PatternConfig = never, validator: IDataModelValidator = new DataModelValidator()) {
        const auth = new FakeAuth();
        const client = new FakePatterns();
        const session = new SessionStore(auth);
        const converter = new Converter();
        const store = new PatternStore(client, session, converter, validator, config);
        stores.push(store);

        return { auth, client, store };
    }

    const oneDot = () => createPattern(createPath(thread, [[1, 1]]));
    const oneSegment = () => createPattern(createPath(thread, [[1, 1], [2, 2]]));
    const twoSegments = () => createPattern(createPath(thread, [[1, 1], [2, 2], [3, 1]]));
    const empty = () => createPattern(createPath(thread, []));

    afterEach(() => {
        stores.splice(0).forEach((store) => store.dispose());
    });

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

    it('creates a guest and an untitled pattern for the first segment', async () => {
        const { auth, client, store } = createStore();

        store.change(oneSegment());
        await store.save();

        expect(auth.started).to.equal(1);
        expect(client.requests).to.have.length(1);
        expect(client.requests[0].kind).to.equal('create');
        expect(client.requests[0].model.name).to.equal('Untitled');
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

    it('sends nothing that the rules refuse', async () => {
        const refusing: IDataModelValidator = { validate: () => ({ path: 'some.path', reason: 'is not right' }) };
        const { auth, client, store } = createStore(never, refusing);

        store.change(oneSegment());
        const message = await store.save().then(() => '', (error: Error) => error.message);

        expect(message).to.equal('some.path is not right');
        expect(client.requests).to.have.length(0);
        expect(auth.started).to.equal(0);
    });

    it('saves by itself on the interval of the config', async () => {
        const { client, store } = createStore(often);

        store.change(oneSegment());
        await new Promise((resolve) => setTimeout(resolve, 40));

        expect(client.requests).to.have.length(1);
    });
});
