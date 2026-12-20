import { IAccountMenu } from "./types.js";
import { OneActionMenu } from "./oneAction.js";
import { VoidListener, VoidUnsubscribe } from "../../types.js";

export class AccountMenu extends OneActionMenu implements IAccountMenu {

    constructor(container: Element) {
        super(AccountMenu.name, container, "open-account");
    }

    public onOpenAccount(listener: VoidListener): VoidUnsubscribe {
        return super.onAction(listener);
    }
}