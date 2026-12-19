import { VoidUnsubscribe } from "../types.js";
import { AnimationChangeListener } from "../animation/types.js";

export interface IPlayerLayer {
    open(): void;
    close(): void;
}

export interface IPlayer {
    open(): void;
    close(): void;

    restart(): void;
    previous(): void;
    toggle(): void;
    next(): void;

    setSpeed(speed: number): void;
    toggleSplitView(): void;

    onChange(listener: AnimationChangeListener): VoidUnsubscribe;
}
