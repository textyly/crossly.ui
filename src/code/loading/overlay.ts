import html from "../utilities.ts/html.js";
import { ILoadingOverlay } from "./types.js";

export class LoadingOverlay implements ILoadingOverlay {
    private readonly editor: HTMLElement;
    private readonly element: HTMLElement;

    constructor(editor: HTMLElement) {
        this.editor = editor;
        this.element = html.getById<HTMLElement>(document, "loading");
    }

    public show(): void {
        this.editor.inert = true;
        this.element.hidden = false;
    }

    public hide(): void {
        this.element.hidden = true;
        this.editor.inert = false;
    }
}
