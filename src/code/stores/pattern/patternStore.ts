import { untitledName } from './consts.js';
import { Base } from '../../general/base.js';
import type { IPatternStore } from './types.js';
import type { ISessionStore } from '../session/types.js';
import type { PatternConfig } from '../../config/types.js';
import type { CrosslyCanvasPattern } from '../../canvas/types.js';
import type { IPatternsClient } from '../../backend/patterns/types.js';
import type { IConverter, CrosslyDataModel } from '../../data-model/types.js';
import type { IDataModelValidator } from '@textyly/crossly-private-persistence-contracts';

export class PatternStore extends Base implements IPatternStore {
    private readonly timer: ReturnType<typeof setInterval>;

    private pattern?: CrosslyCanvasPattern;
    private changed: boolean;
    private id?: string;
    private saving?: Promise<void>;

    public constructor(
        private readonly client: IPatternsClient,
        private readonly session: ISessionStore,
        private readonly converter: IConverter,
        private readonly validator: IDataModelValidator,
        config: PatternConfig,
    ) {
        super(PatternStore.name);

        this.changed = false;
        this.timer = setInterval(this.saveOnSchedule.bind(this), config.saveIntervalMs);
    }

    public change(pattern: CrosslyCanvasPattern): void {
        super.ensureAlive();

        this.pattern = pattern;
        this.changed = true;
    }

    public save(): Promise<void> {
        super.ensureAlive();

        if (!this.saving) {
            this.saving = this.saveCore().finally(() => (this.saving = undefined));
        }

        return this.saving;
    }

    public override dispose(): void {
        super.ensureAlive();
        clearInterval(this.timer);
        super.dispose();
    }

    private async saveCore(): Promise<void> {
        if (!this.pattern || !this.changed) {
            return;
        }

        const model = this.converter.convertToDataModel(untitledName, this.pattern);
        this.changed = false;

        const nothingToKeep = !this.id && model.pattern.length === 0;
        if (nothingToKeep) {
            return;
        }

        try {
            await this.send(model);
        } catch (error) {
            this.changed = true;
            throw error;
        }
    }

    private async send(model: CrosslyDataModel): Promise<void> {
        this.ensureValid(model);
        await this.session.ensure();

        if (this.id) {
            await this.client.replace(this.id, model);
        } else {
            this.id = await this.client.create(model);
        }
    }

    private ensureValid(model: CrosslyDataModel): void {
        const problem = this.validator.validate(model);

        if (problem) {
            throw new Error(`${problem.path} ${problem.reason}`);
        }
    }

    private async saveOnSchedule(): Promise<void> {
        try {
            await this.save();
        } catch (error) {
            console.error("crossly: the pattern could not be saved", error);
        }
    }
}
