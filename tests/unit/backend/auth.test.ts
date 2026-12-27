import { expect } from 'chai';
import { patient, pageAddress, guestAccount } from './consts.js';
import { createFetcher, createPage, empty, json } from './mocks.js';
import { AuthClient } from '../../../src/code/backend/auth/authClient.js';
import { HttpClient } from '../../../src/code/backend/http/httpClient.js';

describe('auth client', () => {
    it('logs in with one request', async () => {
        const { fetcher, requests } = createFetcher(() => json(guestAccount, 201));
        const { page } = createPage(pageAddress);
        const auth = new AuthClient(new HttpClient(fetcher, patient), page);

        const answer = await auth.login();

        expect(answer).to.deep.equal(guestAccount);
        expect(requests[0].method).to.equal('POST');
        expect(requests[0].path).to.equal('/api/v1/auth/login');
    });

    it('goes to the sign-in address', () => {
        const { fetcher } = createFetcher(() => json({}));
        const { page, assigned } = createPage(pageAddress);
        const auth = new AuthClient(new HttpClient(fetcher, patient), page);

        auth.signIn();

        expect(assigned).to.deep.equal(['/api/v1/auth/login/google']);
    });

    it('logs out', async () => {
        const { fetcher, requests } = createFetcher(() => empty(204));
        const { page } = createPage(pageAddress);
        const auth = new AuthClient(new HttpClient(fetcher, patient), page);

        await auth.logOut();

        expect(requests[0].method).to.equal('POST');
        expect(requests[0].path).to.equal('/api/v1/auth/logout');
    });

    ['ok', 'already', 'failed'].forEach((result) => {
        it(`reads the sign-in result "${result}" and removes it from the address`, () => {
            const { fetcher } = createFetcher(() => json({}));
            const { page, replaced } = createPage(`${pageAddress}?signIn=${result}&keep=1`);
            const auth = new AuthClient(new HttpClient(fetcher, patient), page);

            const answer = auth.takeSignInResult();

            expect(answer).to.equal(result);
            expect(replaced).to.deep.equal([`${pageAddress}?keep=1`]);
        });
    });

    it('ignores an unknown sign-in result but still removes it from the address', () => {
        const { fetcher } = createFetcher(() => json({}));
        const { page, replaced } = createPage(`${pageAddress}?signIn=other`);
        const auth = new AuthClient(new HttpClient(fetcher, patient), page);

        const answer = auth.takeSignInResult();

        expect(answer).to.equal(undefined);
        expect(replaced).to.deep.equal([pageAddress]);
    });

    it('leaves the address alone when there is no sign-in result', () => {
        const { fetcher } = createFetcher(() => json({}));
        const { page, replaced } = createPage(pageAddress);
        const auth = new AuthClient(new HttpClient(fetcher, patient), page);

        const answer = auth.takeSignInResult();

        expect(answer).to.equal(undefined);
        expect(replaced).to.deep.equal([]);
    });
});
