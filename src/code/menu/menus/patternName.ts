import { Base } from "../../general/base.js";
import html from "../../utilities.ts/html.js";
import { VoidUnsubscribe } from "../../types.js";
import { Messaging1 } from "../../messaging/impl.js";
import { IMessaging1 } from "../../messaging/types.js";
import { IPatternNameMenu, RenameEvent, RenameListener } from "./types.js";

export class PatternNameMenu extends Base implements IPatternNameMenu {
    private readonly messaging: IMessaging1<RenameEvent>;
    private readonly input: HTMLInputElement;
    private readonly blurListener: () => void;
    private readonly keyListener: (event: KeyboardEvent) => void;
    private readonly beforeInputListener: (event: InputEvent) => void;
    private name: string;

    constructor(container: Element) {
        super(PatternNameMenu.name);

        this.messaging = new Messaging1<RenameEvent>();
        this.input = html.getById<HTMLInputElement>(container, "pattern-name");
        this.blurListener = this.handleBlur.bind(this);
        this.keyListener = this.handleKeyDown.bind(this);
        this.beforeInputListener = this.handleBeforeInput.bind(this);
        this.name = "";

        this.subscribe();
    }

    public show(name: string): void {
        super.ensureAlive();

        this.name = name;
        this.input.value = name;
    }

    public override dispose(): void {
        super.ensureAlive();
        this.unsubscribe();
        this.messaging.dispose();
        super.dispose();
    }

    public onRename(listener: RenameListener): VoidUnsubscribe {
        super.ensureAlive();
        return this.messaging.listenOnChannel1(listener);
    }

    private handleKeyDown(event: KeyboardEvent): void {
        if (event.key === "Escape") {
            this.input.value = this.name;
        }

        if (event.key === "Escape" || event.key === "Enter") {
            this.input.blur();
        }
    }

    private handleBeforeInput(event: InputEvent): void {
        if (event.inputType === "historyUndo" || event.inputType === "historyRedo") {
            event.preventDefault();
        }
    }

    private handleBlur(): void {
        const name = this.input.value.trim();

        if (!name || name === this.name) {
            this.input.value = this.name;
            return;
        }

        this.show(name);

        const event = { name };
        this.messaging.sendToChannel1(event);
    }

    private subscribe(): void {
        this.input.addEventListener("blur", this.blurListener);
        this.input.addEventListener("keydown", this.keyListener);
        this.input.addEventListener("beforeinput", this.beforeInputListener);
    }

    private unsubscribe(): void {
        this.input.removeEventListener("blur", this.blurListener);
        this.input.removeEventListener("keydown", this.keyListener);
        this.input.removeEventListener("beforeinput", this.beforeInputListener);
    }
}
