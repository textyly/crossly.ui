import { IAccountContent } from "../types.js";
import { DialogContentBase } from "./base.js";

export class AccountContent extends DialogContentBase implements IAccountContent {

    constructor(document: Document, dialogOverlay: HTMLElement) {
        super(AccountContent.name, document, dialogOverlay, "account-content");
    }

}