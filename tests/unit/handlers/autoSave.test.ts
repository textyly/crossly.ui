import { expect } from 'chai';
import { often } from './consts.js';
import { AutoSaveHandler } from '../../../src/code/handlers/autoSave.js';
import type { ICurrentPatternStore } from '../../../src/code/stores/currentPattern/types.js';

describe('auto save handler', () => {
    const handlers: AutoSaveHandler[] = [];
    const logError = console.error;

    function createHandler(failure?: Error) {
        let saves = 0;
        const store = {
            save: async () => {
                saves += 1;
                if (failure) {
                    throw failure;
                }
            },
        };
        const handler = new AutoSaveHandler(store as unknown as ICurrentPatternStore, often);
        handler.startListening();
        handlers.push(handler);

        return { handler, saves: () => saves };
    }

    const wait = () => new Promise((resolve) => setTimeout(resolve, 40));

    afterEach(() => {
        handlers.splice(0).forEach((handler) => handler.dispose());
        console.error = logError;
    });

    it('saves on the interval of the config', async () => {
        const { saves } = createHandler();

        await wait();

        expect(saves()).to.be.greaterThan(1);
    });

    it('saves no more once it is disposed', async () => {
        const { handler, saves } = createHandler();

        handler.dispose();
        handlers.pop();
        await wait();

        expect(saves()).to.equal(0);
    });

    it('logs a failed save and saves again on the next round', async () => {
        const logged: unknown[] = [];
        console.error = (...values: unknown[]) => logged.push(values);
        const { saves } = createHandler(new Error('offline'));

        await wait();

        expect(saves()).to.be.greaterThan(1);
        expect(logged.length).to.be.greaterThan(1);
    });
});
