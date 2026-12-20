import { expect } from 'chai';
import type { VoidListener } from '../../../src/code/types.js';
import { AccountHandler } from '../../../src/code/handlers/account.js';
import type { SignInResult } from '../../../src/code/backend/auth/types.js';
import type { IPatternStore } from '../../../src/code/stores/pattern/types.js';
import type { AccountView, IAccountContent } from '../../../src/code/dialog/types.js';
import type { ISessionStore, SessionChangeListener, SessionState } from '../../../src/code/stores/session/types.js';

describe('account handler', () => {
    const logError = console.error;

    function createHandler(state: SessionState, result?: SignInResult, saveFailure?: Error) {
        const calls: string[] = [];
        const views: AccountView[] = [];
        const press = new Map<string, VoidListener>();
        const button = (name: string) => (listener: VoidListener) => { press.set(name, listener); return () => { }; };
        let change: SessionChangeListener = () => { };

        const content = {
            present: (view: AccountView) => { views.push(view); },
            show: () => calls.push('show'),
            hide: () => calls.push('hide'),
            onSignIn: button('signIn'),
            onSignOut: button('signOut'),
            onSwitchAccount: button('switch'),
            onStayGuest: button('stay'),
        };
        const session = {
            state,
            takeSignInResult: () => result,
            signIn: () => { calls.push('sign in'); },
            signOut: async () => { calls.push('sign out'); },
            confirmSignIn: async () => { calls.push('confirm'); },
            onChange: (listener: SessionChangeListener) => { change = listener; return () => { }; },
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
        const handler = new AccountHandler(content as unknown as IAccountContent, session as unknown as ISessionStore, store as unknown as IPatternStore, page);
        handler.startListening();

        const click = async (name: string) => { await press.get(name)?.({}); };
        const report = (next: SessionState) => change({ state: next });
        const names = () => views.map((view) => view.name);

        return { calls, views, click, report, names };
    }

    const guest: SessionState = { status: 'active', clientId: 'a', guest: true };
    const account: SessionState = { status: 'active', clientId: 'b', guest: false, email: 'someone@example.com' };

    afterEach(() => (console.error = logError));

    it('shows whether someone is signed in, and follows the session', () => {
        const { views, report } = createHandler(guest);

        report(account);

        expect(views).to.deep.equal([{ name: 'guest' }, { name: 'signedIn', email: 'someone@example.com' }]);
    });

    it('asks before switching, and keeps asking when the session changes', () => {
        const { calls, names, report } = createHandler(guest, 'confirm');

        report(guest);

        expect(names()).to.deep.equal(['guest', 'switchAccount']);
        expect(calls).to.deep.equal(['show']);
    });

    it('says when a sign-in failed', () => {
        const { calls, names } = createHandler(guest, 'failed');

        expect(names()).to.deep.equal(['guest', 'signInFailed']);
        expect(calls).to.deep.equal(['show']);
    });

    it('saves the drawing before it leaves for Google', async () => {
        const { calls, click } = createHandler(guest);

        await click('signIn');

        expect(calls).to.deep.equal(['save', 'sign in']);
    });

    it('stays on the page when the drawing cannot be saved', async () => {
        console.error = () => { };
        const { calls, names, click } = createHandler(guest, undefined, new Error('offline'));

        await click('signIn');

        expect(calls).to.deep.equal(['save']);
        expect(names()).to.deep.equal(['guest', 'signInFailed']);
    });

    it('saves, signs out and reloads the page', async () => {
        const { calls, click } = createHandler(account);

        await click('signOut');

        expect(calls).to.deep.equal(['save', 'sign out', 'reload']);
    });

    it('switches the account and reloads the page', async () => {
        const { calls, click } = createHandler(guest, 'confirm');

        await click('switch');

        expect(calls).to.deep.equal(['show', 'confirm', 'reload']);
    });

    it('closes the window and follows the session again when the guest stays', async () => {
        const { calls, names, click, report } = createHandler(guest, 'confirm');

        await click('stay');
        report(account);

        expect(calls).to.deep.equal(['show', 'hide']);
        expect(names()).to.deep.equal(['guest', 'switchAccount', 'guest', 'signedIn']);
    });
});
