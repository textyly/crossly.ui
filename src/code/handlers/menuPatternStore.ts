import { Base } from "../general/base.js";
import { IMenuPatternStoreHandler } from "./types.js";
import { IMenus, RenameEvent } from "../menu/menus/types.js";
import { ICurrentPatternStore } from "../stores/currentPattern/types.js";

export class MenuPatternStoreHandler extends Base implements IMenuPatternStoreHandler {
    private readonly menus: IMenus;
    private readonly store: ICurrentPatternStore;

    constructor(menus: IMenus, store: ICurrentPatternStore) {
        super(MenuPatternStoreHandler.name);

        this.menus = menus;
        this.store = store;
    }

    public startListening(): void {
        super.ensureAlive();

        this.menus.patternName.show(this.store.name);
        this.subscribe();
    }

    private handleRename(event: RenameEvent): void {
        super.ensureAlive();

        this.store.rename(event.name);
    }

    private subscribe(): void {
        const renameUn = this.menus.patternName.onRename(this.handleRename.bind(this));
        super.registerUn(renameUn);
    }
}
