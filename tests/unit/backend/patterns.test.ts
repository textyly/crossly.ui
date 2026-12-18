import { expect } from 'chai';
import { patient, model } from './consts.js';
import { createFetcher, empty, json } from './mocks.js';
import { HttpClient } from '../../../src/code/backend/http/httpClient.js';
import { PatternsClient } from '../../../src/code/backend/patterns/patternsClient.js';
import { GzipCompressor } from '../../../src/code/backend/patterns/gzipCompressor.js';

describe('gzip compressor', () => {
    it('gives the same model back', async () => {
        const compressor = new GzipCompressor();

        const compressed = await compressor.compress(model);
        const answer = await compressor.decompress(compressed);

        expect(answer).to.deep.equal(model);
    });

    it('makes gzip bytes', async () => {
        const compressor = new GzipCompressor();

        const compressed = await compressor.compress(model);
        const bytes = new Uint8Array(await compressed.arrayBuffer());

        expect(bytes[0]).to.equal(0x1f);
        expect(bytes[1]).to.equal(0x8b);
    });
});

describe('patterns client', () => {
    it('lists the summaries', async () => {
        const summary = { id: 'a', name: 'n', columns: 10, rows: 10, updatedAt: '2026-12-18T00:00:00.000Z' };
        const { fetcher, requests } = createFetcher(() => json({ patterns: [summary] }));
        const patterns = new PatternsClient(new HttpClient(fetcher, patient), new GzipCompressor());

        const answer = await patterns.list();

        expect(answer).to.deep.equal([summary]);
        expect(requests[0].path).to.equal('/api/v1/patterns');
    });

    it('reads a pattern and unpacks it', async () => {
        const compressor = new GzipCompressor();
        const compressed = await compressor.compress(model);
        const { fetcher, requests } = createFetcher(() => new Response(compressed));
        const patterns = new PatternsClient(new HttpClient(fetcher, patient), compressor);

        const answer = await patterns.get('abc');

        expect(answer).to.deep.equal(model);
        expect(requests[0].path).to.equal('/api/v1/patterns/abc');
    });

    it('creates a pattern from packed bytes and answers its id', async () => {
        const { fetcher, requests } = createFetcher(() => json({ id: 'new-id' }, 201));
        const patterns = new PatternsClient(new HttpClient(fetcher, patient), new GzipCompressor());

        const id = await patterns.create(model);

        expect(id).to.equal('new-id');
        expect(requests[0].method).to.equal('POST');
        expect(requests[0].headers.get('Content-Type')).to.equal('application/octet-stream');
        expect(requests[0].body).to.be.instanceOf(Blob);
    });

    it('replaces a pattern with PUT', async () => {
        const { fetcher, requests } = createFetcher(() => empty(200));
        const patterns = new PatternsClient(new HttpClient(fetcher, patient), new GzipCompressor());

        await patterns.replace('abc', model);

        expect(requests[0].method).to.equal('PUT');
        expect(requests[0].path).to.equal('/api/v1/patterns/abc');
        expect(requests[0].body).to.be.instanceOf(Blob);
    });

    it('renames a pattern with the field the service expects', async () => {
        const { fetcher, requests } = createFetcher(() => empty(200));
        const patterns = new PatternsClient(new HttpClient(fetcher, patient), new GzipCompressor());

        await patterns.rename('abc', 'new name');

        expect(requests[0].method).to.equal('PATCH');
        expect(requests[0].path).to.equal('/api/v1/patterns/abc');
        expect(requests[0].body).to.equal('{"name":"new name"}');
    });

    it('removes a pattern', async () => {
        const { fetcher, requests } = createFetcher(() => empty(204));
        const patterns = new PatternsClient(new HttpClient(fetcher, patient), new GzipCompressor());

        await patterns.remove('abc');

        expect(requests[0].method).to.equal('DELETE');
        expect(requests[0].path).to.equal('/api/v1/patterns/abc');
    });

    it('does not let an id change the address', async () => {
        const { fetcher, requests } = createFetcher(() => empty(204));
        const patterns = new PatternsClient(new HttpClient(fetcher, patient), new GzipCompressor());

        await patterns.remove('../preferences');

        expect(requests[0].path).to.equal('/api/v1/patterns/..%2Fpreferences');
    });

    it('throws an error with the status when the pattern is not there', async () => {
        const { fetcher } = createFetcher(() => json({ error: 'no such pattern' }, 404));
        const patterns = new PatternsClient(new HttpClient(fetcher, patient), new GzipCompressor());

        const error = await patterns.get('abc').catch((caught) => caught);

        expect(error.status).to.equal(404);
    });
});
