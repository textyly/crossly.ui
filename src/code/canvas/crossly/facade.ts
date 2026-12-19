import { CrosslyCanvas } from "./crossly.js";
import { IInputCanvas } from "../input/types.js";
import { CrosslyCanvasConfig } from "../../config/types.js";
import { DrawingBox } from "../utilities/drawingBox.js";
import { CrosslyCanvasPattern, DotIndex, IBackSideView, ICrosslyCanvasFacade, StitchPattern, Visibility } from "../types.js";
import { PatternGenerator } from "../utilities/patternGenerator.js";
import { IFabricRasterDrawingCanvas, IStitchRasterDrawingCanvas, IVectorDrawingCanvas } from "../drawing/types.js";

export class CrosslyCanvasFacade extends CrosslyCanvas implements ICrosslyCanvasFacade {
    constructor(
        config: CrosslyCanvasConfig,
        inputCanvas: IInputCanvas,
        backSideView: IBackSideView,
        frontFabricRasterDrawing: IFabricRasterDrawingCanvas,
        backFabricRasterDrawing: IFabricRasterDrawingCanvas,
        frontStitchRasterDrawing: IStitchRasterDrawingCanvas,
        backStitchRasterDrawing: IStitchRasterDrawingCanvas,
        frontCueVectorDrawing: IVectorDrawingCanvas,
        backCueVectorDrawing: IVectorDrawingCanvas) {

        super(
            config,
            inputCanvas,
            backSideView,
            frontFabricRasterDrawing,
            backFabricRasterDrawing,
            frontStitchRasterDrawing,
            backStitchRasterDrawing,
            frontCueVectorDrawing,
            backCueVectorDrawing);
    }

    public get config(): CrosslyCanvasConfig {
        this.ensureAlive();
        return this.configuration;
    }

    public get pattern(): CrosslyCanvasPattern {
        this.ensureAlive();

        return {
            fabric: this.fabricCanvasFacade.pattern,
            stitch: this.stitchCanvasFacade.pattern
        };
    }

    public draw(): void {
        this.ensureAlive();

        this.fabricCanvasFacade.draw();
        this.stitchCanvasFacade.draw();
        this.cueCanvasFacade.draw();
    }

    public load(pattern: CrosslyCanvasPattern): void {
        this.ensureAlive();

        const newFabric = pattern.fabric;
        this.fabricCanvasFacade.load(pattern.fabric);
        this.stitchCanvasFacade.load(newFabric.columns, newFabric.rows, pattern.stitch);
        this.cueCanvasFacade.load(newFabric.columns, newFabric.rows, pattern.stitch);
    }

    public clickDot(dotIdx: DotIndex): void {
        this.ensureAlive();

        this.stitchCanvasFacade.clickDot(dotIdx);
        this.cueCanvasFacade.clickDot(dotIdx);
    }

    public useThread(name: string, color: string, width: number): void {
        this.ensureAlive();

        this.stitchCanvasFacade.useThread(name, color, width);
        this.cueCanvasFacade.useThread(name, color, width);
    }

    public fill(name: string, color: string, width: number): void {
        this.ensureAlive();

        // Keep the current fabric; regenerate the stitch pattern to cover every
        // square, then apply it the same way load() does (one redraw, one change).
        const fabric = this.fabricCanvasFacade.pattern;
        const generator = new PatternGenerator();
        const pattern = generator.generateFullCrossStitch(fabric.columns, fabric.rows, name, color, width);

        this.stitchCanvasFacade.load(fabric.columns, fabric.rows, pattern);
        //this.cueCanvasFacade.load(fabric.columns, fabric.rows, pattern);

        this.draw();
    }

    public undo(): void {
        this.ensureAlive();
        this.stitchCanvasFacade.undo();
        this.cueCanvasFacade.undo();
    }

    public redo(): void {
        this.ensureAlive();
        this.stitchCanvasFacade.redo();
        this.cueCanvasFacade.redo();
    }

    public center(stitch: StitchPattern, marginPx: number): void {
        this.ensureAlive();

        const box = new DrawingBox(stitch);
        if (box.isEmpty) {
            return;
        }

        const showsLeftTop = this.stitchCanvasFacade.shows(box.leftTop, marginPx);
        const showsRightBottom = this.stitchCanvasFacade.shows(box.rightBottom, marginPx);
        const isShown = showsLeftTop && showsRightBottom;
        if (!isShown) {
            this.centerOn(box.middle);
        }
    }

    public centerDrawing(stitch: StitchPattern): void {
        this.ensureAlive();

        const box = new DrawingBox(stitch);
        if (!box.isEmpty) {
            this.centerOn(box.middle);
        }
    }

    public reveal(dotIdx: DotIndex, marginPx: number): void {
        this.ensureAlive();

        if (!this.stitchCanvasFacade.shows(dotIdx, marginPx) && this.centerOn(dotIdx)) {
            this.draw();
        }
    }

    public zoomIn(): void {
        this.ensureAlive();

        this.fabricCanvasFacade.zoomIn();
        this.stitchCanvasFacade.zoomIn();
        this.cueCanvasFacade.zoomIn();

        this.draw();
    }

    public zoomOut(): void {
        this.ensureAlive();

        this.fabricCanvasFacade.zoomOut();
        this.stitchCanvasFacade.zoomOut();
        this.cueCanvasFacade.zoomOut();

        this.draw();
    }

    public toggleSplitView(): void {
        this.ensureAlive();

        this.backSideViewVisibility === Visibility.Visible
            ? this.hideBackSideView()
            : this.showBackSideView();
    }

    private centerOn(dotIdx: DotIndex): boolean {
        this.fabricCanvasFacade.centerOn(dotIdx);
        this.cueCanvasFacade.centerOn(dotIdx);
        return this.stitchCanvasFacade.centerOn(dotIdx);
    }
}
