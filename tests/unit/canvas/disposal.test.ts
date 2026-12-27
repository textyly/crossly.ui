import { expect } from 'chai';
import { ConfigFactory } from '../../../src/code/config/factory.js';
import { InputCanvasBase } from '../../../src/code/canvas/input/base.js';
import { CrosslyCanvasFacade } from '../../../src/code/canvas/crossly/facade.js';
import { StitchDrawingCanvas } from '../../../src/code/canvas/drawing/stitch/stitch.js';
import { CrosslyCanvasDrawingFactory } from '../../../src/code/canvas/crossly/drawingFactory.js';
import { DrawingMode } from '../../../src/code/canvas/types.js';

describe('a canvas and its end', () => {
    const config = new ConfigFactory().create().canvas;

    class FakeInput extends InputCanvasBase {
        public constructor() {
            super(FakeInput.name);
        }
    }

    function createPart(calls: string[], listeners = new Map<string, () => unknown>()) {
        const part = new Proxy({}, {
            get: (_target, name: string) => (listener?: () => unknown) => {
                calls.push(name);

                if (name.startsWith('on') && listener) {
                    listeners.set(name, listener);
                }

                return () => { };
            },
        });

        return part as never;
    }

    function createCanvas() {
        const calls: string[] = [];
        const backCalls: string[] = [];
        const back = { show: () => backCalls.push('show'), hide: () => backCalls.push('hide') };
        const factory = new CrosslyCanvasDrawingFactory(config.fabric);
        const empty = factory.createEmpty();
        const part = () => createPart(calls);
        const canvas = new CrosslyCanvasFacade(config, new FakeInput(), back, part(), part(), part(), part(), part(), part(), empty);

        return { canvas, empty, backCalls };
    }

    it('starts with the pattern it was created with', () => {
        const { canvas, empty } = createCanvas();

        expect(canvas.pattern.fabric).to.deep.equal(empty.fabric);
        expect(canvas.pattern.stitch.map((path) => path.length)).to.deep.equal([0]);
    });

    it('closes the back view it opened', () => {
        const { canvas, backCalls } = createCanvas();
        canvas.toggleSplitView();

        canvas.dispose();

        expect(backCalls).to.deep.equal(['show', 'hide']);
    });

    it('does not finish a redraw that was waiting when it was disposed', async () => {
        const calls: string[] = [];
        const listeners = new Map<string, () => unknown>();
        let deliver: (bitmap: object) => void = () => { };
        const raster = {
            createBitMap: () => new Promise((resolve) => (deliver = resolve)),
            drawBitMap: () => calls.push('draw bitmap'),
            clear: () => calls.push('clear'),
        };
        const drawing = new StitchDrawingCanvas(createPart([], listeners), raster as never, DrawingMode.Draw);
        const redraw = listeners.get('onMoveStart')?.();

        drawing.dispose();
        calls.length = 0;
        deliver({});
        await redraw;

        expect(calls).to.have.length(0);
    });
});
