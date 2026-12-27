export type Fetcher = typeof fetch;

export interface IHttpClient {
    get<TResponse>(path: string): Promise<TResponse>;
    getBlob(path: string): Promise<Blob>;
    post<TResponse>(path: string, body?: unknown): Promise<TResponse>;
    put<TResponse>(path: string, body?: unknown): Promise<TResponse>;
    patch<TResponse>(path: string, body?: unknown): Promise<TResponse>;
    delete(path: string): Promise<void>;
}

export type HttpConfig = {
    timeoutMs: number;
};
