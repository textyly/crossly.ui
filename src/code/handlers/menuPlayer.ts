import { Base } from "../general/base.js";
import { IMenuPlayerHandler } from "./types.js";
import { ChangeSpeedEvent, IMenus, JumpEvent } from "../menu/menus/types.js";
import { IPlayer } from "../player/types.js";
import { AnimationChangeEvent } from "../animation/types.js";

export class MenuPlayerHandler extends Base implements IMenuPlayerHandler {
    private readonly menus: IMenus;
    private readonly player: IPlayer;

    constructor(menus: IMenus, player: IPlayer) {
        super(MenuPlayerHandler.name);

        this.menus = menus;
        this.player = player;
    }

    public startListening(): void {
        super.ensureAlive();
        this.subscribe();
    }

    private handleWatch(): void {
        super.ensureAlive();

        this.player.open();
    }

    private handleClosePlayer(): void {
        super.ensureAlive();

        this.player.close();
    }

    private handleRestart(): void {
        super.ensureAlive();

        this.player.restart();
    }

    private handlePrevious(): void {
        super.ensureAlive();

        this.player.previous();
    }

    private handleToggle(): void {
        super.ensureAlive();

        this.player.toggle();
    }

    private handleNext(): void {
        super.ensureAlive();

        this.player.next();
    }

    private handleChangeSpeed(event: ChangeSpeedEvent): void {
        super.ensureAlive();

        this.player.setSpeed(event.speed);
    }

    private handleJump(event: JumpEvent): void {
        super.ensureAlive();

        this.player.jumpTo(event.progress);
    }

    private handleToggleSplitView(): void {
        super.ensureAlive();

        this.player.toggleSplitView();
    }

    private handlePlayerChange(event: AnimationChangeEvent): void {
        super.ensureAlive();

        this.menus.playback.show(event.progress, event.isPlaying);
    }

    private subscribe(): void {
        const watchUn = this.menus.watch.onWatch(this.handleWatch.bind(this));
        super.registerUn(watchUn);

        const closeUn = this.menus.closePlayer.onClosePlayer(this.handleClosePlayer.bind(this));
        super.registerUn(closeUn);

        const playback = this.menus.playback;
        const restartUn = playback.onRestart(this.handleRestart.bind(this));
        super.registerUn(restartUn);

        const previousUn = playback.onPrevious(this.handlePrevious.bind(this));
        super.registerUn(previousUn);

        const toggleUn = playback.onToggle(this.handleToggle.bind(this));
        super.registerUn(toggleUn);

        const nextUn = playback.onNext(this.handleNext.bind(this));
        super.registerUn(nextUn);

        const speedUn = playback.onChangeSpeed(this.handleChangeSpeed.bind(this));
        super.registerUn(speedUn);

        const jumpUn = playback.onJump(this.handleJump.bind(this));
        super.registerUn(jumpUn);

        const splitUn = this.menus.playerSplit.onToggleSplitView(this.handleToggleSplitView.bind(this));
        super.registerUn(splitUn);

        const changeUn = this.player.onChange(this.handlePlayerChange.bind(this));
        super.registerUn(changeUn);
    }
}
