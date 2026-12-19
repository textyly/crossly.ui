import { IPlayerSplitMenu } from "./types.js";
import { OneActionMenu } from "./oneAction.js";
import { VoidListener, VoidUnsubscribe } from "../../types.js";

export class PlayerSplitMenu extends OneActionMenu implements IPlayerSplitMenu {

    constructor(container: Element) {
        super(PlayerSplitMenu.name, container, "player-split");
    }

    public onToggleSplitView(listener: VoidListener): VoidUnsubscribe {
        return this.onAction(listener);
    }
}
