import { AnimationPosition, IAnimation } from "./types.js";
import { CrosslyCanvasAnimation } from "./animation.js";
import { CrosslyCanvasPattern, ICrosslyCanvasFacade } from "../canvas/types.js";

export class CrosslyCanvasAnimationFactory {
    public create(crosslyCanvas: ICrosslyCanvasFacade, pattern: CrosslyCanvasPattern, revealMarginPx: number, position: AnimationPosition): IAnimation {
        const animation = new CrosslyCanvasAnimation(crosslyCanvas, pattern, revealMarginPx, position);
        return animation;
    }
}