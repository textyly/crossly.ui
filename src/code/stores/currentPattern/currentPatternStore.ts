import assert from '../../asserts/assert.js';
import { Base } from '../../general/base.js';
import type { ICurrentPatternStore } from './types.js';
import { minPathPoints } from '../../data-model/consts.js';
import type { CrosslyCanvasPattern } from '../../canvas/types.js';
import type { IPatternsStore, OpenedPattern } from '../patterns/types.js';

export class CurrentPatternStore extends Base implements ICurrentPatternStore {
    private patternId?: string;
    private patternName: string;
    private pattern: CrosslyCanvasPattern;

    private patternChanged: boolean;
    private saving?: Promise<void>;

    public constructor(
        private readonly repository: IPatternsStore,
        opened: OpenedPattern,
    ) {
        super(CurrentPatternStore.name);
        this.assertName(opened.name);

        this.patternId = opened.id;
        this.patternName = opened.name;
        this.pattern = opened.pattern;

        this.patternChanged = false;
    }

    public get name(): string {
        super.ensureAlive();
        return this.patternName;
    }

    public rename(name: string): void {
        super.ensureAlive();
        this.assertName(name);

        this.patternName = name;
        this.patternChanged = true;
    }

    public change(pattern: CrosslyCanvasPattern): void {
        super.ensureAlive();

        this.pattern = pattern;
        this.patternChanged = true;
    }

    public save(): Promise<void> {
        super.ensureAlive();

        if (this.saving) {
            return Promise.resolve();
        }

        this.saving = this.saveCore().finally(() => (this.saving = undefined));
        return this.saving;
    }

    public async flush(): Promise<void> {
        super.ensureAlive();

        await this.saving?.catch(() => undefined);
        await this.save();
    }

    private async saveCore(): Promise<void> {
        if (!this.patternChanged || !this.isWorthSaving(this.pattern)) {
            return;
        }

        this.patternChanged = false;

        try {
            await this.persist(this.pattern);
        } catch (error) {
            this.patternChanged = true;
            throw error;
        }
    }

    private async persist(canvasPattern: CrosslyCanvasPattern): Promise<void> {
        const pattern = { name: this.patternName, pattern: canvasPattern };

        if (this.patternId) {
            await this.repository.replace(this.patternId, pattern);
        } else {
            const created = await this.repository.create(pattern);
            this.patternId = created.id;
        }
    }

    private assertName(name: string): void {
        assert.defined(name, "name");
        assert.greaterThanZero(name.trim().length, "name.length");
    }

    private isWorthSaving(canvasPattern: CrosslyCanvasPattern): boolean {
        const isPersisted = this.patternId !== undefined;
        return isPersisted || this.hasSegment(canvasPattern);
    }

    private hasSegment(canvasPattern: CrosslyCanvasPattern): boolean {
        return canvasPattern.stitch.some((path) => path.length >= minPathPoints);
    }
}
