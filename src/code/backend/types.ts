import type { IAuthClient } from './auth/types.js';
import type { IConfigClient } from './config/types.js';
import type { IPatternsClient } from './patterns/types.js';
import type { IPreferencesClient } from './preferences/types.js';

export type Backend = {
    config: IConfigClient;
    auth: IAuthClient;
    preferences: IPreferencesClient;
    patterns: IPatternsClient;
};
