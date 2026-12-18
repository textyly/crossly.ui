import type { IHttpClient } from '../http/types.js';
import type { IAuthClient, SignInPage, SignInResult } from './types.js';
import type { MeResponse, SessionResponse } from '@textyly/crossly-client-auth-contracts';
import { confirmPath, logoutPath, mePath, sessionPath, signInParameter, signInPath, signInResults } from './consts.js';

export class AuthClient implements IAuthClient {
    public constructor(
        private readonly http: IHttpClient,
        private readonly page: SignInPage,
    ) {}

    public startSession(): Promise<SessionResponse> {
        return this.http.post<SessionResponse>(sessionPath);
    }

    public me(): Promise<MeResponse> {
        return this.http.get<MeResponse>(mePath);
    }

    public signIn(): void {
        this.page.location.assign(signInPath);
    }

    public confirmSignIn(): Promise<SessionResponse> {
        return this.http.post<SessionResponse>(confirmPath);
    }

    public signOut(): Promise<void> {
        return this.http.post<void>(logoutPath);
    }

    public takeSignInResult(): SignInResult | undefined {
        const url = new URL(this.page.location.href);
        const value = url.searchParams.get(signInParameter);

        if (value === null) {
            return undefined;
        }

        url.searchParams.delete(signInParameter);
        this.page.history.replaceState(null, '', url.href);

        return signInResults.find((result) => result === value);
    }
}
