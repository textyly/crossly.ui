import { ICrosslyCanvasFacade } from "../types.js";
import { CrosslyCanvasConfig } from "../../config/types.js";
import { CrosslyCanvasFacadeBuilder } from "./facadeBuilder.js";

export class CrosslyCanvasFacadeFactory {

    public create(document: Document, config: CrosslyCanvasConfig): ICrosslyCanvasFacade {
        const canvasBuilder = new CrosslyCanvasFacadeBuilder(document);
        canvasBuilder.withConfig(config);

        const canvasFacade = canvasBuilder.build();
        return canvasFacade;
    }
}