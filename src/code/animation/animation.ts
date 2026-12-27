import { AnimationChangeEvent, AnimationChangeListener, AnimationPosition, IAnimation } from "./types.js";
import { VoidUnsubscribe } from "../types.js";
import { Messaging1 } from "../messaging/impl.js";
import { IMessaging1 } from "../messaging/types.js";
import assert from "../asserts/assert.js";
import { IStitchThreadPath } from "../canvas/utilities/arrays/types.js";
import { CrosslyCanvasPattern, ICrosslyCanvasFacade, StitchPattern } from "../canvas/types.js";

export class CrosslyCanvasAnimation implements IAnimation {
    private readonly crosslyCanvas: ICrosslyCanvasFacade;
    private readonly pattern: CrosslyCanvasPattern;
    private readonly revealMarginPx: number;
    private readonly messaging: IMessaging1<AnimationChangeEvent>;

    private threadPathIdx!: number;
    private dotIdx!: number;
    private timerId?: ReturnType<typeof setInterval>;

    constructor(crosslyCanvas: ICrosslyCanvasFacade, pattern: CrosslyCanvasPattern, revealMarginPx: number, position: AnimationPosition) {
        this.pattern = pattern;
        this.crosslyCanvas = crosslyCanvas;
        this.revealMarginPx = revealMarginPx;
        this.messaging = new Messaging1();
        this.threadPathIdx = position.threadPathIdx;
        this.dotIdx = position.dotIdx;
    }

    public get progress(): number {
        const paths = this.pattern.stitch;
        const total = this.calculatePatternLength(paths) - 1;
        const done = this.calculatePatternLength(paths.slice(0, this.threadPathIdx)) + this.dotIdx;

        return total > 0 ? done / total : 1;
    }

    public get isPlaying(): boolean {
        return this.timerId !== undefined;
    }

    public onChange(listener: AnimationChangeListener): VoidUnsubscribe {
        return this.messaging.listenOnChannel1(listener);
    }

    public revealCurrent(): void {
        this.assertValidState();

        if (this.dotIdx > 0) {
            const threadPath = this.pattern.stitch[this.threadPathIdx];
            const dot = this.dotIdx - 1;
            const dotIdx = { dotX: threadPath.indexesX[dot], dotY: threadPath.indexesY[dot] };

            this.crosslyCanvas.reveal(dotIdx, this.revealMarginPx);
        }
    }

    public manualNext(): void {
        this.assertValidState();

        this.stopAnimating();
        this.manualNextCore();
        this.invokeChange();
    }

    public manualPrev(): void {
        this.assertValidState();

        this.stopAnimating();
        this.manualPrevCore();
        this.revealCurrent();
        this.invokeChange();
    }

    public startAnimatingForward(speed: number): void {
        assert.greaterThanZero(speed, "speed");
        this.assertValidState();

        this.stopAnimating();
        this.startAnimatingForwardCore(speed);
        this.invokeChange();
    }

    public startAnimatingBackward(speed: number): void {
        assert.greaterThanZero(speed, "speed");
        this.assertValidState();

        this.stopAnimating();
        this.startAnimatingBackwardCore(speed);
    }

    public stopAnimating(): void {
        this.assertValidState();

        if (this.timerId) {
            this.stopAnimateCore(this.timerId);
            this.timerId = undefined;
            this.invokeChange();
        }
    }

    private manualNextCore(): boolean {
        let hasNext = false;
        const stitchPattern = this.pattern.stitch;
        const currentThreadPath = stitchPattern[this.threadPathIdx];
        const threadPaths = stitchPattern.length;
        const threadPathDots = currentThreadPath.length;

        if (this.dotIdx < threadPathDots) {

            this.crossNextHole(currentThreadPath, this.dotIdx);

            this.dotIdx += 1;
            hasNext = true;

        } else if (this.threadPathIdx < threadPaths - 1) {

            this.useNewThread(stitchPattern, this.threadPathIdx + 1);

            this.threadPathIdx += 1;
            this.dotIdx = 0;
            hasNext = true;
        }

        return hasNext;
    }

    private manualPrevCore(): boolean {
        let hasNext = false;

        if (this.dotIdx > 0) {

            this.uncrossCurrentHole();

            this.dotIdx -= 1;
            hasNext = true;

        } else if (this.threadPathIdx > 0) {

            this.unuseCurrentThread();

            this.threadPathIdx -= 1;
            const previousThreadPath = this.pattern.stitch[this.threadPathIdx];

            this.dotIdx = previousThreadPath.length;
            hasNext = true;
        }

        return hasNext;
    }

    private startAnimatingForwardCore(speed: number): void {
        this.timerId = setInterval(() => {

            const hasNext = this.manualNextCore();
            if (hasNext) {
                this.invokeChange();
            } else {
                this.stopAnimating();
            }

        }, speed);
    }

    private startAnimatingBackwardCore(speed: number): void {
        this.timerId = setInterval(() => {

            const hasNext = this.manualPrevCore();
            if (!hasNext) {
                this.stopAnimating();
            }

        }, speed);
    }

    private stopAnimateCore(timerId: ReturnType<typeof setInterval>): void {
        clearInterval(timerId);
    }

    private crossNextHole(threadPath: IStitchThreadPath, dot: number): void {
        const dotIdx = {
            dotX: threadPath.indexesX[dot],
            dotY: threadPath.indexesY[dot]
        };

        this.crosslyCanvas.reveal(dotIdx, this.revealMarginPx);
        this.crosslyCanvas.clickDot(dotIdx);
    }

    private useNewThread(stitchPattern: StitchPattern, nextThreadPathIdx: number): void {
        const nextThreadPath = stitchPattern[nextThreadPathIdx];
        this.crosslyCanvas.useThread(nextThreadPath.name, nextThreadPath.color, nextThreadPath.width);
    }

    private uncrossCurrentHole(): void {
        this.crosslyCanvas.undo();
    }

    private unuseCurrentThread(): void {
        this.crosslyCanvas.undo();
    }

    private calculatePatternLength(stitchPattern: StitchPattern): number {
        let length = 0;

        stitchPattern.forEach((threadPath) => {
            length += 1; // add 1 to reflect the given thread

            const dots = threadPath.length;
            length += dots;
        });

        return length;
    }

    private invokeChange(): void {
        const event = { progress: this.progress, isPlaying: this.isPlaying };
        this.messaging.sendToChannel1(event);
    }

    private assertValidState(): void {
        const stitchPattern = this.pattern.stitch;
        const currentThreadPath = stitchPattern[this.threadPathIdx];
        assert.defined(currentThreadPath, "currentThreadPath");
    }
}