import { IShareContent } from "../types.js";
import { DialogContentBase } from "./base.js";

export class ShareContent extends DialogContentBase implements IShareContent {

    constructor(document: Document, dialogOverlay: HTMLElement) {
        super(ShareContent.name, document, dialogOverlay, "share-content");
    }
}
