import { Menus } from "./menu/menus.js";
import { Dialogs } from "./dialog/dialog.js";
import { ConfigFactory } from "./config/factory.js";
import { StoresFactory } from "./stores/factory.js";
import { BackendFactory } from "./backend/factory.js";
import { AutoSaveHandler } from "./handlers/autoSave.js";
import { MenuCanvasHandler } from "./handlers/menuCanvas.js";
import { MenuDialogHandler } from "./handlers/menuDialog.js";
import { CrosslyCanvasAnimationFactory } from "./animation/factory.js";
import { CrosslyCanvasFacadeFactory } from "./canvas/crossly/factory.js";
import { CanvasPatternStoreHandler } from "./handlers/canvasPatternStore.js";

const w = window as any;

const configFactory = new ConfigFactory();
const config = configFactory.create();

const canvasFactory = new CrosslyCanvasFacadeFactory();
const canvas = canvasFactory.create(document, config.canvas);
canvas.draw();

const menus = new Menus(document);
const menuCanvasHandler = new MenuCanvasHandler(menus, canvas);

const dialogs = new Dialogs(document);
const menuDialogHandler = new MenuDialogHandler(menus, dialogs);

const animationFactory = new CrosslyCanvasAnimationFactory();

w.crosslyCanvas = canvas;
w.crosslyCanvasFactory = canvasFactory;
w.menuCanvasHandler = menuCanvasHandler;
w.menuDialogHandler = menuDialogHandler;
w.crosslyAnimationFactory = animationFactory;

const backendFactory = new BackendFactory();
const backend = backendFactory.create(window, config.http);

const storesFactory = new StoresFactory();
const stores = storesFactory.create(backend, config.pattern);

const canvasPatternStoreHandler = new CanvasPatternStoreHandler(canvas, stores.pattern);
w.canvasPatternStoreHandler = canvasPatternStoreHandler;

const autoSaveHandler = new AutoSaveHandler(stores.pattern, config.pattern);
w.autoSaveHandler = autoSaveHandler;

stores.session.restore().catch((error) => console.error("crossly: the session could not be restored", error));
