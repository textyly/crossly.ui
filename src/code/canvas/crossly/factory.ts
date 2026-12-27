import { CrosslyCanvasPattern, ICrosslyCanvasFacade } from "../types.js";
import { CrosslyCanvasConfig } from "../../config/types.js";
import { CrosslyCanvasFacadeBuilder } from "./facadeBuilder.js";

export class CrosslyCanvasFacadeFactory {

    public create(container: Element, config: CrosslyCanvasConfig, pattern: CrosslyCanvasPattern): ICrosslyCanvasFacade {
        const canvasBuilder = this.createBuilder(container, config, pattern);

        const canvasFacade = canvasBuilder.build();
        return canvasFacade;
    }

    public createViewOnly(container: Element, config: CrosslyCanvasConfig, pattern: CrosslyCanvasPattern): ICrosslyCanvasFacade {
        const canvasBuilder = this.createBuilder(container, config, pattern);
        canvasBuilder.withViewOnlyInput();

        const canvasFacade = canvasBuilder.build();
        return canvasFacade;
    }

    private createBuilder(container: Element, config: CrosslyCanvasConfig, pattern: CrosslyCanvasPattern): CrosslyCanvasFacadeBuilder {
        const canvasBuilder = new CrosslyCanvasFacadeBuilder(container);
        canvasBuilder.withConfig(config);
        canvasBuilder.withPattern(pattern);

        return canvasBuilder;
    }
}
