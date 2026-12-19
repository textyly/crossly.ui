import type { Backend } from '../backend/types.js';
import { Converter } from '../data-model/converter.js';
import type { IPatternStore } from './pattern/types.js';
import type { ISessionStore } from './session/types.js';
import { SessionStore } from './session/sessionStore.js';
import { PatternStore } from './pattern/patternStore.js';
import { PatternsRepository } from '../repositories/patterns/patternsRepository.js';
import { DataModelValidator } from '@textyly/crossly-private-persistence-contracts';
import type { IPatternsRepository, OpenedPattern } from '../repositories/patterns/types.js';

export class StoresFactory {
    public createSession(backend: Backend): ISessionStore {
        return new SessionStore(backend.auth);
    }

    public createPatternsRepository(backend: Backend): IPatternsRepository {
        const converter = new Converter();
        const validator = new DataModelValidator();

        return new PatternsRepository(backend.patterns, converter, validator);
    }

    public createPattern(
        repository: IPatternsRepository,
        session: ISessionStore,
        opened: OpenedPattern,
    ): IPatternStore {
        return new PatternStore(repository, session, opened);
    }
}
