import type { CrosslyDataModel, PatternSummary } from '@textyly/crossly-private-persistence-contracts';

export interface ICompressor {
    compress(model: CrosslyDataModel): Promise<Blob>;
    decompress(compressed: Blob): Promise<CrosslyDataModel>;
}

export interface IPatternsClient {
    list(): Promise<PatternSummary[]>;
    get(id: string): Promise<CrosslyDataModel>;
    create(model: CrosslyDataModel): Promise<string>;
    replace(id: string, model: CrosslyDataModel): Promise<void>;
    rename(id: string, name: string): Promise<void>;
    remove(id: string): Promise<void>;
}
