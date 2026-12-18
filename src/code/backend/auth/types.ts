import type { signInResults } from './consts.js';
import type { MeResponse, SessionResponse } from '@textyly/crossly-client-auth-contracts';

export type SignInResult = (typeof signInResults)[number];

export type SignInPage = {
    location: Pick<Location, 'href' | 'assign'>;
    history: Pick<History, 'replaceState'>;
};

export interface IAuthClient {
    startSession(): Promise<SessionResponse>;
    me(): Promise<MeResponse>;
    signIn(): void;
    confirmSignIn(): Promise<SessionResponse>;
    signOut(): Promise<void>;
    takeSignInResult(): SignInResult | undefined;
}
