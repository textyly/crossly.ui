import { IPatternsContent } from "../types.js";
import { DialogContentBase } from "./base.js";

export class PatternsContent extends DialogContentBase implements IPatternsContent {

    constructor(document: Document, dialogOverlay: HTMLElement) {
        super(PatternsContent.name, document, dialogOverlay, "patterns-content");
    }
}