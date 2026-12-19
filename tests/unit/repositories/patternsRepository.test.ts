import { expect } from 'chai';
import { FakePatterns } from '../stores/mocks.js';
import { thread } from '../stores/consts.js';
import { dataModel } from '../data-model/consts.js';
import { createPath, createPattern } from '../data-model/mocks.js';
import { Converter } from '../../../src/code/data-model/converter.js';
import { DataModelValidator, type IDataModelValidator } from '@textyly/crossly-private-persistence-contracts';
import { PatternsRepository } from '../../../src/code/repositories/patterns/patternsRepository.js';

describe('patterns repository', () => {
    const drawn = createPattern(createPath(thread, [[1, 1], [2, 2]]));
    const refusing: IDataModelValidator = { validate: () => ({ path: 'some.path', reason: 'is not right' }) };
    const summary = { id: 'pattern-9', name: 'Rose', columns: 1100, rows: 1100, updatedAt: '2026-12-18T12:00:00.000Z' };

    function createRepository(validator: IDataModelValidator = new DataModelValidator()) {
        const client = new FakePatterns();
        const converter = new Converter();
        const repository = new PatternsRepository(client, converter, validator);

        client.model = dataModel;

        return { client, repository };
    }

    const messageOf = (request: Promise<unknown>) => request.then(() => '', (error: Error) => error.message);

    it('lists the summaries as the service gives them', async () => {
        const { client, repository } = createRepository();
        client.saved = [summary];

        const summaries = await repository.list();

        expect(summaries).to.deep.equal([summary]);
    });

    it('gets a persisted pattern with its id, name and drawing', async () => {
        const { client, repository } = createRepository();

        const persisted = await repository.get('pattern-9');

        expect(client.fetched).to.deep.equal(['pattern-9']);
        expect(persisted.id).to.equal('pattern-9');
        expect(persisted.name).to.equal('pattern-9');
        expect(persisted.drawing.stitch).to.have.length(dataModel.pattern.length);
    });

    it('gets several patterns in the order of the ids', async () => {
        const { client, repository } = createRepository();

        const persisted = await repository.getMany(['b', 'a', 'c']);

        expect(client.fetched).to.deep.equal(['b', 'a', 'c']);
        expect(persisted.map((pattern) => pattern.id)).to.deep.equal(['b', 'a', 'c']);
    });

    it('creates a pattern and gives it back with its id', async () => {
        const { client, repository } = createRepository();

        const persisted = await repository.create({ name: 'Rose', drawing: drawn });

        expect(persisted).to.deep.equal({ id: 'pattern-1', name: 'Rose', drawing: drawn });
        expect(client.requests[0].model.name).to.equal('Rose');
        expect(client.requests[0].model.pattern[0].needlePath.indexesX).to.deep.equal([1, 2]);
    });

    it('replaces the pattern that has the given id', async () => {
        const { client, repository } = createRepository();

        await repository.replace('pattern-9', { name: 'Rose', drawing: drawn });

        expect(client.requests[0].kind).to.equal('replace');
        expect(client.requests[0].id).to.equal('pattern-9');
    });

    it('gives nothing that the rules refuse', async () => {
        const { repository } = createRepository(refusing);

        const message = await messageOf(repository.get('pattern-9'));

        expect(message).to.equal('some.path is not right');
    });

    it('sends nothing that the rules refuse', async () => {
        const { client, repository } = createRepository(refusing);

        const created = await messageOf(repository.create({ name: 'Rose', drawing: drawn }));
        const replaced = await messageOf(repository.replace('pattern-9', { name: 'Rose', drawing: drawn }));

        expect([created, replaced]).to.deep.equal(['some.path is not right', 'some.path is not right']);
        expect(client.requests).to.have.length(0);
    });
});
