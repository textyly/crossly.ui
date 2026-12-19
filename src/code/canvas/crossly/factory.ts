import { ICrosslyCanvasFacade } from "../types.js";
import { CrosslyCanvasConfig } from "../../config/types.js";
import { CrosslyCanvasFacadeBuilder } from "./facadeBuilder.js";

export class CrosslyCanvasFacadeFactory {

    public create(container: Element, config: CrosslyCanvasConfig): ICrosslyCanvasFacade {
        const canvasBuilder = new CrosslyCanvasFacadeBuilder(container);
        canvasBuilder.withConfig(config);

        const canvasFacade = canvasBuilder.build();
        return canvasFacade;
    }

    public createViewOnly(container: Element, config: CrosslyCanvasConfig): ICrosslyCanvasFacade {
        const canvasBuilder = new CrosslyCanvasFacadeBuilder(container);
        canvasBuilder.withConfig(config);
        canvasBuilder.withViewOnlyInput();

        const canvasFacade = canvasBuilder.build();
        return canvasFacade;
    }
}
