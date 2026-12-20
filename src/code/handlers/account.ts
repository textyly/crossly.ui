import { Base } from "../general/base.js";
import { IAccountHandler, Page } from "./types.js";
import { IAccountContent } from "../dialog/types.js";
import { IPatternStore } from "../stores/pattern/types.js";
import { ISessionStore, SessionChangeEvent, SessionState } from "../stores/session/types.js";

export class AccountHandler extends Base implements IAccountHandler {
    private readonly content: IAccountContent;
    private readonly session: ISessionStore;
    private readonly store: IPatternStore;
    private readonly page: Page;
    private asking: boolean;

    constructor(content: IAccountContent, session: ISessionStore, store: IPatternStore, page: Page) {
        super(AccountHandler.name);

        this.content = content;
        this.session = session;
        this.store = store;
        this.page = page;
        this.asking = false;
    }

    public startListening(): void {
        super.ensureAlive();

        this.presentSession(this.session.state);
        this.presentSignInResult();
        this.subscribe();
    }

    private presentSession(state: SessionState): void {
        const signedIn = state.status === "active" && !state.guest;
        const view = signedIn ? { name: "signedIn" as const, email: state.email } : { name: "guest" as const };
        this.content.present(view);
    }

    private presentSignInResult(): void {
        const result = this.session.takeSignInResult();

        if (result === "confirm") {
            this.asking = true;
            const view = { name: "switchAccount" as const };
            this.content.present(view);
            this.content.show();
        }

        if (result === "failed") {
            const view = { name: "signInFailed" as const };
            this.content.present(view);
            this.content.show();
        }
    }

    private handleSessionChange(event: SessionChangeEvent): void {
        super.ensureAlive();

        if (!this.asking) {
            this.presentSession(event.state);
        }
    }

    private async handleSignIn(): Promise<void> {
        super.ensureAlive();

        try {
            await this.store.flush();
            this.session.signIn();
        } catch (error) {
            console.error("crossly: signing in could not start", error);
            const view = { name: "signInFailed" as const };
            this.content.present(view);
        }
    }

    private async handleSignOut(): Promise<void> {
        super.ensureAlive();

        try {
            await this.store.flush();
            await this.session.signOut();
            this.page.reload();
        } catch (error) {
            console.error("crossly: signing out failed", error);
            const view = { name: "signOutFailed" as const };
            this.content.present(view);
        }
    }

    private async handleSwitchAccount(): Promise<void> {
        super.ensureAlive();

        try {
            await this.session.confirmSignIn();
            this.page.reload();
        } catch (error) {
            console.error("crossly: the account could not be switched", error);
            this.asking = false;
            const view = { name: "signInFailed" as const };
            this.content.present(view);
        }
    }

    private handleStayGuest(): void {
        super.ensureAlive();

        this.asking = false;
        this.presentSession(this.session.state);
        this.content.hide();
    }

    private subscribe(): void {
        const sessionUn = this.session.onChange(this.handleSessionChange.bind(this));
        super.registerUn(sessionUn);

        const signInUn = this.content.onSignIn(this.handleSignIn.bind(this));
        super.registerUn(signInUn);

        const signOutUn = this.content.onSignOut(this.handleSignOut.bind(this));
        super.registerUn(signOutUn);

        const switchUn = this.content.onSwitchAccount(this.handleSwitchAccount.bind(this));
        super.registerUn(switchUn);

        const stayUn = this.content.onStayGuest(this.handleStayGuest.bind(this));
        super.registerUn(stayUn);
    }
}
