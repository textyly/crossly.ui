import { gzipFormat } from './consts.js';
import type { ICompressor } from './types.js';
import type { CrosslyDataModel } from '@textyly/crossly-private-persistence-contracts';

export class GzipCompressor implements ICompressor {
    public async compress(model: CrosslyDataModel): Promise<Blob> {
        const json = JSON.stringify(model);
        const parts = [json];
        const text = new Blob(parts);

        const compression = new CompressionStream(gzipFormat);
        const stream = text.stream().pipeThrough(compression);
        const response = new Response(stream);

        return response.blob();
    }

    public async decompress(compressed: Blob): Promise<CrosslyDataModel> {
        const decompression = new DecompressionStream(gzipFormat);
        const stream = compressed.stream().pipeThrough(decompression);
        const response = new Response(stream);
        const json = await response.text();

        return JSON.parse(json) as CrosslyDataModel;
    }
}
