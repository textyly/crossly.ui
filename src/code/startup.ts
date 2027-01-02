import { Menus } from "./menu/menus.js";
import html from "./utilities.ts/html.js";
import { Player } from "./player/player.js";
import { IDialogs } from "./dialog/types.js";
import { Dialogs } from "./dialog/dialog.js";
import { IMenus } from "./menu/menus/types.js";
import { PlayerLayer } from "./player/layer.js";
import { CrosslyConfig } from "./config/types.js";
import { StoresFactory } from "./stores/factory.js";
import { LoadingOverlay } from "./loading/overlay.js";
import { Backend } from "./backend/types.js";
import { BackendFactory } from "./backend/factory.js";
import { AccountHandler } from "./handlers/account.js";
import { AutoSaveHandler } from "./handlers/autoSave.js";
import { CrosslyCanvasPattern, ICrosslyCanvasFacade } from "./canvas/types.js";
import { ICurrentPatternStore } from "./stores/currentPattern/types.js";
import { IAccountStore } from "./stores/account/types.js";
import { MenuCanvasHandler } from "./handlers/menuCanvas.js";
import { MenuDialogHandler } from "./handlers/menuDialog.js";
import { MenuPlayerHandler } from "./handlers/menuPlayer.js";
import { CrosslyCanvasAnimationFactory } from "./animation/factory.js";
import { MenuPatternStoreHandler } from "./handlers/menuPatternStore.js";
import { CrosslyCanvasFacadeFactory } from "./canvas/crossly/factory.js";
import { CrosslyCanvasPatternFactory } from "./canvas/crossly/patternFactory.js";
import { CanvasPatternStoreHandler } from "./handlers/canvasPatternStore.js";
import { IPatternsStore, OpenedPattern, PersistedPattern } from "./stores/patterns/types.js";

export class Startup {
    private config!: CrosslyConfig;
    private readonly storesFactory: StoresFactory;
    private readonly canvasFactory: CrosslyCanvasFacadeFactory;
    private readonly editorElement: HTMLElement;

    constructor() {
        this.storesFactory = new StoresFactory();
        this.canvasFactory = new CrosslyCanvasFacadeFactory();
        this.editorElement = html.getById<HTMLElement>(document, "crossly");
    }

    public async run(): Promise<void> {
        const loading = new LoadingOverlay(this.editorElement);
        loading.show();

        try {
            await this.runCore();
        } finally {
            loading.hide();
        }
    }

    private async runCore(): Promise<void> {
        const { menus, dialogs } = this.createUserInterface();

        const backend = this.createBackend();
        const accountStore = await this.storesFactory.createAccountStore(backend);

        const configStore = await this.storesFactory.createConfigStore(backend);
        this.config = configStore.config;
        const patterns = this.storesFactory.createPatternsStore(backend);

        const latest = await this.getLatest(patterns);
        const opened = latest ?? this.createEmptyPattern();
        const canvas = this.createCanvas(opened.pattern);

        this.connectCanvas(menus, canvas);
        this.center(canvas, opened);
        const store = this.keepSaved(canvas, menus, patterns, opened);
        this.connectAccount(dialogs, accountStore, store);
    }

    private createBackend(): Backend {
        const fetcher = window.fetch.bind(window);
        const backendFactory = new BackendFactory();
        return backendFactory.create(fetcher, window);
    }

    private createCanvas(canvasPattern: CrosslyCanvasPattern): ICrosslyCanvasFacade {
        const canvas = this.canvasFactory.create(this.editorElement, this.config.canvas, canvasPattern);
        canvas.draw();

        return canvas;
    }

    private createUserInterface(): { menus: IMenus; dialogs: IDialogs } {
        const menus = new Menus(document);
        const dialogs = new Dialogs(document);
        const menuDialogHandler = new MenuDialogHandler(menus, dialogs);
        menuDialogHandler.startListening();

        return { menus, dialogs };
    }

    private connectCanvas(menus: IMenus, canvas: ICrosslyCanvasFacade): void {
        const menuCanvasHandler = new MenuCanvasHandler(menus, canvas);
        menuCanvasHandler.startListening();

        const animationFactory = new CrosslyCanvasAnimationFactory();
        const playerLayer = new PlayerLayer(this.editorElement, document);
        const player = new Player(playerLayer, playerLayer.element, canvas, this.canvasFactory, animationFactory, this.config.canvas, this.config.player);
        const menuPlayerHandler = new MenuPlayerHandler(menus, player);
        menuPlayerHandler.startListening();
    }

    private createEmptyPattern(): OpenedPattern {
        const patternFactory = new CrosslyCanvasPatternFactory(this.config.canvas.fabric);
        const canvasPattern = patternFactory.createEmpty();
        return { name: this.config.pattern.defaultName, pattern: canvasPattern };
    }

    private async getLatest(patterns: IPatternsStore): Promise<PersistedPattern | undefined> {
        const [newest] = await patterns.list();

        if (newest) {
            return patterns.get(newest.id);
        } else {
            return undefined;
        }
    }

    private center(canvas: ICrosslyCanvasFacade, pattern: OpenedPattern): void {
        canvas.centerPattern(pattern.pattern.stitch);
        canvas.draw();
    }

    private keepSaved(
        canvas: ICrosslyCanvasFacade,
        menus: IMenus,
        patterns: IPatternsStore,
        opened: OpenedPattern): ICurrentPatternStore {

        const store = this.storesFactory.createCurrentPatternStore(patterns, opened);
        const canvasPatternStoreHandler = new CanvasPatternStoreHandler(canvas, store);
        canvasPatternStoreHandler.startListening();
        const menuPatternStoreHandler = new MenuPatternStoreHandler(menus, store);
        menuPatternStoreHandler.startListening();
        const autoSaveHandler = new AutoSaveHandler(store, this.config.pattern);
        autoSaveHandler.startListening();

        return store;
    }

    private connectAccount(dialogs: IDialogs, account: IAccountStore, store: ICurrentPatternStore): void {
        const accountHandler = new AccountHandler(dialogs.account, account, store, window.location);
        accountHandler.startListening();
    }
}
