import { ChangeSpeedEvent, ChangeSpeedListener, IPlaybackMenu, JumpEvent, JumpListener } from "./types.js";
import { Base } from "../../general/base.js";
import html from "../../utilities.ts/html.js";
import { Messaging6 } from "../../messaging/impl.js";
import { IMessaging6 } from "../../messaging/types.js";
import { VoidEvent, VoidListener, VoidUnsubscribe } from "../../types.js";

export class PlaybackMenu extends Base implements IPlaybackMenu {
    private readonly messaging: IMessaging6<VoidEvent, VoidEvent, VoidEvent, VoidEvent, ChangeSpeedEvent, JumpEvent>;

    private readonly restartButton: Element;
    private readonly previousButton: Element;
    private readonly toggleButton: Element;
    private readonly nextButton: Element;
    private readonly toggleIcon: HTMLImageElement;
    private readonly progress: HTMLInputElement;
    private readonly speed: HTMLSelectElement;

    private readonly restartListener: () => void;
    private readonly previousListener: () => void;
    private readonly toggleListener: () => void;
    private readonly nextListener: () => void;
    private readonly speedListener: () => void;
    private readonly jumpListener: () => void;

    constructor(container: Element) {
        super(PlaybackMenu.name);

        this.messaging = new Messaging6();

        this.restartButton = html.getById(container, "player-restart");
        this.previousButton = html.getById(container, "player-previous");
        this.toggleButton = html.getById(container, "player-toggle");
        this.nextButton = html.getById(container, "player-next");
        this.toggleIcon = html.getByClass<HTMLImageElement>(this.toggleButton, "toggle-icon");
        this.progress = html.getById<HTMLInputElement>(container, "player-progress");
        this.speed = html.getById<HTMLSelectElement>(container, "player-speed");

        this.restartListener = this.handleRestart.bind(this);
        this.previousListener = this.handlePrevious.bind(this);
        this.toggleListener = this.handleToggle.bind(this);
        this.nextListener = this.handleNext.bind(this);
        this.speedListener = this.handleChangeSpeed.bind(this);
        this.jumpListener = this.handleJump.bind(this);

        this.subscribe();
    }

    public onRestart(listener: VoidListener): VoidUnsubscribe {
        return this.messaging.listenOnChannel1(listener);
    }

    public onPrevious(listener: VoidListener): VoidUnsubscribe {
        return this.messaging.listenOnChannel2(listener);
    }

    public onToggle(listener: VoidListener): VoidUnsubscribe {
        return this.messaging.listenOnChannel3(listener);
    }

    public onNext(listener: VoidListener): VoidUnsubscribe {
        return this.messaging.listenOnChannel4(listener);
    }

    public onChangeSpeed(listener: ChangeSpeedListener): VoidUnsubscribe {
        return this.messaging.listenOnChannel5(listener);
    }

    public onJump(listener: JumpListener): VoidUnsubscribe {
        return this.messaging.listenOnChannel6(listener);
    }

    public show(progress: number, isPlaying: boolean): void {
        super.ensureAlive();

        this.progress.value = String(progress);
        this.toggleIcon.src = isPlaying ? "./icons/pause.svg" : "./icons/play.svg";
    }

    public override dispose(): void {
        super.ensureAlive();
        this.unsubscribe();
        this.messaging.dispose();
        super.dispose();
    }

    private handleRestart(): void {
        this.messaging.sendToChannel1({});
    }

    private handlePrevious(): void {
        this.messaging.sendToChannel2({});
    }

    private handleToggle(): void {
        this.messaging.sendToChannel3({});
    }

    private handleNext(): void {
        this.messaging.sendToChannel4({});
    }

    private handleChangeSpeed(): void {
        const event = { speed: Number(this.speed.value) };
        this.messaging.sendToChannel5(event);
    }

    private handleJump(): void {
        const event = { progress: Number(this.progress.value) };
        this.messaging.sendToChannel6(event);
    }

    private subscribe(): void {
        this.restartButton.addEventListener("click", this.restartListener);
        this.previousButton.addEventListener("click", this.previousListener);
        this.toggleButton.addEventListener("click", this.toggleListener);
        this.nextButton.addEventListener("click", this.nextListener);
        this.speed.addEventListener("change", this.speedListener);
        this.progress.addEventListener("input", this.jumpListener);
    }

    private unsubscribe(): void {
        this.restartButton.removeEventListener("click", this.restartListener);
        this.previousButton.removeEventListener("click", this.previousListener);
        this.toggleButton.removeEventListener("click", this.toggleListener);
        this.nextButton.removeEventListener("click", this.nextListener);
        this.speed.removeEventListener("change", this.speedListener);
        this.progress.removeEventListener("input", this.jumpListener);
    }
}
