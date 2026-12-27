import { AnimationPosition } from "./types.js";
import { IStitchThreadPath } from "../canvas/utilities/arrays/types.js";
import { CrosslyCanvasPattern, StitchPattern } from "../canvas/types.js";
import { StitchThreadPath } from "../canvas/utilities/arrays/thread/stitch.js";

export class AnimationSteps {
    private readonly pattern: CrosslyCanvasPattern;

    constructor(pattern: CrosslyCanvasPattern) {
        this.pattern = pattern;
    }

    public findStep(progress: number): number {
        const steps = this.count(this.pattern.stitch);
        return Math.round(progress * (steps - 1));
    }

    public findPosition(step: number): AnimationPosition {
        const stitch = this.pattern.stitch;
        let threadPathIdx = 0;

        while (step > stitch[threadPathIdx].length) {
            step -= stitch[threadPathIdx].length + 1;
            threadPathIdx += 1;
        }

        return { threadPathIdx, dotIdx: step };
    }

    public cut(position: AnimationPosition): CrosslyCanvasPattern {
        const done = this.pattern.stitch.slice(0, position.threadPathIdx);
        const current = this.cutThreadPath(this.pattern.stitch[position.threadPathIdx], position.dotIdx);
        const stitch = [...done, current];

        return { fabric: this.pattern.fabric, stitch };
    }

    private count(stitch: StitchPattern): number {
        return stitch.reduce((total, path) => total + path.length + 1, 0);
    }

    private cutThreadPath(path: IStitchThreadPath, dots: number): IStitchThreadPath {
        const cut = new StitchThreadPath(path.name, path.color, path.width);

        for (let index = 0; index < dots; index++) {
            cut.pushDotIndex(path.indexesX[index], path.indexesY[index]);
        }

        return cut;
    }
}
