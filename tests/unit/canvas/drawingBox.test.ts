import { expect } from 'chai';
import { createPath } from './mocks.js';
import { DrawingBox } from '../../../src/code/canvas/utilities/drawingBox.js';

const thread = { name: 'DMC 321', color: '#111e6a', width: 10 };

describe('drawing box', () => {
    it('is empty for a drawing with no points', () => {
        const box = new DrawingBox([createPath(thread, [])]);

        expect(box.isEmpty).to.equal(true);
    });

    it('holds the points of every path and knows their middle', () => {
        const paths = [createPath(thread, [[4, 10], [8, 2]]), createPath(thread, [[20, 6]])];

        const box = new DrawingBox(paths);

        expect(box.leftTop).to.deep.equal({ dotX: 4, dotY: 2 });
        expect(box.rightBottom).to.deep.equal({ dotX: 20, dotY: 10 });
        expect(box.middle).to.deep.equal({ dotX: 12, dotY: 6 });
    });
});
