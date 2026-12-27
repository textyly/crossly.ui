import type { IDisposable } from '../../types.js';
import type { CrosslyConfig } from '../../config/types.js';

export interface IConfigStore extends IDisposable {
    get config(): CrosslyConfig;
}
