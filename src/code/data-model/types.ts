import type { CrosslyCanvasPattern } from '../canvas/types.js';
import type {
    ThreadDataModel,
    CrosslyDataModel,
    ThreadPathDataModel,
} from '@textyly/crossly-private-persistence-contracts';

export type {
    DotsDataModel,
    FabricThreadsDataModel,
    FabricDataModel,
    ThreadDataModel,
    NeedlePathDataModel,
    ThreadPathDataModel,
    CrosslyDataModel,
} from '@textyly/crossly-private-persistence-contracts';

export type ThreadsDataModel = Array<ThreadDataModel>;
export type PatternDataModel = Array<ThreadPathDataModel>;

export interface IValidator {
    validateDataModel(dataModel: CrosslyDataModel): void;
    validateCrosslyPattern(pattern: CrosslyCanvasPattern): void;
}

export interface IConverter {
    get version(): string;

    convertToDataModel(name: string, pattern: CrosslyCanvasPattern): CrosslyDataModel;
    convertToCrosslyPattern(dataModel: CrosslyDataModel): CrosslyCanvasPattern;
}
