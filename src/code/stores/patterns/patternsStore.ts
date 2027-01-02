import type { Pattern } from '../../pattern/types.js';
import type { IPatternsStore, PersistedPattern } from './types.js';
import type { IPatternsClient } from '../../backend/patterns/types.js';
import type { IConverter, CrosslyDataModel } from '../../data-model/types.js';
import type { IDataModelValidator, PatternSummary } from '@textyly/crossly-private-persistence-contracts';

export class PatternsStore implements IPatternsStore {
    public constructor(
        private readonly client: IPatternsClient,
        private readonly converter: IConverter,
        private readonly validator: IDataModelValidator,
    ) { }

    public list(): Promise<PatternSummary[]> {
        return this.client.list();
    }

    public async get(id: string): Promise<PersistedPattern> {
        const dataModel = await this.client.get(id);
        this.ensureValid(dataModel);

        const canvasPattern = this.converter.convertToCanvasPattern(dataModel);
        return { id, name: dataModel.name, pattern: canvasPattern };
    }

    public async getMany(ids: string[]): Promise<PersistedPattern[]> {
        const patterns = new Array<PersistedPattern>();

        for (const id of ids) {
            const pattern = await this.get(id);
            patterns.push(pattern);
        }

        return patterns;
    }

    public async create(pattern: Pattern): Promise<PersistedPattern> {
        const model = this.toDataModel(pattern);
        const id = await this.client.create(model);

        return { ...pattern, id };
    }

    public async replace(id: string, pattern: Pattern): Promise<void> {
        const model = this.toDataModel(pattern);
        await this.client.replace(id, model);
    }

    private toDataModel({ name, pattern: canvasPattern }: Pattern): CrosslyDataModel {
        const model = this.converter.convertToDataModel(name, canvasPattern);
        this.ensureValid(model);

        return model;
    }

    private ensureValid(model: CrosslyDataModel): void {
        const problem = this.validator.validate(model);

        if (problem) {
            throw new Error(`${problem.path} ${problem.reason}`);
        }
    }
}
