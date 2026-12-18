import { Base } from "../general/base.js";
import { ICanvasPatternHandler } from "./types.js";
import { IPatternStore } from "../stores/pattern/types.js";
import { CrosslyCanvasChangeEvent, ICrosslyCanvasObserver } from "../canvas/types.js";

export class CanvasPatternHandler extends Base implements ICanvasPatternHandler {
    private readonly canvas: ICrosslyCanvasObserver;
    private readonly store: IPatternStore;

    constructor(canvas: ICrosslyCanvasObserver, store: IPatternStore) {
        super(CanvasPatternHandler.name);

        this.canvas = canvas;
        this.store = store;

        this.subscribe();
    }

    private handleCanvasChange(event: CrosslyCanvasChangeEvent): void {
        super.ensureAlive();

        this.store.change(event.pattern);
    }

    private subscribe(): void {
        const changeUn = this.canvas.onChange(this.handleCanvasChange.bind(this));
        super.registerUn(changeUn);
    }
}
