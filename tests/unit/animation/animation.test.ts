import { expect } from 'chai';
import { createPath, createPattern } from '../data-model/mocks.js';
import type { AnimationChangeEvent } from '../../../src/code/animation/types.js';
import type { ICrosslyCanvasFacade } from '../../../src/code/canvas/types.js';
import { CrosslyCanvasAnimation } from '../../../src/code/animation/animation.js';

const blue = { name: 'DMC 321', color: '#111e6a', width: 10 };
const red = { name: 'DMC 666', color: '#e31d42', width: 10 };

describe('animation', () => {
    function createAnimation() {
        const calls: string[] = [];
        const canvas = {
            useThread: (name: string) => calls.push(`thread ${name}`),
            reveal: (dot: { dotX: number }, marginPx: number) => calls.push(`reveal ${dot.dotX} ${marginPx}`),
            clickDot: (dot: { dotX: number }) => calls.push(`click ${dot.dotX}`),
            undo: () => calls.push('undo'),
        };
        const pattern = createPattern(createPath(blue, [[1, 1], [2, 2]]), createPath(red, [[3, 3]]));
        const start = { threadPathIdx: 0, dotIdx: 0 };
        const animation = new CrosslyCanvasAnimation(canvas as unknown as ICrosslyCanvasFacade, pattern, 60, start);
        const changes: AnimationChangeEvent[] = [];
        animation.onChange((event) => changes.push(event));
        calls.length = 0;

        return { animation, calls, changes };
    }

    const step = (animation: CrosslyCanvasAnimation, times: number) => {
        for (let index = 0; index < times; index++) {
            animation.manualNext();
        }
    };

    it('brings each point into view, with the margin it was given, before stitching it', () => {
        const { animation, calls } = createAnimation();

        step(animation, 2);

        expect(calls).to.deep.equal(['reveal 1 60', 'click 1', 'reveal 2 60', 'click 2']);
    });

    it('counts every point and every change of thread as a step', () => {
        const { animation, changes } = createAnimation();

        step(animation, 4);

        expect(changes.map((change) => change.progress)).to.deep.equal([0.25, 0.5, 0.75, 1]);
    });

    it('undoes a step back and brings the needle into view', () => {
        const { animation, calls } = createAnimation();
        step(animation, 2);
        calls.length = 0;

        animation.manualPrev();

        expect(calls).to.deep.equal(['undo', 'reveal 1 60']);
        expect(animation.progress).to.equal(0.25);
    });

    it('has nothing to bring into view before the first point', () => {
        const { animation, calls } = createAnimation();

        animation.revealCurrent();

        expect(calls).to.have.length(0);
    });

    it('says that it is playing until it is stopped', () => {
        const { animation, changes } = createAnimation();

        animation.startAnimatingForward(1000);
        const playing = animation.isPlaying;
        animation.stopAnimating();

        expect([playing, animation.isPlaying]).to.deep.equal([true, false]);
        expect(changes.map((change) => change.isPlaying)).to.deep.equal([true, false]);
    });
});
