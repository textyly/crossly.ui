import type { Backend } from '../backend/types.js';
import type { IConfigStore } from './config/types.js';
import { ConfigStore } from './config/configStore.js';
import { Converter } from '../data-model/converter.js';
import type { IPatternStore } from './pattern/types.js';
import type { IAccountStore } from './account/types.js';
import { AccountStore } from './account/accountStore.js';
import { PatternStore } from './pattern/patternStore.js';
import { PatternsStore as PatternsStore } from './patterns/patternsStore.js';
import { DataModelValidator } from '@textyly/crossly-private-persistence-contracts';
import type { IPatternsStore as IPatternsStore, OpenedPattern } from './patterns/types.js';

export class StoresFactory {
    public async createConfigStore(backend: Backend): Promise<IConfigStore> {
        const config = await backend.config.get();
        return new ConfigStore(config);
    }

    public async createAccountStore(backend: Backend): Promise<IAccountStore> {
        const store = new AccountStore(backend.auth);
        await store.loginAsGuest();

        return store;
    }

    public createPatternsStore(backend: Backend): IPatternsStore {
        const converter = new Converter();
        const validator = new DataModelValidator();

        return new PatternsStore(backend.patterns, converter, validator);
    }

    public createPattern(
        repository: IPatternsStore,
        opened: OpenedPattern,
    ): IPatternStore {
        return new PatternStore(repository, opened);
    }
}
