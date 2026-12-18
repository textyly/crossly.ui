import type { Backend } from './types.js';
import { AuthClient } from './auth/authClient.js';
import { HttpClient } from './http/httpClient.js';
import type { HttpConfig } from '../config/types.js';
import { PatternsClient } from './patterns/patternsClient.js';
import { GzipCompressor } from './patterns/gzipCompressor.js';
import { PreferencesClient } from './preferences/preferencesClient.js';

export class BackendFactory {
    public create(window: Window, config: HttpConfig): Backend {
        const fetcher = window.fetch.bind(window);
        const http = new HttpClient(fetcher, config);
        const compressor = new GzipCompressor();

        const auth = new AuthClient(http, window);
        const preferences = new PreferencesClient(http);
        const patterns = new PatternsClient(http, compressor);

        return { auth, preferences, patterns };
    }
}
