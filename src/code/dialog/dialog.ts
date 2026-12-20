import { Base } from "../general/base.js";
import html from "../utilities.ts/html.js";
import { ShareContent } from "./contents/share.js";
import { AccountContent } from "./contents/account.js";
import { PatternsContent } from "./contents/patterns.js";
import { ThreadPickerContent } from "./contents/threadPicker.js";
import { IDialogs, IShareContent, IPatternsContent, IThreadPickerContent, IAccountContent } from "./types.js";

export class Dialogs extends Base implements IDialogs {
    private readonly patternsContent: IPatternsContent;
    private readonly accountContent: IAccountContent;
    private readonly shareContent: IShareContent;
    private readonly threadPickerContent: IThreadPickerContent;

    constructor(document: Document) {
        super(Dialogs.name);

        const dialogOverlay = html.getById<HTMLElement>(document, "modal-overlay");

        this.patternsContent = new PatternsContent(document, dialogOverlay);
        this.accountContent = new AccountContent(document, dialogOverlay);
        this.shareContent = new ShareContent(document, dialogOverlay);
        this.threadPickerContent = new ThreadPickerContent(document, dialogOverlay);
    }

    public get patterns(): IPatternsContent {
        return this.patternsContent;
    }

    public get account(): IAccountContent {
        return this.accountContent;
    }

    public get share(): IShareContent {
        return this.shareContent;
    }

    public get threadPicker(): IThreadPickerContent {
        return this.threadPickerContent;
    }

    public override dispose(): void {
        super.ensureAlive();

        const contents = [this.patterns, this.account, this.share, this.threadPicker];
        contents.forEach((content) => {
            content.hide();
            content.dispose();
        });

        super.dispose();
    }
}