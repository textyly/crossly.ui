import { expect } from 'chai';
import type { Backend } from '../../../src/code/backend/types.js';
import { StoresFactory } from '../../../src/code/stores/factory.js';
import { HttpError } from '../../../src/code/backend/http/httpError.js';
import type { AccountResponse } from '@textyly/crossly-client-auth-contracts';
import { AccountStore } from '../../../src/code/stores/account/accountStore.js';
import type { IAuthClient, SignInResult } from '../../../src/code/backend/auth/types.js';

type Script = {
    login?: () => Promise<AccountResponse>;
    logOut?: () => Promise<void>;
    result?: SignInResult;
};

const guest: AccountResponse = { account: 'guest' };
const google: AccountResponse = { account: 'google', email: 'a@b.c' };

function createAuth(script: Script = {}): { auth: IAuthClient; calls: string[] } {
    const calls: string[] = [];

    const auth: IAuthClient = {
        login: () => { calls.push('login'); return script.login ? script.login() : Promise.resolve(guest); },
        signIn: () => { calls.push('signIn'); },
        logOut: () => { calls.push('logOut'); return script.logOut ? script.logOut() : Promise.resolve(); },
        takeSignInResult: () => script.result,
    };

    return { auth, calls };
}

describe('account store', () => {
    describe('logging in as a guest', () => {
        it('holds the account that Auth answered, a guest for a new visitor', async () => {
            const { auth, calls } = createAuth();
            const store = new AccountStore(auth);

            await store.loginAsGuest();

            expect(store.account).to.deep.equal(guest);
            expect(calls).to.deep.equal(['login']);
        });

        it('holds the account of a returning visitor, who is not turned into a guest', async () => {
            const { auth } = createAuth({ login: async () => google });
            const store = new AccountStore(auth);

            await store.loginAsGuest();

            expect(store.account).to.deep.equal(google);
        });

        it('fails when Auth fails, and has no account', async () => {
            const { auth } = createAuth({ login: () => Promise.reject(new HttpError(503, 'down')) });
            const store = new AccountStore(auth);

            const error = await store.loginAsGuest().catch((caught) => caught);

            expect(error.status).to.equal(503);
            expect(() => store.account).to.throw(/not logged in/);
        });

        it('has no account before it logged in', () => {
            const { auth } = createAuth();
            const store = new AccountStore(auth);

            expect(() => store.account).to.throw(/not logged in/);
        });
    });

    describe('creating it with the factory', () => {
        it('gives a store that is already logged in, after one login', async () => {
            const { auth, calls } = createAuth({ login: async () => google });

            const store = await new StoresFactory().createAccountStore({ auth } as Backend);

            expect(store.account).to.deep.equal(google);
            expect(calls).to.deep.equal(['login']);
        });

        it('gives no store when the login fails', async () => {
            const { auth } = createAuth({ login: () => Promise.reject(new HttpError(503, 'down')) });

            const error = await new StoresFactory().createAccountStore({ auth } as Backend).catch((caught) => caught);

            expect(error.status).to.equal(503);
        });
    });

    describe('signing in and out', () => {
        it('goes to the sign-in address of the external account', () => {
            const { auth, calls } = createAuth();
            const store = new AccountStore(auth);

            store.signInAsExternalAccount();

            expect(calls).to.deep.equal(['signIn']);
        });

        it('hands over the result of a sign-in', () => {
            const { auth } = createAuth({ result: 'failed' });
            const store = new AccountStore(auth);

            expect(store.takeSignInResult()).to.equal('failed');
        });

        it('logs out', async () => {
            const { auth, calls } = createAuth();
            const store = new AccountStore(auth);

            await store.logOut();

            expect(calls).to.deep.equal(['logOut']);
        });

        it('fails when logging out fails', async () => {
            const { auth } = createAuth({ logOut: () => Promise.reject(new HttpError(500, 'broken')) });
            const store = new AccountStore(auth);

            const error = await store.logOut().catch((caught) => caught);

            expect(error.status).to.equal(500);
        });
    });
});
