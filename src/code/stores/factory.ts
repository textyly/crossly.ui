import type { Stores } from './types.js';
import type { Backend } from '../backend/types.js';
import { SessionStore } from './session/sessionStore.js';

export class StoresFactory {
    public create(backend: Backend): Stores {
        const session = new SessionStore(backend.auth);

        return { session };
    }
}
