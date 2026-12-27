import { Base } from '../../general/base.js';
import type { IConfigStore } from './types.js';
import type { CrosslyConfig } from '../../config/types.js';

export class ConfigStore extends Base implements IConfigStore {
    public constructor(private readonly loaded: CrosslyConfig) {
        super(ConfigStore.name);
    }

    public get config(): CrosslyConfig {
        super.ensureAlive();
        return this.loaded;
    }
}
