import { IDisposable, Listener, VoidListener, VoidUnsubscribe } from "../../types.js";

export type RenameEvent = { name: string };
export type RenameListener = Listener<RenameEvent>;

export type Threads = Array<Thread>;

export interface IMenus extends IDisposable {
    get patterns(): IPatternsMenu;
    get account(): IAccountMenu;
    get share(): IShareMenu;
    get patternName(): IPatternNameMenu;
    get undo(): IUndoMenu;
    get zoom(): IZoomMenu;
    get threadPalette(): IThreadPaletteMenu;
    get splitView(): ISplitViewMenu;
    get close(): ICloseMenu;
    get watch(): IWatchMenu;
    get closePlayer(): IClosePlayerMenu;
    get playback(): IPlaybackMenu;
    get playerSplit(): IPlayerSplitMenu;
}

export interface IPatternsMenu extends IDisposable {
    onOpenPatterns(listener: VoidListener): VoidUnsubscribe;
}

export interface IAccountMenu extends IDisposable {
    onOpenAccount(listener: VoidListener): VoidUnsubscribe;
}

export interface IPatternNameMenu extends IDisposable {
    show(name: string): void;

    onRename(listener: RenameListener): VoidUnsubscribe;
}

export interface IShareMenu extends IDisposable {
    onOpenShare(listener: VoidListener): VoidUnsubscribe;
}

export interface IThreadPaletteMenu extends IDisposable {
    add(threads: Threads): void;
    change(thread: Thread): void;

    onChangeThread(listener: ChangeThreadListener): VoidUnsubscribe;
    onOpenThreadPicker(listener: VoidListener): VoidUnsubscribe;
}

export interface IUndoMenu extends IDisposable {
    onUndo(listener: VoidListener): VoidUnsubscribe;
    onRedo(listener: VoidListener): VoidUnsubscribe;
}

export interface IZoomMenu extends IDisposable {
    onZoomIn(listener: VoidListener): VoidUnsubscribe;
    onZoomOut(listener: VoidListener): VoidUnsubscribe;
}

export interface ISplitViewMenu extends IDisposable {
    onToggleSplitView(listener: VoidListener): VoidUnsubscribe;
}

export interface ICloseMenu extends IDisposable {
    onClose(listener: VoidListener): VoidUnsubscribe;
}

export interface IWatchMenu extends IDisposable {
    onWatch(listener: VoidListener): VoidUnsubscribe;
}

export interface IClosePlayerMenu extends IDisposable {
    onClosePlayer(listener: VoidListener): VoidUnsubscribe;
}

export interface IPlaybackMenu extends IDisposable {
    onRestart(listener: VoidListener): VoidUnsubscribe;
    onPrevious(listener: VoidListener): VoidUnsubscribe;
    onToggle(listener: VoidListener): VoidUnsubscribe;
    onNext(listener: VoidListener): VoidUnsubscribe;
    onChangeSpeed(listener: ChangeSpeedListener): VoidUnsubscribe;
    onJump(listener: JumpListener): VoidUnsubscribe;

    show(progress: number, isPlaying: boolean): void;
}

export interface IPlayerSplitMenu extends IDisposable {
    onToggleSplitView(listener: VoidListener): VoidUnsubscribe;
}

export type ChangeSpeedEvent = { speed: number };
export type ChangeSpeedListener = Listener<ChangeSpeedEvent>;

export type JumpEvent = { progress: number };
export type JumpListener = Listener<JumpEvent>;

export type Thread = { name: string, color: string, width: number };
export type ChangeThreadEvent = { thread: Thread };
export type ChangeThreadListener = Listener<ChangeThreadEvent>;