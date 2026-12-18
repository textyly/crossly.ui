import type { Stores } from './types.js';
import type { Backend } from '../backend/types.js';
import { Converter } from '../data-model/converter.js';
import type { PatternConfig } from '../config/types.js';
import { SessionStore } from './session/sessionStore.js';
import { PatternStore } from './pattern/patternStore.js';
import { DataModelValidator } from '@textyly/crossly-private-persistence-contracts';

export class StoresFactory {
    public create(backend: Backend, config: PatternConfig): Stores {
        const session = new SessionStore(backend.auth);

        const converter = new Converter();
        const validator = new DataModelValidator();
        const pattern = new PatternStore(backend.patterns, session, converter, validator, config);

        return { session, pattern };
    }
}
