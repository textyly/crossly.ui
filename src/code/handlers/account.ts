import { Base } from "../general/base.js";
import { IAccountHandler, Page } from "./types.js";
import { IAccountContent } from "../dialog/types.js";
import { IAccountStore } from "../stores/account/types.js";
import { ICurrentPatternStore } from "../stores/currentPattern/types.js";

export class AccountHandler extends Base implements IAccountHandler {
    private readonly content: IAccountContent;
    private readonly accountStore: IAccountStore;
    private readonly store: ICurrentPatternStore;
    private readonly page: Page;

    constructor(content: IAccountContent, accountStore: IAccountStore, store: ICurrentPatternStore, page: Page) {
        super(AccountHandler.name);

        this.content = content;
        this.accountStore = accountStore;
        this.store = store;
        this.page = page;
    }

    public startListening(): void {
        super.ensureAlive();

        this.presentAccount();
        this.presentSignInResult();
        this.subscribe();
    }

    private presentAccount(): void {
        const { account, email } = this.accountStore.account;
        const view = account !== "guest" ? { name: "signedIn" as const, email } : { name: "guest" as const };
        this.content.present(view);
    }

    private presentSignInResult(): void {
        const result = this.accountStore.takeSignInResult();

        if (result === "failed") {
            const view = { name: "signInFailed" as const };
            this.content.present(view);
            this.content.show();
        }
    }

    private async handleSignIn(): Promise<void> {
        super.ensureAlive();

        try {
            await this.store.flush();
            this.accountStore.signInAsExternalAccount();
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
            await this.accountStore.logOut();
            this.page.reload();
        } catch (error) {
            console.error("crossly: signing out failed", error);
            const view = { name: "signOutFailed" as const };
            this.content.present(view);
        }
    }

    private subscribe(): void {
        const signInUn = this.content.onSignIn(this.handleSignIn.bind(this));
        super.registerUn(signInUn);

        const signOutUn = this.content.onSignOut(this.handleSignOut.bind(this));
        super.registerUn(signOutUn);
    }
}
