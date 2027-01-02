import { Base } from "../general/base.js";
import { IAutoSaveHandler } from "./types.js";
import { PatternConfig } from "../config/types.js";
import { ICurrentPatternStore } from "../stores/currentPattern/types.js";

export class AutoSaveHandler extends Base implements IAutoSaveHandler {
    private readonly store: ICurrentPatternStore;
    private readonly config: PatternConfig;
    private timer?: ReturnType<typeof setInterval>;

    constructor(store: ICurrentPatternStore, config: PatternConfig) {
        super(AutoSaveHandler.name);

        this.store = store;
        this.config = config;
    }

    public startListening(): void {
        super.ensureAlive();
        this.timer = setInterval(this.handleInterval.bind(this), this.config.saveIntervalMs);
    }

    public override dispose(): void {
        super.ensureAlive();
        clearInterval(this.timer);
        super.dispose();
    }

    private async handleInterval(): Promise<void> {
        try {
            await this.store.save();
        } catch (error) {
            console.error("crossly: the pattern could not be saved", error);
        }
    }
}
