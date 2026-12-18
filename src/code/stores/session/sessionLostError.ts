import { sessionLostMessage } from './consts.js';

export class SessionLostError extends Error {
    public constructor() {
        super(sessionLostMessage);
        this.name = 'SessionLostError';
    }
}
