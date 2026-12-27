import type { CrosslyConfig } from '../../config/types.js';

export interface IConfigClient {
    get(): Promise<CrosslyConfig>;
}
