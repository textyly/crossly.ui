import { Menus } from "./menu/menus.js";
import html from "./utilities.ts/html.js";
import { Player } from "./player/player.js";
import { Dialogs } from "./dialog/dialog.js";
import { PlayerLayer } from "./player/layer.js";
import { CrosslyConfig } from "./config/types.js";
import { ConfigFactory } from "./config/factory.js";
import { StoresFactory } from "./stores/factory.js";
import { LoadingOverlay } from "./loading/overlay.js";
import { BackendFactory } from "./backend/factory.js";
import { AutoSaveHandler } from "./handlers/autoSave.js";
import { ICrosslyCanvasFacade } from "./canvas/types.js";
import { ISessionStore } from "./stores/session/types.js";
import { MenuCanvasHandler } from "./handlers/menuCanvas.js";
import { MenuDialogHandler } from "./handlers/menuDialog.js";
import { MenuPlayerHandler } from "./handlers/menuPlayer.js";
import { CrosslyCanvasAnimationFactory } from "./animation/factory.js";
import { CrosslyCanvasFacadeFactory } from "./canvas/crossly/factory.js";
import { CanvasPatternStoreHandler } from "./handlers/canvasPatternStore.js";
import { IHandler, IMenuCanvasHandler, ICanvasPatternStoreHandler } from "./handlers/types.js";
import { IPatternsRepository, OpenedPattern, PersistedPattern } from "./repositories/patterns/types.js";

export class Startup {
    private readonly config: CrosslyConfig;
    private readonly storesFactory: StoresFactory;
    private readonly canvasFactory: CrosslyCanvasFacadeFactory;
    private readonly editorElement: HTMLElement;
    private menuCanvasHandler?: IMenuCanvasHandler;
    private menuDialogHandler?: IHandler;
    private menuPlayerHandler?: IHandler;
    private canvasPatternStoreHandler?: ICanvasPatternStoreHandler;
    private autoSaveHandler?: IHandler;

    constructor() {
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
            const canvas = this.createCanvas();
            this.createUserInterface(canvas);

            const backendFactory = new BackendFactory();
            const backend = backendFactory.create(window, this.config.http);
            const session = this.storesFactory.createSession(backend);
            const patterns = this.storesFactory.createPatternsRepository(backend);

            const empty = this.createEmptyPattern(canvas);
            const latest = await this.getLatest(session, patterns, empty);

            this.open(canvas, latest);
            this.keepSaved(canvas, session, patterns, latest);
        } finally {
            loading.hide();
        }
    }

    private createCanvas(): ICrosslyCanvasFacade {
        const canvas = this.canvasFactory.create(this.editorElement, this.config.canvas);
        canvas.draw();

        return canvas;
    }

    private createUserInterface(canvas: ICrosslyCanvasFacade): void {
        const menus = new Menus(document);
        this.menuCanvasHandler = new MenuCanvasHandler(menus);
        this.menuCanvasHandler.listen(canvas);

        const dialogs = new Dialogs(document);
        this.menuDialogHandler = new MenuDialogHandler(menus, dialogs);
        this.menuDialogHandler.listen();

        const animationFactory = new CrosslyCanvasAnimationFactory();
        const playerLayer = new PlayerLayer(this.editorElement, document);
        const player = new Player(playerLayer, playerLayer.element, canvas, this.canvasFactory, animationFactory, this.config.canvas, this.config.player);
        this.menuPlayerHandler = new MenuPlayerHandler(menus, player);
        this.menuPlayerHandler.listen();
    }

    private createEmptyPattern(canvas: ICrosslyCanvasFacade): OpenedPattern {
        return { name: this.config.pattern.defaultName, drawing: canvas.pattern };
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

    private open(canvas: ICrosslyCanvasFacade, pattern: OpenedPattern): void {
        canvas.load(pattern.drawing);
        canvas.centerDrawing(pattern.drawing.stitch);
        canvas.draw();
    }

    private keepSaved(
        canvas: ICrosslyCanvasFacade,
        session: ISessionStore,
        patterns: IPatternsRepository,
        opened: OpenedPattern): void {

        const store = this.storesFactory.createPattern(patterns, session, opened);
        this.canvasPatternStoreHandler = new CanvasPatternStoreHandler(store);
        this.canvasPatternStoreHandler.listen(canvas);
        this.autoSaveHandler = new AutoSaveHandler(store, this.config.pattern);
        this.autoSaveHandler.listen();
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
