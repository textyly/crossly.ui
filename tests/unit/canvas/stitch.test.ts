import { expect } from 'chai';
import { CanvasSide } from '../../../src/code/canvas/types.js';
import { click, createPath, createStitch, indexesOf, last, positionOf } from './mocks.js';
import { Converter } from '../../../src/code/data-model/converter.js';
import { fabric } from '../data-model/consts.js';

const blue = { name: 'DMC 321', color: '#111e6a', width: 10 };
const red = { name: 'DMC 666', color: '#e31d42', width: 10 };

describe('stitch canvas', () => {
    describe('drawing', () => {
        it('a first click only starts a path and draws nothing', () => {
            const { canvas, segments } = createStitch();

            click(canvas, [[2, 2]]);

            expect(segments).to.have.length(0);
            expect(last(canvas.pattern).length).to.equal(1);
        });

        it('draws the first segment on the front, the next on the back, and so on', () => {
            const { canvas, segments } = createStitch();

            click(canvas, [[0, 0], [2, 2], [2, 0], [0, 2]]);

            expect(segments.map((segment) => segment.side)).to.deep.equal([CanvasSide.Front, CanvasSide.Back, CanvasSide.Front]);
        });

        it('ignores a second click on the same dot', () => {
            const { canvas, segments } = createStitch();

            click(canvas, [[2, 2], [2, 2]]);

            expect(segments).to.have.length(0);
            expect(last(canvas.pattern).length).to.equal(1);
        });

        it('tells about every change of the pattern', () => {
            const { canvas } = createStitch();
            const changes: number[] = [];
            canvas.onChange((event) => changes.push(last(event.pattern).length));

            click(canvas, [[0, 0], [2, 2]]);

            expect(changes).to.deep.equal([1, 2]);
        });
    });

    describe('undo and redo', () => {
        it('undo takes the last point away and redo brings it back', () => {
            const { canvas } = createStitch();
            click(canvas, [[0, 0], [2, 2], [2, 0]]);

            canvas.undo();
            const afterUndo = indexesOf(last(canvas.pattern));
            canvas.redo();
            const afterRedo = indexesOf(last(canvas.pattern));

            expect(afterUndo).to.deep.equal([[0, 0], [2, 2]]);
            expect(afterRedo).to.deep.equal([[0, 0], [2, 2], [2, 0]]);
        });

        it('the side after an undo follows the number of points that are left', () => {
            const { canvas, segments } = createStitch();
            click(canvas, [[0, 0], [2, 2], [2, 0]]);
            canvas.undo();
            segments.length = 0;

            click(canvas, [[2, 0]]);

            expect(segments.map((segment) => segment.side)).to.deep.equal([CanvasSide.Back]);
        });
    });

    describe('changing the thread', () => {
        it('starts a new path when the current one has stitches', () => {
            const { canvas } = createStitch();
            click(canvas, [[0, 0], [2, 2]]);

            canvas.useThread(red.name, red.color, red.width);

            expect(canvas.pattern).to.have.length(2);
            expect(last(canvas.pattern).color).to.equal(red.color);
        });

        it('does not leave an empty path behind when the colour changes again before drawing', () => {
            const { canvas } = createStitch();

            canvas.useThread(red.name, red.color, red.width);
            canvas.useThread(blue.name, blue.color, blue.width);
            canvas.useThread(red.name, red.color, red.width);

            expect(canvas.pattern).to.have.length(1);
            expect(canvas.pattern[0].color).to.equal(red.color);
        });

        it('does not leave an empty path after a path that was drawn', () => {
            const { canvas } = createStitch();
            click(canvas, [[0, 0], [2, 2]]);

            canvas.useThread(red.name, red.color, red.width);
            canvas.useThread(blue.name, blue.color, blue.width);

            expect(canvas.pattern.map((path) => path.length)).to.deep.equal([2, 0]);
            expect(last(canvas.pattern).color).to.equal(blue.color);
        });

        it('starts a path at the back again', () => {
            const { canvas, segments } = createStitch();
            click(canvas, [[0, 0], [2, 2]]);
            canvas.useThread(red.name, red.color, red.width);

            click(canvas, [[4, 4], [6, 6]]);

            expect(last(segments).side).to.equal(CanvasSide.Front);
        });
    });

    describe('loading a pattern', () => {
        it('continues the last path: the next click draws a segment from its last point', () => {
            const { canvas, segments } = createStitch();
            canvas.load(20, 20, [createPath(blue, [[0, 0], [2, 2], [2, 0]])]);

            click(canvas, [[0, 2]]);

            expect(segments).to.have.length(1);
            expect(segments[0].from).to.deep.equal(positionOf(canvas, [2, 0]));
            expect(segments[0].to).to.deep.equal(positionOf(canvas, [0, 2]));
        });

        it('draws that segment on the side the number of points calls for: front after an odd number', () => {
            const { canvas, segments } = createStitch();
            canvas.load(20, 20, [createPath(blue, [[0, 0], [2, 2], [2, 0]])]);

            click(canvas, [[0, 2]]);

            expect(segments[0].side).to.equal(CanvasSide.Front);
        });

        it('draws it on the back after an even number of points', () => {
            const { canvas, segments } = createStitch();
            canvas.load(20, 20, [createPath(blue, [[0, 0], [2, 2], [2, 0], [0, 2]])]);

            click(canvas, [[4, 4]]);

            expect(segments[0].side).to.equal(CanvasSide.Back);
        });

        it('keeps the points of the loaded paths and adds the new one to the last', () => {
            const { canvas } = createStitch();
            canvas.load(20, 20, [createPath(blue, [[0, 0], [2, 2]]), createPath(red, [[4, 4], [6, 6], [6, 4]])]);

            click(canvas, [[4, 6]]);

            expect(canvas.pattern.map((path) => path.length)).to.deep.equal([2, 4]);
        });

        it('starts a new path at the back when the thread is changed after loading', () => {
            const { canvas, segments } = createStitch();
            canvas.load(20, 20, [createPath(blue, [[0, 0], [2, 2], [2, 0]])]);

            canvas.useThread(red.name, red.color, red.width);
            click(canvas, [[8, 8], [10, 10]]);

            expect(canvas.pattern).to.have.length(2);
            expect(segments).to.have.length(1);
            expect(segments[0].side).to.equal(CanvasSide.Front);
        });

        it('can be drawn on after loading a pattern that has no paths', () => {
            const { canvas, segments } = createStitch();

            canvas.load(20, 20, []);
            click(canvas, [[0, 0], [2, 2]]);

            expect(segments).to.have.length(1);
            expect(canvas.pattern).to.have.length(1);
        });

        it('drops an empty path that was in the loaded pattern', () => {
            const { canvas } = createStitch();

            canvas.load(20, 20, [createPath(blue, []), createPath(red, [[0, 0], [2, 2]])]);

            expect(canvas.pattern).to.have.length(1);
            expect(canvas.pattern[0].color).to.equal(red.color);
        });

        it('undo after loading and clicking takes the new point away again', () => {
            const { canvas } = createStitch();
            canvas.load(20, 20, [createPath(blue, [[0, 0], [2, 2], [2, 0]])]);
            click(canvas, [[0, 2]]);

            canvas.undo();

            expect(indexesOf(last(canvas.pattern))).to.deep.equal([[0, 0], [2, 2], [2, 0]]);
        });
    });

    describe('saving and loading again', () => {
        it('a pattern that was drawn, converted and loaded continues where it stopped', () => {
            const converter = new Converter();
            const drawn = createStitch();
            click(drawn.canvas, [[0, 0], [2, 2], [2, 0]]);
            drawn.canvas.useThread(red.name, red.color, red.width);
            click(drawn.canvas, [[4, 4], [6, 6], [6, 4]]);

            const model = converter.convertToDataModel('a', { fabric: structuredClone(fabric), stitch: drawn.canvas.pattern });
            const loaded = createStitch();
            loaded.canvas.load(20, 20, converter.convertToCanvasPattern(model).stitch);
            click(loaded.canvas, [[4, 6]]);
            click(drawn.canvas, [[4, 6]]);

            expect(loaded.canvas.pattern.map(indexesOf)).to.deep.equal(drawn.canvas.pattern.map(indexesOf));
            expect(last(loaded.segments).side).to.equal(last(drawn.segments).side);
            expect(last(loaded.segments).color).to.equal(red.color);
        });
    });

    it('raises one change when a pattern is loaded, however many paths it has', () => {
        const { canvas } = createStitch();
        let changes = 0;
        canvas.onChange(() => changes++);

        canvas.load(1100, 1100, [createPath(blue, [[1, 1], [2, 2]]), createPath(red, [[3, 3], [4, 4]])]);

        expect(changes).to.equal(1);
    });
});
