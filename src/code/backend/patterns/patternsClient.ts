import { patternsPath } from './consts.js';
import type { IHttpClient } from '../http/types.js';
import type { ICompressor, IPatternsClient } from './types.js';
import type {
    PatternSummary,
    CrosslyDataModel,
    ListPatternsResponse,
    RenamePatternRequest,
    CreatePatternResponse,
} from '@textyly/crossly-private-persistence-contracts';

export class PatternsClient implements IPatternsClient {
    public constructor(
        private readonly http: IHttpClient,
        private readonly compressor: ICompressor,
    ) {}

    public async list(): Promise<PatternSummary[]> {
        const response = await this.http.get<ListPatternsResponse>(patternsPath);
        return response.patterns;
    }

    public async get(id: string): Promise<CrosslyDataModel> {
        const path = this.toPath(id);
        const compressed = await this.http.getBlob(path);

        return this.compressor.decompress(compressed);
    }

    public async create(model: CrosslyDataModel): Promise<string> {
        const compressed = await this.compressor.compress(model);
        const response = await this.http.post<CreatePatternResponse>(patternsPath, compressed);

        return response.id;
    }

    public async replace(id: string, model: CrosslyDataModel): Promise<void> {
        const path = this.toPath(id);
        const compressed = await this.compressor.compress(model);

        await this.http.put<void>(path, compressed);
    }

    public rename(id: string, name: string): Promise<void> {
        const path = this.toPath(id);
        const request: RenamePatternRequest = { name };

        return this.http.patch<void>(path, request);
    }

    public remove(id: string): Promise<void> {
        const path = this.toPath(id);
        return this.http.delete(path);
    }

    private toPath(id: string): string {
        const encoded = encodeURIComponent(id);
        return `${patternsPath}/${encoded}`;
    }
}
