import type { Stores } from './types.js';
import type { Backend } from '../backend/types.js';
import { Converter } from '../data-model/converter.js';
import type { PatternConfig } from '../config/types.js';
import { SessionStore } from './session/sessionStore.js';
import { PatternStore } from './pattern/patternStore.js';
import { PatternsRepository } from '../repositories/patterns/patternsRepository.js';
import { DataModelValidator } from '@textyly/crossly-private-persistence-contracts';

export class StoresFactory {
    public create(backend: Backend, config: PatternConfig): Stores {
        const session = new SessionStore(backend.auth);

        const converter = new Converter();
        const validator = new DataModelValidator();
        const patterns = new PatternsRepository(backend.patterns, converter, validator);
        const pattern = new PatternStore(patterns, session, config.defaultName);

        return { session, pattern };
    }
}
