import type { ISessionStore } from './session/types.js';
import type { IPatternStore } from './pattern/types.js';

export type Stores = {
    session: ISessionStore;
    pattern: IPatternStore;
};
