import { InputCanvas } from "./input.js";

export class ViewInputCanvas extends InputCanvas {
    protected override invokePointerUp(): void { }
    protected override invokePointerMove(): void { }
    protected override invokeUndo(): void { }
    protected override invokeRedo(): void { }
    protected override invokeZoomIn(): void { }
    protected override invokeZoomOut(): void { }
}
