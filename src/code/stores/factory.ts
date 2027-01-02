import type { Backend } from '../backend/types.js';
import type { IConfigStore } from './config/types.js';
import { ConfigStore } from './config/configStore.js';
import { Converter } from '../data-model/converter.js';
import type { IAccountStore } from './account/types.js';
import { AccountStore } from './account/accountStore.js';
import type { ICurrentPatternStore } from './currentPattern/types.js';
import { PatternsStore as PatternsStore } from './patterns/patternsStore.js';
import { CurrentPatternStore } from './currentPattern/currentPatternStore.js';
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

    public createCurrentPatternStore(
        repository: IPatternsStore,
        opened: OpenedPattern,
    ): ICurrentPatternStore {
        return new CurrentPatternStore(repository, opened);
    }
}
