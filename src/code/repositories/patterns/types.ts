import type { Pattern } from '../../pattern/types.js';
import type { PatternSummary } from '@textyly/crossly-private-persistence-contracts';

export type PersistedPattern = Pattern & { id: string };
export type OpenedPattern = Pattern & { id?: string };

export interface IPatternsRepository {
    list(): Promise<PatternSummary[]>;
    get(id: string): Promise<PersistedPattern>;
    getMany(ids: string[]): Promise<PersistedPattern[]>;
    create(pattern: Pattern): Promise<PersistedPattern>;
    replace(id: string, pattern: Pattern): Promise<void>;
}
