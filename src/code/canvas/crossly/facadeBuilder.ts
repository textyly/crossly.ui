import assert from "../../asserts/assert.js";
import html from "../../utilities.ts/html.js";
import { CrosslyCanvasPattern, ICrosslyCanvasFacade } from "../types.js";
import { CrosslyCanvasBuilder } from "./canvasBuilder.js";
import { CrosslyCanvasConfig } from "../../config/types.js";

export class CrosslyCanvasFacadeBuilder {
    private readonly container: Element;
    private readonly crosslyCanvasBuilder: CrosslyCanvasBuilder;

    private readonly frontSideClassName = "side-container.front";
    private readonly backSideClassName = "side-container.back";
    private readonly inputClassName = "canvas-input";
    private readonly fabricClassName = "canvas-fabric";
    private readonly stitchClassName = "canvas-stitch";
    private readonly cueClassName = "canvas-cue";

    private config!: CrosslyCanvasConfig;

    constructor(container: Element) {
        this.container = container;
        this.crosslyCanvasBuilder = new CrosslyCanvasBuilder();
    }

    public build(): ICrosslyCanvasFacade {
        assert.defined(this.config, "config");
        return this.buildCore(this.config);
    }

    public withConfig(config: CrosslyCanvasConfig): CrosslyCanvasFacadeBuilder {
        this.config = config;
        return this;
    }

    public withPattern(pattern: CrosslyCanvasPattern): CrosslyCanvasFacadeBuilder {
        this.crosslyCanvasBuilder.withPattern(pattern);
        return this;
    }

    public withViewOnlyInput(): CrosslyCanvasFacadeBuilder {
        this.crosslyCanvasBuilder.withViewOnlyInput();
        return this;
    }

    private buildCore(config: CrosslyCanvasConfig): ICrosslyCanvasFacade {
        this.crosslyCanvasBuilder.withConfig(config);

        const frontSide = html.getByClass<HTMLElement>(this.container, this.frontSideClassName);
        const backSide = html.getByClass<HTMLElement>(this.container, this.backSideClassName);

        const frontInputHtmlElement = html.getByClass<HTMLElement>(frontSide, this.inputClassName);
        this.crosslyCanvasBuilder.withFrontInputCanvas(frontInputHtmlElement);

        const frontFabricHtmlElement = html.getByClass<HTMLCanvasElement>(frontSide, this.fabricClassName);
        this.crosslyCanvasBuilder.withFrontFabricCanvas(frontFabricHtmlElement);

        const frontStitchHtmlElement = html.getByClass<HTMLCanvasElement>(frontSide, this.stitchClassName);
        this.crosslyCanvasBuilder.withFrontStitchCanvas(frontStitchHtmlElement);

        const frontCueHtmlElement = html.getByClass<HTMLElement>(frontSide, this.cueClassName);
        this.crosslyCanvasBuilder.withFrontCueCanvas(frontCueHtmlElement);

        const backFabricHtmlElement = html.getByClass<HTMLCanvasElement>(backSide, this.fabricClassName);
        this.crosslyCanvasBuilder.withBackFabricCanvas(backFabricHtmlElement);

        const backStitchHtmlElement = html.getByClass<HTMLCanvasElement>(backSide, this.stitchClassName);
        this.crosslyCanvasBuilder.withBackStitchCanvas(backStitchHtmlElement);

        const backCueHtmlElement = html.getByClass<HTMLElement>(backSide, this.cueClassName);
        this.crosslyCanvasBuilder.withBackCueCanvas(backCueHtmlElement);

        this.crosslyCanvasBuilder.withBackSideView(backSide);

        const crosslyCanvasFacade = this.crosslyCanvasBuilder.build();
        return crosslyCanvasFacade;
    }
}
