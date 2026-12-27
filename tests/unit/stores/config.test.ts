import { expect } from 'chai';
import type { Backend } from '../../../src/code/backend/types.js';
import { ConfigFactory } from '../../../src/code/config/factory.js';
import { StoresFactory } from '../../../src/code/stores/factory.js';
import { HttpError } from '../../../src/code/backend/http/httpError.js';
import { ConfigStore } from '../../../src/code/stores/config/configStore.js';
import type { IConfigClient } from '../../../src/code/backend/config/types.js';

describe('config store', () => {
    const config = new ConfigFactory().create();

    it('holds the configuration it was given', () => {
        const store = new ConfigStore(config);

        expect(store.config).to.equal(config);
    });

    it('is created after one request for the configuration', async () => {
        const calls: string[] = [];
        const client: IConfigClient = { get: async () => { calls.push('get'); return config; } };

        const store = await new StoresFactory().createConfigStore({ config: client } as Backend);

        expect(store.config).to.equal(config);
        expect(calls).to.deep.equal(['get']);
    });

    it('is not created when the configuration cannot be loaded', async () => {
        const client: IConfigClient = { get: () => Promise.reject(new HttpError(503, 'down')) };

        const error = await new StoresFactory().createConfigStore({ config: client } as Backend).catch((caught) => caught);

        expect(error.status).to.equal(503);
    });
});
