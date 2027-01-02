import { expect } from 'chai';
import type { VoidListener } from '../../../src/code/types.js';
import { AccountHandler } from '../../../src/code/handlers/account.js';
import type { SignInResult } from '../../../src/code/backend/auth/types.js';
import type { AccountResponse } from '@textyly/crossly-client-auth-contracts';
import type { IAccountStore } from '../../../src/code/stores/account/types.js';
import type { AccountView, IAccountContent } from '../../../src/code/dialog/types.js';
import type { ICurrentPatternStore } from '../../../src/code/stores/currentPattern/types.js';

describe('account handler', () => {
    const logError = console.error;

    function createHandler(account: AccountResponse, result?: SignInResult, saveFailure?: Error) {
        const calls: string[] = [];
        const views: AccountView[] = [];
        const press = new Map<string, VoidListener>();
        const button = (name: string) => (listener: VoidListener) => { press.set(name, listener); return () => { }; };

        const content = {
            present: (view: AccountView) => { views.push(view); },
            show: () => calls.push('show'),
            hide: () => calls.push('hide'),
            onSignIn: button('signIn'),
            onSignOut: button('signOut'),
        };
        const accountStore = {
            account,
            takeSignInResult: () => result,
            signInAsExternalAccount: () => { calls.push('sign in'); },
            logOut: async () => { calls.push('log out'); },
        };
        const store = {
            flush: async () => {
                calls.push('save');
                if (saveFailure) {
                    throw saveFailure;
                }
            },
        };
        const page = { reload: () => calls.push('reload') };
        const handler = new AccountHandler(
            content as unknown as IAccountContent,
            accountStore as unknown as IAccountStore,
            store as unknown as ICurrentPatternStore,
            page);
        handler.startListening();

        const click = async (name: string) => { await press.get(name)?.({}); };
        const names = () => views.map((view) => view.name);

        return { calls, views, click, names };
    }

    const guest: AccountResponse = { account: 'guest' };
    const google: AccountResponse = { account: 'google', email: 'someone@example.com' };

    afterEach(() => (console.error = logError));

    it('shows a guest who can sign in', () => {
        const { views } = createHandler(guest);

        expect(views).to.deep.equal([{ name: 'guest' }]);
    });

    it('shows who is signed in', () => {
        const { views } = createHandler(google);

        expect(views).to.deep.equal([{ name: 'signedIn', email: 'someone@example.com' }]);
    });

    it('says when a sign-in failed', () => {
        const { calls, names } = createHandler(guest, 'failed');

        expect(names()).to.deep.equal(['guest', 'signInFailed']);
        expect(calls).to.deep.equal(['show']);
    });

    it('saves the pattern before it leaves for Google', async () => {
        const { calls, click } = createHandler(guest);

        await click('signIn');

        expect(calls).to.deep.equal(['save', 'sign in']);
    });

    it('stays on the page when the pattern cannot be saved', async () => {
        console.error = () => { };
        const { calls, names, click } = createHandler(guest, undefined, new Error('offline'));

        await click('signIn');

        expect(calls).to.deep.equal(['save']);
        expect(names()).to.deep.equal(['guest', 'signInFailed']);
    });

    it('saves, logs out and reloads the page', async () => {
        const { calls, click } = createHandler(google);

        await click('signOut');

        expect(calls).to.deep.equal(['save', 'log out', 'reload']);
    });
});
