import { HttpError } from './httpError.js';
import type { Fetcher, IHttpClient } from './types.js';
import type { HttpConfig } from '../../config/types.js';
import { bytesType, contentTypeHeader, jsonType } from './consts.js';

export class HttpClient implements IHttpClient {
    public constructor(
        private readonly fetcher: Fetcher,
        private readonly config: HttpConfig,
    ) {}

    public get<TResponse>(path: string): Promise<TResponse> {
        return this.send<TResponse>('GET', path);
    }

    public async getBlob(path: string): Promise<Blob> {
        const response = await this.request('GET', path);
        return response.blob();
    }

    public post<TResponse>(path: string, body?: unknown): Promise<TResponse> {
        return this.send<TResponse>('POST', path, body);
    }

    public put<TResponse>(path: string, body?: unknown): Promise<TResponse> {
        return this.send<TResponse>('PUT', path, body);
    }

    public patch<TResponse>(path: string, body?: unknown): Promise<TResponse> {
        return this.send<TResponse>('PATCH', path, body);
    }

    public delete(path: string): Promise<void> {
        return this.send<void>('DELETE', path);
    }

    private async send<TResponse>(method: string, path: string, body?: unknown): Promise<TResponse> {
        const response = await this.request(method, path, body);
        const text = await response.text();

        return (text.length > 0 ? JSON.parse(text) : undefined) as TResponse;
    }

    private async request(method: string, path: string, body?: unknown): Promise<Response> {
        const headers = new Headers();
        const payload = this.toPayload(body, headers);

        const signal = AbortSignal.timeout(this.config.timeoutMs);

        const init = { method, headers, body: payload, signal };
        const response = await this.fetcher(path, init);

        if (!response.ok) {
            const message = `${method} ${path} failed with status ${response.status}`;
            throw new HttpError(response.status, message);
        }

        return response;
    }

    private toPayload(body: unknown, headers: Headers): BodyInit | undefined {
        if (body === undefined) {
            return undefined;
        }

        if (body instanceof Blob) {
            headers.set(contentTypeHeader, bytesType);
            return body;
        }

        headers.set(contentTypeHeader, jsonType);
        return JSON.stringify(body);
    }
}
