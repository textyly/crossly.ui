import { IPlayerLayer } from "./types.js";
import html from "../utilities.ts/html.js";

export class PlayerLayer implements IPlayerLayer {
    public readonly element: HTMLElement;
    private readonly editor: HTMLElement;

    constructor(editor: HTMLElement, document: Document) {
        this.editor = editor;
        this.element = html.getById<HTMLElement>(document, "player");
    }

    public open(): void {
        this.editor.inert = true;
        this.element.hidden = false;
    }

    public close(): void {
        this.element.hidden = true;
        this.editor.inert = false;
    }
}
