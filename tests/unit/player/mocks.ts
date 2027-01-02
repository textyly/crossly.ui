import type { CrosslyCanvasConfig } from '../../../src/code/config/types.js';
import type { IPlayerLayer } from '../../../src/code/player/types.js';
import type { AnimationChangeListener, IAnimation } from '../../../src/code/animation/types.js';
import type { CrosslyCanvasPattern, ICrosslyCanvasFacade } from '../../../src/code/canvas/types.js';
import type { CrosslyCanvasAnimationFactory } from '../../../src/code/animation/factory.js';
import type { CrosslyCanvasFacadeFactory } from '../../../src/code/canvas/crossly/factory.js';

export class FakeParts {
    public readonly calls: string[] = [];
    public readonly loaded: CrosslyCanvasPattern[] = [];
    public readonly steps: number[] = [];

    public canvasesBuilt = 0;
    public progress = 0;
    public isPlaying = false;

    private resizeListener?: () => void;
    private changeListener?: AnimationChangeListener;

    public constructor(private readonly canvasPattern: CrosslyCanvasPattern) { }

    public get layer(): IPlayerLayer {
        return {
            open: () => { this.calls.push('layer open'); },
            close: () => { this.calls.push('layer close'); },
        };
    }

    public get editor(): ICrosslyCanvasFacade {
        return { pattern: this.canvasPattern } as unknown as ICrosslyCanvasFacade;
    }

    public get canvasFactory(): CrosslyCanvasFacadeFactory {
        const canvas = {
            dispose: () => { this.calls.push('dispose'); },
            center: (_stitch: unknown, marginPx: number) => { this.calls.push(`center ${marginPx}`); },
            centerPattern: () => { this.calls.push('center pattern'); },
            draw: () => { this.calls.push('draw'); },
            toggleSplitView: () => { this.calls.push('split'); },
            onBoundsChange: (listener: () => void) => { this.resizeListener = listener; return () => { this.resizeListener = undefined; }; },
        };
        const createViewOnly = (_element: Element, _config: CrosslyCanvasConfig, pattern: CrosslyCanvasPattern) => {
            this.canvasesBuilt += 1;
            this.loaded.push(pattern);
            this.calls.push('canvas');
            return canvas;
        };

        return { createViewOnly } as unknown as CrosslyCanvasFacadeFactory;
    }

    public get animationFactory(): CrosslyCanvasAnimationFactory {
        const parts = this;
        const animation = {
            get progress() { return parts.progress; },
            get isPlaying() { return parts.isPlaying; },
            startAnimatingForward: (stepMs: number) => { this.isPlaying = true; this.steps.push(stepMs); this.calls.push('start'); },
            stopAnimating: () => { this.isPlaying = false; this.calls.push('stop'); },
            manualNext: () => { this.calls.push('next'); },
            manualPrev: () => { this.calls.push('previous'); },
            revealCurrent: () => { this.calls.push('reveal'); },
            onChange: (listener: AnimationChangeListener) => { this.changeListener = listener; },
        };
        const create = () => {
            this.progress = 0;
            this.calls.push('animation');
            return animation as unknown as IAnimation;
        };

        return { create } as unknown as CrosslyCanvasAnimationFactory;
    }

    public resize(): void {
        this.resizeListener?.();
    }

    public report(progress: number): void {
        this.changeListener?.({ progress, isPlaying: this.isPlaying });
    }
}
