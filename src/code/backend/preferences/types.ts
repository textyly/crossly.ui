import type { ClientPreferences } from '@textyly/crossly-client-preferences-contracts';

export interface IPreferencesClient {
    get(): Promise<ClientPreferences | undefined>;
    save(preferences: ClientPreferences): Promise<ClientPreferences>;
    reset(): Promise<void>;
}
