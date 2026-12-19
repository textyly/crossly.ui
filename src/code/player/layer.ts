import { IPlayerLayer } from "./types.js";

export class PlayerLayer implements IPlayerLayer {
    private readonly editor: HTMLElement;
    private readonly player: HTMLElement;

    constructor(editor: HTMLElement, player: HTMLElement) {
        this.editor = editor;
        this.player = player;
    }

    public open(): void {
        this.editor.inert = true;
        this.player.hidden = false;
    }

    public close(): void {
        this.player.hidden = true;
        this.editor.inert = false;
    }
}
