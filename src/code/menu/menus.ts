import { Base } from "../general/base.js";
import { UndoMenu } from "./menus/undo.js";
import { ZoomMenu } from "./menus/zoom.js";
import html from "../utilities.ts/html.js";
import { CloseMenu } from "./menus/close.js";
import { WatchMenu } from "./menus/watch.js";
import { ShareMenu } from "./menus/share.js";
import { AccountMenu } from "./menus/account.js";
import { SplitViewMenu } from "./menus/split.js";
import { PatternsMenu } from "./menus/patterns.js";
import { PlaybackMenu } from "./menus/playback.js";
import { ThreadPaletteMenu } from "./menus/palette.js";
import { PatternNameMenu } from "./menus/patternName.js";
import { PlayerSplitMenu } from "./menus/playerSplit.js";
import { ClosePlayerMenu } from "./menus/closePlayer.js";
import {
    IMenus,
    IUndoMenu,
    IZoomMenu,
    IPatternsMenu,
    IAccountMenu,
    IShareMenu,
    IPatternNameMenu,
    ICloseMenu,
    ISplitViewMenu,
    IThreadPaletteMenu,
    IWatchMenu,
    IClosePlayerMenu,
    IPlaybackMenu,
    IPlayerSplitMenu,
} from "./menus/types.js";

export class Menus extends Base implements IMenus {
    private readonly topLeftMenuClassName = "top-floating-menu.left";
    private readonly leftCenterMenuClassName = "left-floating-menu.center";
    private readonly topRightMenuClassName = "top-floating-menu.right";
    private readonly bottomLeftMenuClassName = "bottom-floating-menu.left";
    private readonly bottomRightMenuClassName = "bottom-floating-menu.right";
    private readonly bottomCenterMenuClassName = "bottom-floating-menu.center";
    private readonly backSideClassName = "side-container.back";

    private readonly patternsMenu: IPatternsMenu;
    private readonly accountMenu: IAccountMenu;
    private readonly shareMenu: IShareMenu;
    private readonly patternNameMenu: IPatternNameMenu;
    private readonly undoMenu: IUndoMenu;
    private readonly zoomMenu: IZoomMenu;
    private readonly threadPaletteMenu: IThreadPaletteMenu;
    private readonly splitViewMenu: ISplitViewMenu;
    private readonly closeMenu: ICloseMenu;
    private readonly watchMenu: IWatchMenu;
    private readonly closePlayerMenu: IClosePlayerMenu;
    private readonly playbackMenu: IPlaybackMenu;
    private readonly playerSplitMenu: IPlayerSplitMenu;

    constructor(document: Document) {
        super(Menus.name);

        const topLeftMenu = html.getByClass(document, this.topLeftMenuClassName);
        this.patternsMenu = new PatternsMenu(topLeftMenu);
        this.accountMenu = new AccountMenu(topLeftMenu);
        this.patternNameMenu = new PatternNameMenu(topLeftMenu);

        const leftCenterMenu = html.getByClass(document, this.leftCenterMenuClassName);
        this.threadPaletteMenu = new ThreadPaletteMenu(leftCenterMenu);

        const topRightMenu = html.getByClass(document, this.topRightMenuClassName);
        this.shareMenu = new ShareMenu(topRightMenu);

        const bottomRightMenu = html.getByClass(document, this.bottomRightMenuClassName);
        this.undoMenu = new UndoMenu(bottomRightMenu);
        this.splitViewMenu = new SplitViewMenu(bottomRightMenu);

        const bottomLeftMenu = html.getByClass(document, this.bottomLeftMenuClassName);
        this.zoomMenu = new ZoomMenu(bottomLeftMenu);

        const bottomCenterMenu = html.getByClass(document, this.bottomCenterMenuClassName);
        this.watchMenu = new WatchMenu(bottomCenterMenu);

        const backSide = html.getByClass(document, this.backSideClassName);
        const backSideTopRightMenu = html.getByClass(backSide, this.topRightMenuClassName);
        this.closeMenu = new CloseMenu(backSideTopRightMenu);

        const player = html.getById(document, "player");
        this.closePlayerMenu = new ClosePlayerMenu(player, document);
        this.playbackMenu = new PlaybackMenu(player);
        this.playerSplitMenu = new PlayerSplitMenu(player);
    }

    public get patterns(): IPatternsMenu {
        return this.patternsMenu;
    }

    public get account(): IAccountMenu {
        return this.accountMenu;
    }

    public get patternName(): IPatternNameMenu {
        return this.patternNameMenu;
    }

    public get share(): IShareMenu {
        return this.shareMenu;
    }

    public get undo(): IUndoMenu {
        return this.undoMenu;
    }

    public get zoom(): IZoomMenu {
        return this.zoomMenu;
    }

    public get threadPalette(): IThreadPaletteMenu {
        return this.threadPaletteMenu;
    }

    public get splitView(): ISplitViewMenu {
        return this.splitViewMenu;
    }

    public get close(): ICloseMenu {
        return this.closeMenu;
    }

    public get watch(): IWatchMenu {
        return this.watchMenu;
    }

    public get closePlayer(): IClosePlayerMenu {
        return this.closePlayerMenu;
    }

    public get playback(): IPlaybackMenu {
        return this.playbackMenu;
    }

    public get playerSplit(): IPlayerSplitMenu {
        return this.playerSplitMenu;
    }

    public override dispose(): void {
        super.ensureAlive();

        this.patterns.dispose();
        this.account.dispose();
        this.share.dispose();
        this.patternName.dispose();
        this.undo.dispose();
        this.zoom.dispose();
        this.threadPalette.dispose();
        this.splitView.dispose();
        this.close.dispose();
        this.watch.dispose();
        this.closePlayer.dispose();
        this.playback.dispose();
        this.playerSplit.dispose();

        super.dispose();
    }
}