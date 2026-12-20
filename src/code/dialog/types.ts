import { Thread } from "../menu/menus/types.js";
import { IDisposable, Listener, VoidListener, VoidUnsubscribe } from "../types.js";

export interface IDialogs extends IDisposable {
    patterns: IPatternsContent;
    account: IAccountContent;
    share: IShareContent;
    threadPicker: IThreadPickerContent;
}

export interface IDialogContent extends IDisposable {
    show(): void;
    hide(): void;
}

export interface IPatternsContent extends IDialogContent, IDisposable {
}

export interface IAccountContent extends IDialogContent, IDisposable {
}

export interface IShareContent extends IDialogContent, IDisposable {
}

export interface IThreadPickerContent extends IDialogContent, IDisposable {
    onPickThread(listener: PickThreadListener): VoidUnsubscribe;
}

export type PickThreadEvent = { thread: Thread };
export type PickThreadListener = Listener<PickThreadEvent>;