import type { IDisposable, Listener, VoidUnsubscribe } from '../../types.js';
import type { SignInResult } from '../../backend/auth/types.js';

export type SessionState =
    | { status: 'unknown' }
    | { status: 'none' }
    | { status: 'lost' }
    | { status: 'active'; clientId: string; guest: boolean; email?: string };

export type SessionChangeEvent = { state: SessionState };
export type SessionChangeListener = Listener<SessionChangeEvent>;

export interface ISessionStore extends IDisposable {
    get state(): SessionState;

    restore(): Promise<void>;
    ensure(): Promise<void>;
    reportLost(): void;

    signIn(): void;
    confirmSignIn(): Promise<void>;
    signOut(): Promise<void>;
    takeSignInResult(): SignInResult | undefined;

    onChange(listener: SessionChangeListener): VoidUnsubscribe;
}
