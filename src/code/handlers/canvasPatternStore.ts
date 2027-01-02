import { Base } from "../general/base.js";
import { ICanvasPatternStoreHandler } from "./types.js";
import { ICrosslyCanvasFacade } from "../canvas/types.js";
import { ICurrentPatternStore } from "../stores/currentPattern/types.js";

export class CanvasPatternStoreHandler extends Base implements ICanvasPatternStoreHandler {
    private readonly canvas: ICrosslyCanvasFacade;
    private readonly store: ICurrentPatternStore;

    constructor(canvas: ICrosslyCanvasFacade, store: ICurrentPatternStore) {
        super(CanvasPatternStoreHandler.name);

        this.canvas = canvas;
        this.store = store;
    }

    public startListening(): void {
        super.ensureAlive();
        this.subscribe();
    }

    private handleCanvasChange(): void {
        super.ensureAlive();

        this.store.change(this.canvas.pattern);
    }

    private subscribe(): void {
        const fabricUn = this.canvas.onChangeFabric(this.handleCanvasChange.bind(this));
        super.registerUn(fabricUn);

        const stitchUn = this.canvas.onChangeStitchPattern(this.handleCanvasChange.bind(this));
        super.registerUn(stitchUn);
    }
}
