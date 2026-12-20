import { expect } from 'chai';
import { ConfigFactory } from '../../../src/code/config/factory.js';
import { InputCanvas } from '../../../src/code/canvas/input/input.js';
import { ViewInputCanvas } from '../../../src/code/canvas/input/view.js';
import { StitchCanvasFacade } from '../../../src/code/canvas/virtual/stitch/facade.js';

describe('painting the grid again', () => {
    const config = new ConfigFactory().create();
    const realResizeObserver = globalThis.ResizeObserver;

    before(() => {
        globalThis.ResizeObserver = class {
            observe() { }
            unobserve() { }
            disconnect() { }
        };
    });

    after(() => {
        globalThis.ResizeObserver = realResizeObserver;
    });

    function createInput(Input: typeof InputCanvas = InputCanvas) {
        const page = Object.assign(new EventTarget(), { visibilityState: 'visible' });
        const size = { clientLeft: 0, clientTop: 0, clientWidth: 800, clientHeight: 600 };
        const element = Object.assign(new EventTarget(), size, { ownerDocument: page }) as unknown as HTMLElement;
        const input = new Input(config.canvas.input, element);

        let repaints = 0;
        input.onRepaint(() => repaints++);

        const turn = (visibilityState: string) => {
            page.visibilityState = visibilityState;
            page.dispatchEvent(new Event('visibilitychange'));
        };
        const restore = () => page.dispatchEvent(new Event('contextrestored'));

        return { input, turn, restore, repaints: () => repaints };
    }

    it('is asked for when the page becomes visible, and not when it is hidden', () => {
        const { turn, repaints } = createInput();

        turn('hidden');
        expect(repaints()).to.equal(0);

        turn('visible');
        expect(repaints()).to.equal(1);
    });

    it('is asked for when the browser restores a canvas', () => {
        const { restore, repaints } = createInput();

        restore();

        expect(repaints()).to.equal(1);
    });

    it('is asked for in the player too', () => {
        const { turn, repaints } = createInput(ViewInputCanvas);

        turn('visible');

        expect(repaints()).to.equal(1);
    });

    it('is not asked for after the input is disposed', () => {
        const { input, turn, restore, repaints } = createInput();

        input.dispose();
        turn('visible');
        restore();

        expect(repaints()).to.equal(0);
    });

    it('draws the canvas again', () => {
        const { input, turn } = createInput();
        const canvas = new StitchCanvasFacade(config.canvas.stitch, input);

        let draws = 0;
        canvas.onRedraw(() => draws++);
        turn('visible');

        expect(draws).to.equal(1);
    });
});
