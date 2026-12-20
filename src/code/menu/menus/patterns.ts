import { IPatternsMenu } from "./types.js";
import { OneActionMenu } from "./oneAction.js";
import { VoidListener, VoidUnsubscribe } from "../../types.js";

export class PatternsMenu extends OneActionMenu implements IPatternsMenu {

    constructor(container: Element) {
        super(PatternsMenu.name, container, "open-patterns");
    }

    public onOpenPatterns(listener: VoidListener): VoidUnsubscribe {
        return super.onAction(listener);
    }
}