import { Base } from "../general/base.js";
import { ICanvasPatternStoreHandler } from "./types.js";
import { ICrosslyCanvasFacade } from "../canvas/types.js";
import { IPatternStore } from "../stores/pattern/types.js";

export class CanvasPatternStoreHandler extends Base implements ICanvasPatternStoreHandler {
    private readonly store: IPatternStore;

    constructor(store: IPatternStore) {
        super(CanvasPatternStoreHandler.name);

        this.store = store;
    }

    public listen(canvas: ICrosslyCanvasFacade): void {
        super.ensureAlive();
        this.subscribe(canvas);
    }

    private handleCanvasChange(canvas: ICrosslyCanvasFacade): void {
        super.ensureAlive();

        this.store.change(canvas.pattern);
    }

    private subscribe(canvas: ICrosslyCanvasFacade): void {
        const fabricUn = canvas.onChangeFabric(this.handleCanvasChange.bind(this, canvas));
        super.registerUn(fabricUn);

        const stitchUn = canvas.onChangeStitchPattern(this.handleCanvasChange.bind(this, canvas));
        super.registerUn(stitchUn);
    }
}
