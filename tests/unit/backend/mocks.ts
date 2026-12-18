import type { Fetcher } from '../../../src/code/backend/http/types.js';
import type { SignInPage } from '../../../src/code/backend/auth/types.js';

export type Request = { path: string; method: string; headers: Headers; body: unknown };

export function createFetcher(answer: () => Response): { fetcher: Fetcher; requests: Request[] } {
    const requests: Request[] = [];

    const fetcher = async (path: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        const headers = new Headers(init?.headers);
        const request = { path: String(path), method: String(init?.method), headers, body: init?.body };
        requests.push(request);

        return answer();
    };

    return { fetcher: fetcher as Fetcher, requests };
}

export function createPage(href: string): { page: SignInPage; assigned: string[]; replaced: string[] } {
    const assigned: string[] = [];
    const replaced: string[] = [];

    const location = { href, assign: (url: string | URL) => assigned.push(String(url)) };
    const history = { replaceState: (_data: unknown, _unused: string, url?: string | URL | null) => replaced.push(String(url)) };

    return { page: { location, history }, assigned, replaced };
}

export function json(body: unknown, status = 200): Response {
    return new Response(JSON.stringify(body), { status });
}

export function empty(status: number): Response {
    return new Response(null, { status });
}

export function createSilentFetcher(): Fetcher {
    const fetcher = (_path: RequestInfo | URL, init?: RequestInit): Promise<Response> => new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(init.signal?.reason));
    });

    return fetcher as Fetcher;
}
