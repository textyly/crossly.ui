import { Menus } from "./menu/menus.js";
import { Base } from "./general/base.js";
import html from "./utilities.ts/html.js";
import { IPlayer } from "./player/types.js";
import { Player } from "./player/player.js";
import { IDialogs } from "./dialog/types.js";
import { Dialogs } from "./dialog/dialog.js";
import { IMenus } from "./menu/menus/types.js";
import { IHandler } from "./handlers/types.js";
import { PlayerLayer } from "./player/layer.js";
import { CrosslyConfig } from "./config/types.js";
import { ConfigFactory } from "./config/factory.js";
import { StoresFactory } from "./stores/factory.js";
import { LoadingOverlay } from "./loading/overlay.js";
import { BackendFactory } from "./backend/factory.js";
import { AccountHandler } from "./handlers/account.js";
import { AutoSaveHandler } from "./handlers/autoSave.js";
import { CrosslyCanvasPattern, ICrosslyCanvasFacade } from "./canvas/types.js";
import { IPatternStore } from "./stores/pattern/types.js";
import { ISessionStore } from "./stores/session/types.js";
import { MenuCanvasHandler } from "./handlers/menuCanvas.js";
import { MenuDialogHandler } from "./handlers/menuDialog.js";
import { MenuPlayerHandler } from "./handlers/menuPlayer.js";
import { CrosslyCanvasAnimationFactory } from "./animation/factory.js";
import { MenuPatternStoreHandler } from "./handlers/menuPatternStore.js";
import { CrosslyCanvasFacadeFactory } from "./canvas/crossly/factory.js";
import { CrosslyCanvasDrawingFactory } from "./canvas/crossly/drawingFactory.js";
import { CanvasPatternStoreHandler } from "./handlers/canvasPatternStore.js";
import { IPatternsRepository, OpenedPattern, PersistedPattern } from "./repositories/patterns/types.js";

export class Startup extends Base {
    private readonly config: CrosslyConfig;
    private readonly storesFactory: StoresFactory;
    private readonly canvasFactory: CrosslyCanvasFacadeFactory;
    private readonly editorElement: HTMLElement;
    private canvas?: ICrosslyCanvasFacade;
    private menus?: IMenus;
    private dialogs?: IDialogs;
    private player?: IPlayer;
    private session?: ISessionStore;
    private store?: IPatternStore;

    private menuCanvasHandler?: IHandler;
    private menuDialogHandler?: IHandler;
    private menuPlayerHandler?: IHandler;
    private menuPatternStoreHandler?: IHandler;
    private canvasPatternStoreHandler?: IHandler;
    private autoSaveHandler?: IHandler;
    private accountHandler?: IHandler;

    constructor() {
        super(Startup.name);

        const configFactory = new ConfigFactory();

        this.config = configFactory.create();
        this.storesFactory = new StoresFactory();
        this.canvasFactory = new CrosslyCanvasFacadeFactory();
        this.editorElement = html.getById<HTMLElement>(document, "crossly");
    }

    public async run(): Promise<void> {
        const loading = new LoadingOverlay(this.editorElement);
        loading.show();

        try {
            const empty = this.createEmptyPattern();
            const blank = this.createCanvas(empty.drawing);
            const { menus, dialogs } = this.createUserInterface();

            const backendFactory = new BackendFactory();
            const backend = backendFactory.create(window, this.config.http);
            const session = this.storesFactory.createSession(backend);
            this.session = session;
            const patterns = this.storesFactory.createPatternsRepository(backend);

            const latest = await this.getLatest(session, patterns, empty);
            const canvas = latest === empty ? blank : this.replaceCanvas(latest.drawing);

            this.connectCanvas(menus, canvas);
            this.center(canvas, latest);
            const store = this.keepSaved(canvas, menus, session, patterns, latest);
            this.connectAccount(dialogs, session, store);
        } finally {
            loading.hide();
        }
    }

    public override dispose(): void {
        super.ensureAlive();

        this.accountHandler?.dispose();
        this.autoSaveHandler?.dispose();
        this.canvasPatternStoreHandler?.dispose();
        this.menuPatternStoreHandler?.dispose();
        this.menuPlayerHandler?.dispose();
        this.menuDialogHandler?.dispose();
        this.menuCanvasHandler?.dispose();

        this.store?.dispose();
        this.session?.dispose();
        this.player?.dispose();
        this.dialogs?.dispose();
        this.menus?.dispose();
        this.canvas?.dispose();

        super.dispose();
    }

    private createCanvas(drawing: CrosslyCanvasPattern): ICrosslyCanvasFacade {
        const canvas = this.canvasFactory.create(this.editorElement, this.config.canvas, drawing);
        canvas.draw();
        this.canvas = canvas;

        return canvas;
    }

    private replaceCanvas(drawing: CrosslyCanvasPattern): ICrosslyCanvasFacade {
        this.canvas?.dispose();
        return this.createCanvas(drawing);
    }

    private createUserInterface(): { menus: IMenus; dialogs: IDialogs } {
        const menus = new Menus(document);
        this.menus = menus;

        const dialogs = new Dialogs(document);
        this.dialogs = dialogs;
        this.menuDialogHandler = new MenuDialogHandler(menus, dialogs);
        this.menuDialogHandler.startListening();

        return { menus, dialogs };
    }

    private connectCanvas(menus: IMenus, canvas: ICrosslyCanvasFacade): void {
        this.menuCanvasHandler = new MenuCanvasHandler(menus, canvas);
        this.menuCanvasHandler.startListening();

        const animationFactory = new CrosslyCanvasAnimationFactory();
        const playerLayer = new PlayerLayer(this.editorElement, document);
        const player = new Player(playerLayer, playerLayer.element, canvas, this.canvasFactory, animationFactory, this.config.canvas, this.config.player);
        this.player = player;
        this.menuPlayerHandler = new MenuPlayerHandler(menus, player);
        this.menuPlayerHandler.startListening();
    }

    private createEmptyPattern(): OpenedPattern {
        const drawingFactory = new CrosslyCanvasDrawingFactory(this.config.canvas.fabric);
        const drawing = drawingFactory.createEmpty();
        return { name: this.config.pattern.defaultName, drawing };
    }

    private async getLatest(
        session: ISessionStore,
        patterns: IPatternsRepository,
        empty: OpenedPattern): Promise<OpenedPattern> {

        try {
            const search = this.findLatest(session, patterns);
            const latest = await this.giveUpAfter(this.config.pattern.openTimeoutMs, search);

            return latest ?? empty;
        } catch (error) {
            console.error("crossly: the latest pattern could not be loaded", error);
            return empty;
        }
    }

    private async findLatest(
        session: ISessionStore,
        patterns: IPatternsRepository): Promise<PersistedPattern | undefined> {

        await session.restore();
        if (session.state.status !== "active") {
            return undefined;
        }

        const [newest] = await patterns.list();
        if (!newest) {
            return undefined;
        }

        return patterns.get(newest.id);
    }

    private center(canvas: ICrosslyCanvasFacade, pattern: OpenedPattern): void {
        canvas.centerDrawing(pattern.drawing.stitch);
        canvas.draw();
    }

    private keepSaved(
        canvas: ICrosslyCanvasFacade,
        menus: IMenus,
        session: ISessionStore,
        patterns: IPatternsRepository,
        opened: OpenedPattern): IPatternStore {

        const store = this.storesFactory.createPattern(patterns, session, opened);
        this.store = store;
        this.canvasPatternStoreHandler = new CanvasPatternStoreHandler(canvas, store);
        this.canvasPatternStoreHandler.startListening();
        this.menuPatternStoreHandler = new MenuPatternStoreHandler(menus, store);
        this.menuPatternStoreHandler.startListening();
        this.autoSaveHandler = new AutoSaveHandler(store, this.config.pattern);
        this.autoSaveHandler.startListening();

        return store;
    }

    private connectAccount(dialogs: IDialogs, session: ISessionStore, store: IPatternStore): void {
        this.accountHandler = new AccountHandler(dialogs.account, session, store, window.location);
        this.accountHandler.startListening();
    }

    private async giveUpAfter<TResult>(timeoutMs: number, task: Promise<TResult>): Promise<TResult> {
        let timer: ReturnType<typeof setTimeout> | undefined;
        const timeout = new Promise<never>((_, reject) => {
            const error = new Error(`no answer in ${timeoutMs} ms`);
            timer = setTimeout(reject, timeoutMs, error);
        });
        const first = [task, timeout];

        try {
            return await Promise.race(first);
        } finally {
            clearTimeout(timer);
        }
    }
}
