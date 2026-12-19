import { IWatchMenu } from "./types.js";
import { OneActionMenu } from "./oneAction.js";
import { VoidListener, VoidUnsubscribe } from "../../types.js";

export class WatchMenu extends OneActionMenu implements IWatchMenu {

    constructor(container: Element) {
        super(WatchMenu.name, container, "open-player");
    }

    public onWatch(listener: VoidListener): VoidUnsubscribe {
        return this.onAction(listener);
    }
}
