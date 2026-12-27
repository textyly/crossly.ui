import { accountViews } from "../consts.js";
import { DialogContentBase } from "./base.js";
import html from "../../utilities.ts/html.js";
import { Messaging2 } from "../../messaging/impl.js";
import { IMessaging2 } from "../../messaging/types.js";
import { AccountView, IAccountContent } from "../types.js";
import { VoidEvent, VoidListener, VoidUnsubscribe } from "../../types.js";

export class AccountContent extends DialogContentBase implements IAccountContent {
    private readonly messaging: IMessaging2<VoidEvent, VoidEvent>;
    private readonly message: HTMLElement;

    private readonly signInButton: HTMLElement;
    private readonly signOutButton: HTMLElement;

    private readonly signInListener: VoidListener;
    private readonly signOutListener: VoidListener;

    constructor(document: Document, dialogOverlay: HTMLElement) {
        super(AccountContent.name, document, dialogOverlay, "account-content");

        this.messaging = new Messaging2<VoidEvent, VoidEvent>();
        this.message = html.getById<HTMLElement>(this.dialogContent, "account-message");

        this.signInButton = html.getById<HTMLElement>(this.dialogContent, "sign-in");
        this.signOutButton = html.getById<HTMLElement>(this.dialogContent, "sign-out");

        this.signInListener = this.handleSignIn.bind(this);
        this.signOutListener = this.handleSignOut.bind(this);

        this.listenToButtons();
    }

    public present(view: AccountView): void {
        this.ensureAlive();

        const content = accountViews[view.name];
        const email = view.name === "signedIn" ? view.email : undefined;
        this.message.textContent = email ? `Signed in as ${email}` : content.message;

        const buttons = [this.signInButton, this.signOutButton];
        buttons.forEach((button) => button.hidden = !content.buttons.includes(button.id));
    }

    public override dispose(): void {
        this.ensureAlive();
        this.stopListeningToButtons();
        this.messaging.dispose();
        super.dispose();
    }

    public onSignIn(listener: VoidListener): VoidUnsubscribe {
        return this.messaging.listenOnChannel1(listener);
    }

    public onSignOut(listener: VoidListener): VoidUnsubscribe {
        return this.messaging.listenOnChannel2(listener);
    }

    private handleSignIn(): void {
        const event: VoidEvent = {};
        this.messaging.sendToChannel1(event);
    }

    private handleSignOut(): void {
        const event: VoidEvent = {};
        this.messaging.sendToChannel2(event);
    }

    private listenToButtons(): void {
        this.signInButton.addEventListener("click", this.signInListener);
        this.signOutButton.addEventListener("click", this.signOutListener);
    }

    private stopListeningToButtons(): void {
        this.signInButton.removeEventListener("click", this.signInListener);
        this.signOutButton.removeEventListener("click", this.signOutListener);
    }
}
