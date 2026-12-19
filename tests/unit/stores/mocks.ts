import { HttpError } from '../../../src/code/backend/http/httpError.js';
import type { IAuthClient } from '../../../src/code/backend/auth/types.js';
import type { CrosslyDataModel } from '../../../src/code/data-model/types.js';
import type { IPatternsClient } from '../../../src/code/backend/patterns/types.js';
import type { PatternSummary } from '@textyly/crossly-private-persistence-contracts';

export type Request = { kind: 'create' | 'replace'; id?: string; model: CrosslyDataModel };

export class FakeAuth implements IAuthClient {
    public started = 0;

    public me(): Promise<never> {
        return Promise.reject(new HttpError(401, 'no session'));
    }

    public async startSession() {
        this.started += 1;
        return { clientId: 'guest-1', guest: true };
    }

    public signIn(): void {}

    public async confirmSignIn(): Promise<never> {
        throw new Error('not used');
    }

    public async signOut(): Promise<void> {}

    public takeSignInResult() {
        return undefined;
    }
}

export class FakePatterns implements IPatternsClient {
    public readonly requests: Request[] = [];

    public readonly fetched: string[] = [];

    public saved: PatternSummary[] = [];
    public model?: CrosslyDataModel;
    public failure?: Error;
    public hold?: Promise<void>;

    public async create(model: CrosslyDataModel): Promise<string> {
        await this.accept({ kind: 'create', model });
        return 'pattern-1';
    }

    public async replace(id: string, model: CrosslyDataModel): Promise<void> {
        await this.accept({ kind: 'replace', id, model });
    }

    public async list() {
        return this.saved;
    }

    public async get(id: string): Promise<CrosslyDataModel> {
        this.fetched.push(id);
        return { ...structuredClone(this.model as CrosslyDataModel), name: id };
    }

    public async rename(): Promise<void> {}

    public async remove(): Promise<void> {}

    private async accept(request: Request): Promise<void> {
        this.requests.push(request);
        await this.hold;

        if (this.failure) {
            throw this.failure;
        }
    }
}
