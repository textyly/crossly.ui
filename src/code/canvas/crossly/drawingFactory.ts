import { CrosslyCanvasPattern } from "../types.js";
import { FabricCanvasConfig } from "../../config/types.js";

export class CrosslyCanvasDrawingFactory {
    private readonly config: FabricCanvasConfig;

    constructor(config: FabricCanvasConfig) {
        this.config = config;
    }

    public createEmpty(): CrosslyCanvasPattern {
        const { name, color, columns, rows } = this.config;
        const dots = { color: this.config.dots.color };
        const threads = { color: this.config.threads.color };
        const fabric = { name, color, columns, rows, dots, threads };

        return { fabric, stitch: [] };
    }
}
