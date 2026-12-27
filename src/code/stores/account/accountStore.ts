import { Base } from '../../general/base.js';
import type { IAccountStore } from './types.js';
import { notLoggedInMessage } from './consts.js';
import type { IAuthClient, SignInResult } from '../../backend/auth/types.js';
import type { AccountResponse } from '@textyly/crossly-client-auth-contracts';

export class AccountStore extends Base implements IAccountStore {
    private loggedIn?: AccountResponse;

    public constructor(private readonly auth: IAuthClient) {
        super(AccountStore.name);
    }

    public get account(): AccountResponse {
        super.ensureAlive();

        if (this.loggedIn) {
            return this.loggedIn;
        } else {
            throw new Error(notLoggedInMessage);
        }
    }

    public async loginAsGuest(): Promise<void> {
        super.ensureAlive();
        this.loggedIn = await this.auth.login();
    }

    public signInAsExternalAccount(): void {
        super.ensureAlive();
        this.auth.signIn();
    }

    public logOut(): Promise<void> {
        super.ensureAlive();
        return this.auth.logOut();
    }

    public takeSignInResult(): SignInResult | undefined {
        super.ensureAlive();
        return this.auth.takeSignInResult();
    }
}
