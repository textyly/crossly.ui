import { DotIndex, StitchPattern } from "../types.js";

export class DrawingBox {
    private left = Infinity;
    private right = -Infinity;
    private top = Infinity;
    private bottom = -Infinity;

    constructor(pattern: StitchPattern) {
        this.measure(pattern);
    }

    public get isEmpty(): boolean {
        return this.left === Infinity;
    }

    public get leftTop(): DotIndex {
        return { dotX: this.left, dotY: this.top };
    }

    public get rightBottom(): DotIndex {
        return { dotX: this.right, dotY: this.bottom };
    }

    public get middle(): DotIndex {
        return { dotX: (this.left + this.right) / 2, dotY: (this.top + this.bottom) / 2 };
    }

    private measure(pattern: StitchPattern): void {
        for (const path of pattern) {
            for (let index = 0; index < path.length; index++) {
                const dotX = path.indexesX[index];
                const dotY = path.indexesY[index];

                this.left = Math.min(this.left, dotX);
                this.right = Math.max(this.right, dotX);
                this.top = Math.min(this.top, dotY);
                this.bottom = Math.max(this.bottom, dotY);
            }
        }
    }
}
