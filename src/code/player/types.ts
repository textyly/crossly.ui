import { IDisposable, VoidUnsubscribe } from "../types.js";
import { AnimationChangeListener } from "../animation/types.js";

export interface IPlayerLayer {
    open(): void;
    close(): void;
}

export interface IPlayer extends IDisposable {
    open(): void;
    close(): void;

    restart(): void;
    previous(): void;
    toggle(): void;
    next(): void;
    jumpTo(progress: number): void;

    setSpeed(speed: number): void;
    toggleSplitView(): void;

    onChange(listener: AnimationChangeListener): VoidUnsubscribe;
}
