import { IShareMenu } from "./types.js";
import { OneActionMenu } from "./oneAction.js";
import { VoidListener, VoidUnsubscribe } from "../../types.js";

export class ShareMenu extends OneActionMenu implements IShareMenu {

    constructor(container: Element) {
        super(ShareMenu.name, container, "open-share");
    }

    public onOpenShare(listener: VoidListener): VoidUnsubscribe {
        return super.onAction(listener);
    }
}
