import { expect } from 'chai';
import type { ICrosslyCanvasFacade } from '../../../src/code/canvas/types.js';
import type { ICurrentPatternStore } from '../../../src/code/stores/currentPattern/types.js';
import { CanvasPatternStoreHandler } from '../../../src/code/handlers/canvasPatternStore.js';

describe('canvas and pattern store handler', () => {
    function createHandler() {
        const listeners: { fabric?: () => void; stitch?: () => void } = {};
        const canvas = {
            pattern: 'first',
            onChangeFabric: (listener: () => void) => { listeners.fabric = listener; return () => () => {}; },
            onChangeStitchPattern: (listener: () => void) => { listeners.stitch = listener; return () => () => {}; },
        };
        const changes: unknown[] = [];
        const store = { change: (canvasPattern: unknown) => changes.push(canvasPattern) };

        const handler = new CanvasPatternStoreHandler(canvas as unknown as ICrosslyCanvasFacade, store as unknown as ICurrentPatternStore);
        handler.startListening();

        return { canvas, listeners, changes };
    }

    it('tells the store about a change of the fabric and of the stitches', () => {
        const { listeners, changes } = createHandler();

        listeners.fabric?.();
        listeners.stitch?.();

        expect(changes).to.have.length(2);
    });

    it('asks the canvas for its pattern at the time of each change', () => {
        const { canvas, listeners, changes } = createHandler();

        canvas.pattern = 'second';
        listeners.stitch?.();

        expect(changes).to.deep.equal(['second']);
    });
});
