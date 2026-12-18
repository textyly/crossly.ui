import { Base } from '../../general/base.js';
import type { VoidUnsubscribe } from '../../types.js';
import { Messaging1 } from '../../messaging/impl.js';
import { SessionLostError } from './sessionLostError.js';
import type { IMessaging1 } from '../../messaging/types.js';
import { unauthorized } from '../../backend/http/consts.js';
import { HttpError } from '../../backend/http/httpError.js';
import type { MeResponse } from '@textyly/crossly-client-auth-contracts';
import type { IAuthClient, SignInResult } from '../../backend/auth/types.js';
import type { ISessionStore, SessionChangeEvent, SessionChangeListener, SessionState } from './types.js';

export class SessionStore extends Base implements ISessionStore {
    private readonly messaging: IMessaging1<SessionChangeEvent>;

    private current: SessionState;
    private restoring?: Promise<void>;
    private starting?: Promise<void>;

    public constructor(private readonly auth: IAuthClient) {
        super(SessionStore.name);

        this.messaging = new Messaging1<SessionChangeEvent>();
        this.current = { status: 'unknown' };
    }

    public get state(): SessionState {
        super.ensureAlive();
        return this.current;
    }

    public restore(): Promise<void> {
        super.ensureAlive();

        this.restoring = this.restoreCore();
        return this.restoring;
    }

    public async ensure(): Promise<void> {
        super.ensureAlive();

        await this.restoring?.catch(() => undefined);

        const status = this.current.status;
        if (status === 'active') {
            return;
        }

        if (status === 'lost') {
            throw new SessionLostError();
        }

        if (!this.starting) {
            this.starting = this.start().finally(() => (this.starting = undefined));
        }

        return this.starting;
    }

    public reportLost(): void {
        super.ensureAlive();

        if (this.current.status === 'active') {
            this.change({ status: 'lost' });
        }
    }

    public signIn(): void {
        super.ensureAlive();
        this.auth.signIn();
    }

    public async confirmSignIn(): Promise<void> {
        super.ensureAlive();

        await this.auth.confirmSignIn();
        await this.restore();
    }

    public async signOut(): Promise<void> {
        super.ensureAlive();

        await this.auth.signOut();
        await this.restore();
    }

    public takeSignInResult(): SignInResult | undefined {
        super.ensureAlive();
        return this.auth.takeSignInResult();
    }

    public onChange(listener: SessionChangeListener): VoidUnsubscribe {
        super.ensureAlive();
        return this.messaging.listenOnChannel1(listener);
    }

    public override dispose(): void {
        super.ensureAlive();
        this.messaging.dispose();
        super.dispose();
    }

    private async restoreCore(): Promise<void> {
        const me = await this.findMe();

        if (!me) {
            this.change({ status: 'none' });
            return;
        }

        await this.auth.startSession();
        this.change({ status: 'active', clientId: me.clientId, guest: me.guest, email: me.email });
    }

    private async start(): Promise<void> {
        const session = await this.auth.startSession();
        this.change({ status: 'active', clientId: session.clientId, guest: session.guest });
    }

    private async findMe(): Promise<MeResponse | undefined> {
        try {
            return await this.auth.me();
        } catch (error) {
            if (error instanceof HttpError && error.status === unauthorized) {
                return undefined;
            }

            throw error;
        }
    }

    private change(state: SessionState): void {
        this.current = state;

        const event = { state };
        this.messaging.sendToChannel1(event);
    }
}
