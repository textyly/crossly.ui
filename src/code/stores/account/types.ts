import type { IDisposable } from '../../types.js';
import type { SignInResult } from '../../backend/auth/types.js';
import type { AccountResponse } from '@textyly/crossly-client-auth-contracts';

export interface IAccountStore extends IDisposable {
    get account(): AccountResponse;

    loginAsGuest(): Promise<void>;
    signInAsExternalAccount(): void;
    logOut(): Promise<void>;
    takeSignInResult(): SignInResult | undefined;
}
