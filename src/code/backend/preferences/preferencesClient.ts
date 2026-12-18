import { preferencesPath } from './consts.js';
import { notFound } from '../http/consts.js';
import { HttpError } from '../http/httpError.js';
import type { IHttpClient } from '../http/types.js';
import type { IPreferencesClient } from './types.js';
import type { ClientPreferences } from '@textyly/crossly-client-preferences-contracts';

export class PreferencesClient implements IPreferencesClient {
    public constructor(private readonly http: IHttpClient) {}

    public async get(): Promise<ClientPreferences | undefined> {
        try {
            return await this.http.get<ClientPreferences>(preferencesPath);
        } catch (error) {
            if (error instanceof HttpError && error.status === notFound) {
                return undefined;
            }

            throw error;
        }
    }

    public save(preferences: ClientPreferences): Promise<ClientPreferences> {
        return this.http.put<ClientPreferences>(preferencesPath, preferences);
    }

    public reset(): Promise<void> {
        return this.http.delete(preferencesPath);
    }
}
