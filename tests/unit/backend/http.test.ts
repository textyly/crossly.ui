import { expect } from 'chai';
import { patient, hasty } from './consts.js';
import { HttpError } from '../../../src/code/backend/http/httpError.js';
import { HttpClient } from '../../../src/code/backend/http/httpClient.js';
import { createFetcher, createSilentFetcher, empty, json } from './mocks.js';

describe('http client', () => {
    it('reads a JSON answer', async () => {
        const { fetcher, requests } = createFetcher(() => json({ name: 'a' }));
        const http = new HttpClient(fetcher, patient);

        const answer = await http.get<{ name: string }>('/x');

        expect(answer).to.deep.equal({ name: 'a' });
        expect(requests[0].method).to.equal('GET');
        expect(requests[0].path).to.equal('/x');
    });

    it('answers undefined when the body is empty', async () => {
        const { fetcher } = createFetcher(() => empty(204));
        const http = new HttpClient(fetcher, patient);

        const answer = await http.delete('/x');

        expect(answer).to.equal(undefined);
    });

    it('sends an object as JSON', async () => {
        const { fetcher, requests } = createFetcher(() => json({}));
        const http = new HttpClient(fetcher, patient);

        await http.put('/x', { theme: 'dark' });

        expect(requests[0].method).to.equal('PUT');
        expect(requests[0].headers.get('Content-Type')).to.equal('application/json');
        expect(requests[0].body).to.equal('{"theme":"dark"}');
    });

    it('sends a blob as bytes', async () => {
        const { fetcher, requests } = createFetcher(() => json({}));
        const http = new HttpClient(fetcher, patient);
        const bytes = new Blob(['abc']);

        await http.post('/x', bytes);

        expect(requests[0].headers.get('Content-Type')).to.equal('application/octet-stream');
        expect(requests[0].body).to.equal(bytes);
    });

    it('sends no body and no content type when there is none', async () => {
        const { fetcher, requests } = createFetcher(() => json({}));
        const http = new HttpClient(fetcher, patient);

        await http.post('/x');

        expect(requests[0].body).to.equal(undefined);
        expect(requests[0].headers.has('Content-Type')).to.equal(false);
    });

    it('reads bytes', async () => {
        const { fetcher } = createFetcher(() => new Response('abc'));
        const http = new HttpClient(fetcher, patient);

        const blob = await http.getBlob('/x');

        expect(await blob.text()).to.equal('abc');
    });

    it('throws an error with the status when the answer is not successful', async () => {
        const { fetcher } = createFetcher(() => json({ error: 'no' }, 401));
        const http = new HttpClient(fetcher, patient);

        const error = await http.get<string>('/x').catch((caught) => caught);

        expect(error).to.be.instanceOf(HttpError);
        expect(error.status).to.equal(401);
    });

    it('throws an error with the status when reading bytes fails', async () => {
        const { fetcher } = createFetcher(() => empty(404));
        const http = new HttpClient(fetcher, patient);

        const error = await http.getBlob('/x').catch((caught) => caught);

        expect(error).to.be.instanceOf(HttpError);
        expect(error.status).to.equal(404);
    });

    it('gives up on a request that is not answered in time', async () => {
        const fetcher = createSilentFetcher();
        const http = new HttpClient(fetcher, hasty);

        const name = await http.get('/x').then(() => '', (error: Error) => error.name);

        expect(name).to.equal('TimeoutError');
    });
});
