import { Listener, VoidUnsubscribe } from "../types.js";

export type AnimationPosition = { threadPathIdx: number; dotIdx: number };
export type AnimationChangeEvent = { progress: number; isPlaying: boolean };
export type AnimationChangeListener = Listener<AnimationChangeEvent>;

export interface IAnimation {
    get progress(): number;
    get isPlaying(): boolean;

    manualNext(): void;
    manualPrev(): void;

    startAnimatingForward(speed: number): void;
    startAnimatingBackward(speed: number): void;
    stopAnimating(): void;
    revealCurrent(): void;

    onChange(listener: AnimationChangeListener): VoidUnsubscribe;
}
