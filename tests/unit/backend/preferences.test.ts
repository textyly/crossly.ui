import { expect } from 'chai';
import { patient } from './consts.js';
import { createFetcher, empty, json } from './mocks.js';
import { HttpClient } from '../../../src/code/backend/http/httpClient.js';
import { PreferencesClient } from '../../../src/code/backend/preferences/preferencesClient.js';

describe('preferences client', () => {
    it('reads the saved preferences', async () => {
        const { fetcher, requests } = createFetcher(() => json({ theme: 'dark' }));
        const preferences = new PreferencesClient(new HttpClient(fetcher, patient));

        const answer = await preferences.get();

        expect(answer).to.deep.equal({ theme: 'dark' });
        expect(requests[0].method).to.equal('GET');
        expect(requests[0].path).to.equal('/api/v1/preferences');
    });

    it('answers undefined when nothing is saved', async () => {
        const { fetcher } = createFetcher(() => json({ error: 'no preferences saved' }, 404));
        const preferences = new PreferencesClient(new HttpClient(fetcher, patient));

        const answer = await preferences.get();

        expect(answer).to.equal(undefined);
    });

    it('does not hide other errors', async () => {
        const { fetcher } = createFetcher(() => json({ error: 'no session' }, 401));
        const preferences = new PreferencesClient(new HttpClient(fetcher, patient));

        const error = await preferences.get().catch((caught) => caught);

        expect(error.status).to.equal(401);
    });

    it('saves with PUT and answers what was stored', async () => {
        const { fetcher, requests } = createFetcher(() => json({ theme: 'light' }));
        const preferences = new PreferencesClient(new HttpClient(fetcher, patient));

        const answer = await preferences.save({ theme: 'light' });

        expect(answer).to.deep.equal({ theme: 'light' });
        expect(requests[0].method).to.equal('PUT');
        expect(requests[0].body).to.equal('{"theme":"light"}');
    });

    it('resets with DELETE', async () => {
        const { fetcher, requests } = createFetcher(() => empty(204));
        const preferences = new PreferencesClient(new HttpClient(fetcher, patient));

        await preferences.reset();

        expect(requests[0].method).to.equal('DELETE');
        expect(requests[0].path).to.equal('/api/v1/preferences');
    });
});
