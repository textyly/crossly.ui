import { expect } from 'chai';
import { createFabric } from './mocks.js';
import type { FabricPattern } from '../../../src/code/canvas/types.js';

describe('fabric canvas', () => {
    it('tells its listeners once about a loaded fabric', () => {
        const canvas = createFabric();
        const changes: FabricPattern[] = [];
        canvas.onChange((event) => changes.push(event.pattern));

        const loaded = { ...canvas.pattern, color: '#000000', columns: 50, rows: 60 };
        canvas.load(loaded);

        expect(changes).to.deep.equal([loaded]);
    });
});
