import { Base } from "../general/base.js";
import { IMenuCanvasHandler } from "./types.js";
import { ICrosslyCanvasFacade } from "../canvas/types.js";
import { ChangeStitchPatternEvent } from "../canvas/virtual/types.js";
import { ChangeThreadEvent, IMenus } from "../menu/menus/types.js";

export class MenuCanvasHandler extends Base implements IMenuCanvasHandler {
    private readonly menus: IMenus;

    constructor(menus: IMenus) {
        super(MenuCanvasHandler.name);

        this.menus = menus;
    }

    public listen(canvas: ICrosslyCanvasFacade): void {
        super.ensureAlive();
        this.subscribe(canvas);
    }

    private handleMenuUndo(canvas: ICrosslyCanvasFacade): void {
        super.ensureAlive();

        canvas.undo();
    }

    private handleMenuRedo(canvas: ICrosslyCanvasFacade): void {
        super.ensureAlive();

        canvas.redo();
    }

    private handleMenuZoomIn(canvas: ICrosslyCanvasFacade): void {
        super.ensureAlive();

        canvas.zoomIn();
    }

    private handleMenuZoomOut(canvas: ICrosslyCanvasFacade): void {
        super.ensureAlive();

        canvas.zoomOut();
    }

    private handleMenuToggleSplitView(canvas: ICrosslyCanvasFacade): void {
        super.ensureAlive();

        canvas.toggleSplitView();
    }

    private handleMenuChangeThread(canvas: ICrosslyCanvasFacade, event: ChangeThreadEvent): void {
        super.ensureAlive();

        canvas.useThread(event.thread.name, event.thread.color, event.thread.width); // TODO:
    }

    private handleBackSideMenuClose(canvas: ICrosslyCanvasFacade): void {
        super.ensureAlive();

        // close button is being clicked so back side view is visible, just toggle
        canvas.toggleSplitView();
    }

    private handleCanvasChangeStitchPattern(event: ChangeStitchPatternEvent): void {
        super.ensureAlive();

        const colors = event.pattern
            .filter((threadPath) => threadPath.length > 0)
            .map((threadPath) => {
                return {
                    name: threadPath.name,
                    color: threadPath.color,
                    width: threadPath.width
                };
            });

        if (colors.length > 0) {
            const menu = this.menus.threadPalette;
            menu.add(colors);
        }
    }

    private subscribe(canvas: ICrosslyCanvasFacade): void {
        this.subscribeCanvas(canvas);
        this.subscribeMenu(canvas);
    }

    private subscribeCanvas(canvas: ICrosslyCanvasFacade): void {
        const loadPatternUn = canvas.onChangeStitchPattern(this.handleCanvasChangeStitchPattern.bind(this));
        super.registerUn(loadPatternUn);
    }

    private subscribeMenu(canvas: ICrosslyCanvasFacade): void {
        const paletteMenu = this.menus.threadPalette;
        const changeThreadUn = paletteMenu.onChangeThread(this.handleMenuChangeThread.bind(this, canvas));
        super.registerUn(changeThreadUn);

        const undoMenu = this.menus.undo;
        const undoUn = undoMenu.onUndo(this.handleMenuUndo.bind(this, canvas));
        super.registerUn(undoUn);

        const redoUn = undoMenu.onRedo(this.handleMenuRedo.bind(this, canvas));
        super.registerUn(redoUn);

        const zoomMenu = this.menus.zoom;
        const zoominUn = zoomMenu.onZoomIn(this.handleMenuZoomIn.bind(this, canvas));
        super.registerUn(zoominUn);

        const zoomoutUn = zoomMenu.onZoomOut(this.handleMenuZoomOut.bind(this, canvas));
        super.registerUn(zoomoutUn);

        const splitViewMenu = this.menus.splitView;
        const splitUn = splitViewMenu.onToggleSplitView(this.handleMenuToggleSplitView.bind(this, canvas));
        super.registerUn(splitUn);

        const closeMenu = this.menus.close;
        const closeUn = closeMenu.onClose(this.handleBackSideMenuClose.bind(this, canvas));
        super.registerUn(closeUn);
    }
}