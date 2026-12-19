import { IDisposable } from "../types.js";
import { ICrosslyCanvasFacade } from "../canvas/types.js";

export interface IHandler extends IDisposable {
    listen(): void;
}

export interface IMenuCanvasHandler extends IDisposable {
    listen(canvas: ICrosslyCanvasFacade): void;
}

export interface IMenuDialogHandler extends IHandler {
}

export interface IMenuPlayerHandler extends IHandler {
}

export interface IAutoSaveHandler extends IHandler {
}

export interface ICanvasPatternStoreHandler extends IDisposable {
    listen(canvas: ICrosslyCanvasFacade): void;
}
