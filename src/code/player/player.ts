import { Base } from "../general/base.js";
import { VoidUnsubscribe } from "../types.js";
import { Messaging1 } from "../messaging/impl.js";
import { IPlayer, IPlayerLayer } from "./types.js";
import { PlayerConfig, CrosslyCanvasConfig } from "../config/types.js";
import { CrosslyCanvasAnimationFactory } from "../animation/factory.js";
import { ICrosslyCanvasFacade, StitchPattern } from "../canvas/types.js";
import { CrosslyCanvasFacadeFactory } from "../canvas/crossly/factory.js";
import { AnimationChangeEvent, AnimationChangeListener, IAnimation } from "../animation/types.js";

export class Player extends Base implements IPlayer {
    private canvas?: ICrosslyCanvasFacade;
    private animation?: IAnimation;
    private speed = 1;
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
        this.canvas?.dispose();
        this.messaging.dispose();
    }

    public open(): void {
        this.layer.open();

        if (!this.canvas) {
            this.canvas = this.canvasFactory.createViewOnly(this.element, this.canvasConfig);
            const resizeUn = this.canvas.onBoundsChange(this.handleResize.bind(this));
            super.registerUn(resizeUn);
        }

        this.restart();
    }

    public close(): void {
        this.animation?.stopAnimating();
        this.animation = undefined;

        this.layer.close();
    }

    public restart(): void {
        if (!this.canvas) {
            return;
        }

        this.animation?.stopAnimating();

        const pattern = this.editor.pattern;
        const blank = { fabric: pattern.fabric, stitch: [] };
        this.canvas.load(blank);

        this.animation = this.animationFactory.create(this.canvas, pattern, this.config.revealMarginPx);
        this.animation.onChange(this.handleChange.bind(this));
        this.canvas.center(pattern.stitch, this.config.revealMarginPx);
        this.canvas.draw();

        this.play();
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
        this.canvas?.toggleSplitView();
    }

    public onChange(listener: AnimationChangeListener): VoidUnsubscribe {
        return this.messaging.listenOnChannel1(listener);
    }

    private play(): void {
        const stepMs = this.calculateStepMs(this.editor.pattern.stitch);
        this.animation?.startAnimatingForward(stepMs / this.speed);
    }

    private handleResize(): void {
        if (!this.canvas || !this.animation) {
            return;
        }

        this.canvas.centerDrawing(this.editor.pattern.stitch);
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
