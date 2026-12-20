import { Base } from "../general/base.js";
import { IDialogs, PickThreadEvent } from "../dialog/types.js";
import { IMenus } from "../menu/menus/types.js";
import { IMenuDialogHandler } from "./types.js";

export class MenuDialogHandler extends Base implements IMenuDialogHandler {
    private readonly menu: IMenus;
    private readonly dialogs: IDialogs;

    constructor(menu: IMenus, dialogs: IDialogs) {
        super(MenuDialogHandler.name);

        this.menu = menu;
        this.dialogs = dialogs;
    }

    public startListening(): void {
        super.ensureAlive();
        this.subscribe();
    }

    private subscribe(): void {
        this.subscribeDialog();
        this.subscribeMenu();
    }

    private handlePickThread(event: PickThreadEvent): void {
        super.ensureAlive();

        this.menu.threadPalette.change(event.thread);
    }

    private handleOpenPatterns(): void {
        super.ensureAlive();

        this.dialogs.patterns.show();
    }

    private handleOpenAccount(): void {
        super.ensureAlive();

        this.dialogs.account.show();
    }

    private handleOpenShare(): void {
        super.ensureAlive();

        this.dialogs.share.show();
    }

    private handleOpenThreadPicker(): void {
        super.ensureAlive();

        this.dialogs.threadPicker.show();
    }

    private subscribeDialog(): void {
        const pickThreadUn = this.dialogs.threadPicker.onPickThread(this.handlePickThread.bind(this));
        super.registerUn(pickThreadUn);
    }

    private subscribeMenu(): void {

        const openPatternsUn = this.menu.patterns.onOpenPatterns(this.handleOpenPatterns.bind(this));
        super.registerUn(openPatternsUn);

        const openAccountUn = this.menu.account.onOpenAccount(this.handleOpenAccount.bind(this));
        super.registerUn(openAccountUn);

        const openShareUn = this.menu.share.onOpenShare(this.handleOpenShare.bind(this));
        super.registerUn(openShareUn);

        const openThreadPickerUn = this.menu.threadPalette.onOpenThreadPicker(this.handleOpenThreadPicker.bind(this));
        super.registerUn(openThreadPickerUn);
    }
}