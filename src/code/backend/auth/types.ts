import type { signInResults } from './consts.js';
import type { AccountResponse } from '@textyly/crossly-client-auth-contracts';

export type SignInResult = (typeof signInResults)[number];

export type SignInPage = {
    location: Pick<Location, 'href' | 'assign'>;
    history: Pick<History, 'replaceState'>;
};

export interface IAuthClient {
    login(): Promise<AccountResponse>;
    signIn(): void;
    logOut(): Promise<void>;
    takeSignInResult(): SignInResult | undefined;
}
