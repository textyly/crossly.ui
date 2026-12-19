import { IClosePlayerMenu } from "./types.js";
import { OneActionMenu } from "./oneAction.js";
import { VoidListener, VoidUnsubscribe } from "../../types.js";

export class ClosePlayerMenu extends OneActionMenu implements IClosePlayerMenu {
    private readonly document: Document;
    private readonly keyListener: (event: KeyboardEvent) => void;

    constructor(container: Element, document: Document) {
        super(ClosePlayerMenu.name, container, "close-player");

        this.document = document;
        this.keyListener = this.handleKeyDown.bind(this);
        this.document.addEventListener("keydown", this.keyListener);
    }

    public onClosePlayer(listener: VoidListener): VoidUnsubscribe {
        return this.onAction(listener);
    }

    public override dispose(): void {
        this.document.removeEventListener("keydown", this.keyListener);
        super.dispose();
    }

    private handleKeyDown(event: KeyboardEvent): void {
        if (event.key === "Escape") {
            this.invokeAction();
        }
    }
}
