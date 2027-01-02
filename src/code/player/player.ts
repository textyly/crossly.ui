import { replayedSteps } from "./consts.js";
import { Base } from "../general/base.js";
import { VoidUnsubscribe } from "../types.js";
import { Messaging1 } from "../messaging/impl.js";
import { IPlayer, IPlayerLayer } from "./types.js";
import { PlayerConfig, CrosslyCanvasConfig } from "../config/types.js";
import { AnimationSteps } from "../animation/steps.js";
import { CrosslyCanvasAnimationFactory } from "../animation/factory.js";
import { CrosslyCanvasPattern, ICrosslyCanvasFacade, StitchPattern } from "../canvas/types.js";
import { CrosslyCanvasFacadeFactory } from "../canvas/crossly/factory.js";
import { AnimationChangeEvent, AnimationChangeListener, IAnimation } from "../animation/types.js";

export class Player extends Base implements IPlayer {
    private canvas?: ICrosslyCanvasFacade;
    private animation?: IAnimation;
    private stopResizing?: VoidUnsubscribe;
    private speed = 1;
    private showsBack = false;
    private readonly messaging = new Messaging1<AnimationChangeEvent>();

    constructor(
        private readonly layer: IPlayerLayer,
        private readonly element: HTMLElement,
        private readonly editor: ICrosslyCanvasFacade,
        private readonly canvasFactory: CrosslyCanvasFacadeFactory,
        private readonly animationFactory: CrosslyCanvasAnimationFactory,
        private readonly canvasConfig: CrosslyCanvasConfig,
        private readonly config: PlayerConfig,
    ) {
        super(Player.name);
    }

    public override dispose(): void {
        super.ensureAlive();

        this.close();
        super.dispose();
        this.messaging.dispose();
    }

    public open(): void {
        this.layer.open();
        this.startAt(0);
        this.play();
    }

    public close(): void {
        this.animation?.stopAnimating();
        this.animation = undefined;
        this.removeCanvas();

        this.layer.close();
    }

    public restart(): void {
        if (!this.animation) {
            return;
        }

        this.startAt(0);
        this.play();
    }

    public jumpTo(progress: number): void {
        if (!this.animation) {
            return;
        }

        this.startAt(progress);
        this.report();
    }

    public previous(): void {
        this.animation?.manualPrev();
    }

    public toggle(): void {
        if (!this.animation) {
            return;
        }

        if (this.animation.isPlaying) {
            this.animation.stopAnimating();
        } else if (this.animation.progress === 1) {
            this.restart();
        } else {
            this.play();
        }
    }

    public next(): void {
        this.animation?.manualNext();
    }

    public setSpeed(speed: number): void {
        this.speed = speed;

        if (this.animation?.isPlaying) {
            this.play();
        }
    }

    public toggleSplitView(): void {
        if (!this.canvas) {
            return;
        }

        this.showsBack = !this.showsBack;
        this.canvas.toggleSplitView();
    }

    public onChange(listener: AnimationChangeListener): VoidUnsubscribe {
        return this.messaging.listenOnChannel1(listener);
    }

    private startAt(progress: number): void {
        this.animation?.stopAnimating();
        this.removeCanvas();

        const pattern = this.editor.pattern;
        const steps = new AnimationSteps(pattern);
        const step = steps.findStep(progress);
        const replayed = Math.min(step, replayedSteps);
        const position = steps.findPosition(step - replayed);
        const canvasPattern = steps.cut(position);
        const canvas = this.createCanvas(canvasPattern);

        this.animation = this.animationFactory.create(canvas, pattern, this.config.revealMarginPx, position);
        canvas.center(pattern.stitch, this.config.revealMarginPx);
        canvas.draw();
        this.replay(this.animation, replayed);
        this.animation.onChange(this.handleChange.bind(this));
    }

    // WHY: only a step draws the needle and follows it, so the last steps are taken and not loaded
    private replay(animation: IAnimation, steps: number): void {
        for (let step = 0; step < steps; step++) {
            animation.manualNext();
        }
    }

    private createCanvas(canvasPattern: CrosslyCanvasPattern): ICrosslyCanvasFacade {
        const canvas = this.canvasFactory.createViewOnly(this.element, this.canvasConfig, canvasPattern);
        this.stopResizing = canvas.onBoundsChange(this.handleResize.bind(this));
        this.canvas = canvas;

        if (this.showsBack) {
            canvas.toggleSplitView();
        }

        return canvas;
    }

    private removeCanvas(): void {
        this.stopResizing?.();
        this.canvas?.dispose();

        this.stopResizing = undefined;
        this.canvas = undefined;
    }

    private report(): void {
        if (this.animation) {
            const { progress, isPlaying } = this.animation;
            const event = { progress, isPlaying };
            this.handleChange(event);
        }
    }

    private play(): void {
        const stepMs = this.calculateStepMs(this.editor.pattern.stitch);
        this.animation?.startAnimatingForward(stepMs / this.speed);
    }

    private handleResize(): void {
        if (!this.canvas || !this.animation) {
            return;
        }

        this.canvas.centerPattern(this.editor.pattern.stitch);
        this.animation.revealCurrent();
        this.canvas.draw();
    }

    private handleChange(event: AnimationChangeEvent): void {
        this.messaging.sendToChannel1(event);
    }

    private calculateStepMs(stitch: StitchPattern): number {
        const steps = stitch.reduce((total, path) => total + path.length + 1, 0);
        return Math.min(this.config.maxStepMs, this.config.durationMs / steps);
    }
}
