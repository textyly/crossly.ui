import type { Backend } from './types.js';
import type { Fetcher } from './http/types.js';
import type { SignInPage } from './auth/types.js';
import { AuthClient } from './auth/authClient.js';
import { HttpClient } from './http/httpClient.js';
import { requestTimeoutMs } from './http/consts.js';
import { ConfigClient } from './config/configClient.js';
import { PatternsClient } from './patterns/patternsClient.js';
import { GzipCompressor } from './patterns/gzipCompressor.js';
import { PreferencesClient } from './preferences/preferencesClient.js';

export class BackendFactory {
    public create(fetcher: Fetcher, page: SignInPage): Backend {
        const httpConfig = { timeoutMs: requestTimeoutMs };
        const http = new HttpClient(fetcher, httpConfig);
        const compressor = new GzipCompressor();

        const config = new ConfigClient(http);
        const auth = new AuthClient(http, page);
        const preferences = new PreferencesClient(http);
        const patterns = new PatternsClient(http, compressor);

        return { config, auth, preferences, patterns };
    }
}
