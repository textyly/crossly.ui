import { IDisposable } from "../types.js";

export type Page = { reload(): void };

export interface IHandler extends IDisposable {
    startListening(): void;
}

export interface IMenuCanvasHandler extends IHandler {
}

export interface IMenuDialogHandler extends IHandler {
}

export interface IMenuPlayerHandler extends IHandler {
}

export interface IMenuPatternStoreHandler extends IHandler {
}

export interface IAccountHandler extends IHandler {
}

export interface IAutoSaveHandler extends IHandler {
}

export interface ICanvasPatternStoreHandler extends IHandler {
}
