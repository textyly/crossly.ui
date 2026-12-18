import { expect } from 'chai';
import { HttpError } from '../../../src/code/backend/http/httpError.js';
import type { IAuthClient, SignInResult } from '../../../src/code/backend/auth/types.js';
import { SessionStore } from '../../../src/code/stores/session/sessionStore.js';
import { SessionLostError } from '../../../src/code/stores/session/sessionLostError.js';
import type { SessionState } from '../../../src/code/stores/session/types.js';

type Session = { clientId: string; guest: boolean };
type Me = Session & { email?: string };

type Script = {
    me?: () => Promise<Me>;
    startSession?: () => Promise<Session>;
    signOut?: () => Promise<void>;
    result?: SignInResult;
};

const guest = { clientId: 'guest-1', guest: true };
const account = { clientId: 'account-1', guest: false, email: 'a@b.c' };

function noSession(): Promise<Me> {
    return Promise.reject(new HttpError(401, 'no session'));
}

function createAuth(script: Script = {}): { auth: IAuthClient; calls: string[] } {
    const calls: string[] = [];

    const auth: IAuthClient = {
        me: () => { calls.push('me'); return script.me ? script.me() : noSession(); },
        startSession: () => { calls.push('startSession'); return script.startSession ? script.startSession() : Promise.resolve(guest); },
        signIn: () => { calls.push('signIn'); },
        confirmSignIn: async () => { calls.push('confirmSignIn'); return account; },
        signOut: () => { calls.push('signOut'); return script.signOut ? script.signOut() : Promise.resolve(); },
        takeSignInResult: () => script.result,
    };

    return { auth, calls };
}

function defer<T>(): { promise: Promise<T>; resolve: (value: T) => void; reject: (error: unknown) => void } {
    let resolve!: (value: T) => void;
    let reject!: (error: unknown) => void;
    const promise = new Promise<T>((done, fail) => { resolve = done; reject = fail; });
    return { promise, resolve, reject };
}

describe('session store', () => {
    it('knows nothing before it is asked', () => {
        const { auth } = createAuth();
        const store = new SessionStore(auth);

        expect(store.state).to.deep.equal({ status: 'unknown' });
    });

    describe('restore', () => {
        it('writes nothing for a new visitor: no session is started', async () => {
            const { auth, calls } = createAuth();
            const store = new SessionStore(auth);

            await store.restore();

            expect(store.state).to.deep.equal({ status: 'none' });
            expect(calls).to.deep.equal(['me']);
        });

        it('recognises a returning visitor and rolls the session forward', async () => {
            const { auth, calls } = createAuth({ me: async () => account });
            const store = new SessionStore(auth);

            await store.restore();

            expect(store.state).to.deep.equal({ status: 'active', clientId: 'account-1', guest: false, email: 'a@b.c' });
            expect(calls).to.deep.equal(['me', 'startSession']);
        });

        it('recognises a returning guest', async () => {
            const { auth } = createAuth({ me: async () => guest });
            const store = new SessionStore(auth);

            await store.restore();

            expect(store.state).to.deep.include({ status: 'active', clientId: 'guest-1', guest: true });
        });

        it('fails on other errors and does not start a session', async () => {
            const { auth, calls } = createAuth({ me: () => Promise.reject(new HttpError(500, 'broken')) });
            const store = new SessionStore(auth);

            const error = await store.restore().catch((caught) => caught);

            expect(error.status).to.equal(500);
            expect(store.state).to.deep.equal({ status: 'unknown' });
            expect(calls).to.deep.equal(['me']);
        });
    });

    describe('ensure', () => {
        it('starts a guest session when there is none', async () => {
            const { auth, calls } = createAuth();
            const store = new SessionStore(auth);
            await store.restore();

            await store.ensure();

            expect(store.state).to.deep.equal({ status: 'active', clientId: 'guest-1', guest: true });
            expect(calls).to.deep.equal(['me', 'startSession']);
        });

        it('does nothing when a session is active', async () => {
            const { auth, calls } = createAuth({ me: async () => guest });
            const store = new SessionStore(auth);
            await store.restore();
            calls.length = 0;

            await store.ensure();

            expect(calls).to.deep.equal([]);
        });

        it('sends one request for calls made at the same time', async () => {
            const started = defer<Session>();
            const { auth, calls } = createAuth({ startSession: () => started.promise });
            const store = new SessionStore(auth);
            await store.restore();

            const first = store.ensure();
            const second = store.ensure();
            started.resolve(guest);
            await Promise.all([first, second]);

            expect(calls.filter((call) => call === 'startSession')).to.have.length(1);
        });

        it('waits for a restore in progress, so a returning visitor does not get a new guest', async () => {
            const asked = defer<Me>();
            const { auth, calls } = createAuth({ me: () => asked.promise, startSession: async () => account });
            const store = new SessionStore(auth);

            const restoring = store.restore();
            const ensuring = store.ensure();
            asked.resolve(account);
            await Promise.all([restoring, ensuring]);

            expect(store.state).to.deep.include({ status: 'active', clientId: 'account-1', guest: false });
            expect(calls).to.deep.equal(['me', 'startSession']);
        });

        it('is not overwritten by a restore that finds nobody, when it runs after it', async () => {
            const asked = defer<Me>();
            const { auth } = createAuth({ me: () => asked.promise });
            const store = new SessionStore(auth);

            const restoring = store.restore();
            const ensuring = store.ensure();
            asked.reject(new HttpError(401, 'no session'));
            await Promise.all([restoring, ensuring]);

            expect(store.state).to.deep.equal({ status: 'active', clientId: 'guest-1', guest: true });
        });

        it('can try again after a failure', async () => {
            let fail = true;
            const { auth, calls } = createAuth({ startSession: async () => { if (fail) throw new HttpError(503, 'down'); return guest; } });
            const store = new SessionStore(auth);
            await store.restore();

            const error = await store.ensure().catch((caught) => caught);
            fail = false;
            await store.ensure();

            expect(error.status).to.equal(503);
            expect(store.state).to.deep.include({ status: 'active' });
            expect(calls.filter((call) => call === 'startSession')).to.have.length(2);
        });

        it('refuses to start a new guest once the session was lost', async () => {
            const { auth, calls } = createAuth({ me: async () => guest });
            const store = new SessionStore(auth);
            await store.restore();
            store.reportLost();
            calls.length = 0;

            const error = await store.ensure().catch((caught) => caught);

            expect(error).to.be.instanceOf(SessionLostError);
            expect(calls).to.deep.equal([]);
        });
    });

    describe('reportLost', () => {
        it('marks an active session as lost', async () => {
            const { auth } = createAuth({ me: async () => guest });
            const store = new SessionStore(auth);
            await store.restore();

            store.reportLost();

            expect(store.state).to.deep.equal({ status: 'lost' });
        });

        it('ignores it when there is no session', async () => {
            const { auth } = createAuth();
            const store = new SessionStore(auth);
            await store.restore();

            store.reportLost();

            expect(store.state).to.deep.equal({ status: 'none' });
        });
    });

    describe('signing in and out', () => {
        it('goes to the sign-in address', () => {
            const { auth, calls } = createAuth();
            const store = new SessionStore(auth);

            store.signIn();

            expect(calls).to.deep.equal(['signIn']);
        });

        it('hands over the result of a sign-in', () => {
            const { auth } = createAuth({ result: 'confirm' });
            const store = new SessionStore(auth);

            expect(store.takeSignInResult()).to.equal('confirm');
        });

        it('becomes the account after a confirmed sign-in', async () => {
            const { auth, calls } = createAuth({ me: async () => account });
            const store = new SessionStore(auth);

            await store.confirmSignIn();

            expect(store.state).to.deep.include({ status: 'active', guest: false, email: 'a@b.c' });
            expect(calls).to.deep.equal(['confirmSignIn', 'me', 'startSession']);
        });

        it('has no session after an account signs out', async () => {
            const { auth } = createAuth();
            const store = new SessionStore(auth);

            await store.signOut();

            expect(store.state).to.deep.equal({ status: 'none' });
        });

        it('stays a guest when a guest signs out, because Auth keeps the guest', async () => {
            const { auth } = createAuth({ me: async () => guest });
            const store = new SessionStore(auth);

            await store.signOut();

            expect(store.state).to.deep.include({ status: 'active', guest: true });
        });
    });

    describe('changes', () => {
        it('tells listeners about every change and stops after unsubscribing', async () => {
            const { auth } = createAuth({ me: async () => guest });
            const store = new SessionStore(auth);
            const seen: SessionState[] = [];

            const unsubscribe = store.onChange((event) => seen.push(event.state));
            await store.restore();
            store.reportLost();
            unsubscribe();
            await store.restore();

            expect(seen.map((state) => state.status)).to.deep.equal(['active', 'lost']);
        });
    });
});
