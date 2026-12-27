import type { IConfigClient } from './types.js';
import type { IHttpClient } from '../http/types.js';
import { ConfigFactory } from '../../config/factory.js';
import type { CrosslyConfig } from '../../config/types.js';

export class ConfigClient implements IConfigClient {
    public constructor(private readonly http: IHttpClient) { }

    // TODO: gives the built-in values until a config service exists
    public async get(): Promise<CrosslyConfig> {
        const factory = new ConfigFactory();
        return factory.create();
    }
}
