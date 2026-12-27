import { BackSideView } from "./back.js";
import assert from "../../asserts/assert.js";
import { InputCanvas } from "../input/input.js";
import { ViewInputCanvas } from "../input/view.js";
import { CrosslyCanvasFacade } from "./facade.js";
import { CrosslyCanvasConfig } from "../../config/types.js";
import { CanvasSide, CrosslyCanvasPattern, ICrosslyCanvasFacade } from "../types.js";
import { VectorDrawingCanvas } from "../drawing/vector/vector.js";
import { FabricRasterDrawingCanvas } from "../drawing/raster/fabric.js";
import { StitchRasterDrawingCanvas } from "../drawing/raster/stitch.js";

export class CrosslyCanvasBuilder {
    private config!: CrosslyCanvasConfig;
    private pattern!: CrosslyCanvasPattern;

    private frontInputHtmlElement!: HTMLElement;
    private frontFabricHtmlElement!: HTMLCanvasElement;
    private frontStitchHtmlElement!: HTMLCanvasElement;
    private frontCueHtmlElement!: HTMLElement;

    private backFabricHtmlElement!: HTMLCanvasElement;
    private backStitchHtmlElement!: HTMLCanvasElement;
    private backCueHtmlElement!: HTMLElement;

    private backSideViewHtmlElement!: HTMLElement;

    private viewOnly = false;

    public build(): ICrosslyCanvasFacade {
        assert.defined(this.config, "CrosslyCanvasConfig");
        assert.defined(this.pattern, "CrosslyCanvasPattern");

        assert.defined(this.frontInputHtmlElement, "frontInputHtmlElement");
        assert.defined(this.frontFabricHtmlElement, "frontFabricHtmlElement");
        assert.defined(this.frontStitchHtmlElement, "frontStitchHtmlElement");
        assert.defined(this.frontCueHtmlElement, "frontCueHtmlElement");

        assert.defined(this.backFabricHtmlElement, "backFabricHtmlElement");
        assert.defined(this.backStitchHtmlElement, "backStitchHtmlElement");
        assert.defined(this.backCueHtmlElement, "backCueHtmlElement");
        assert.defined(this.backSideViewHtmlElement, "backSideViewHtmlElement");

        return this.buildCore();
    }

    public withConfig(config: CrosslyCanvasConfig): CrosslyCanvasBuilder {
        this.config = config;
        return this;
    }

    public withPattern(pattern: CrosslyCanvasPattern): CrosslyCanvasBuilder {
        this.pattern = pattern;
        return this;
    }

    public withViewOnlyInput(): CrosslyCanvasBuilder {
        this.viewOnly = true;
        return this;
    }

    public withFrontInputCanvas(frontInputHtmlElement: HTMLElement): CrosslyCanvasBuilder {
        assert.defined(this.config, "CrosslyCanvasConfig");
        this.frontInputHtmlElement = frontInputHtmlElement;
        return this;
    }

    public withFrontFabricCanvas(frontFabricHtmlElement: HTMLCanvasElement): CrosslyCanvasBuilder {
        this.frontFabricHtmlElement = frontFabricHtmlElement;
        return this;
    }

    public withFrontStitchCanvas(frontStitchHtmlElement: HTMLCanvasElement): CrosslyCanvasBuilder {
        this.frontStitchHtmlElement = frontStitchHtmlElement;
        return this;
    }

    public withFrontCueCanvas(frontCueHtmlElement: HTMLElement): CrosslyCanvasBuilder {
        this.frontCueHtmlElement = frontCueHtmlElement
        return this;
    }

    public withBackFabricCanvas(backFabricHtmlElement: HTMLCanvasElement): CrosslyCanvasBuilder {
        this.backFabricHtmlElement = backFabricHtmlElement;
        return this;
    }

    public withBackStitchCanvas(backStitchHtmlElement: HTMLCanvasElement): CrosslyCanvasBuilder {
        this.backStitchHtmlElement = backStitchHtmlElement;
        return this;
    }

    public withBackCueCanvas(backCueHtmlElement: HTMLElement): CrosslyCanvasBuilder {
        this.backCueHtmlElement = backCueHtmlElement
        return this;
    }

    public withBackSideView(backSideViewHtmlElement: HTMLElement): CrosslyCanvasBuilder {
        this.backSideViewHtmlElement = backSideViewHtmlElement;
        return this;
    }

    private buildCore(): ICrosslyCanvasFacade {

        const inputCanvas = this.viewOnly
            ? new ViewInputCanvas(this.config.input, this.frontInputHtmlElement)
            : new InputCanvas(this.config.input, this.frontInputHtmlElement);

        const frontFabricRasterDrawing = new FabricRasterDrawingCanvas(this.frontFabricHtmlElement);
        const backFabricRasterDrawing = new FabricRasterDrawingCanvas(this.backFabricHtmlElement);

        const frontStitchRasterDrawing = new StitchRasterDrawingCanvas(this.frontStitchHtmlElement, CanvasSide.Front);
        const backStitchRasterDrawing = new StitchRasterDrawingCanvas(this.backStitchHtmlElement, CanvasSide.Back);

        const frontCueVectorDrawing = new VectorDrawingCanvas(this.frontCueHtmlElement);
        const backCueVectorDrawing = new VectorDrawingCanvas(this.backCueHtmlElement);

        const backSideView = new BackSideView(this.backSideViewHtmlElement);

        const crosslyCanvasFacade = new CrosslyCanvasFacade(
            this.config,
            inputCanvas,
            backSideView,
            frontFabricRasterDrawing,
            backFabricRasterDrawing,
            frontStitchRasterDrawing,
            backStitchRasterDrawing,
            frontCueVectorDrawing,
            backCueVectorDrawing,
            this.pattern);

        return crosslyCanvasFacade;
    }
}