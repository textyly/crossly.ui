import { expect } from 'chai';
import { createPath, createPattern } from '../data-model/mocks.js';
import { AnimationSteps } from '../../../src/code/animation/steps.js';

const blue = { name: 'DMC 321', color: '#111e6a', width: 10 };
const red = { name: 'DMC 666', color: '#e31d42', width: 10 };

describe('steps of an animation', () => {
    const pattern = createPattern(createPath(blue, [[1, 1], [2, 2]]), createPath(red, [[3, 3]]));
    const steps = new AnimationSteps(pattern);
    const lengths = (step: number) => steps.cut(steps.findPosition(step)).stitch.map((path) => path.length);

    it('counts every point and every change of thread', () => {
        expect([steps.findStep(0), steps.findStep(0.5), steps.findStep(1)]).to.deep.equal([0, 2, 4]);
    });

    it('cuts the drawing at a step, with the thread that is in use', () => {
        expect([0, 1, 2, 3, 4].map(lengths)).to.deep.equal([[0], [1], [2], [2, 0], [2, 1]]);
    });

    it('keeps the colour of the thread and the fabric', () => {
        const cut = steps.cut(steps.findPosition(3));

        expect(cut.stitch[1].color).to.equal(red.color);
        expect(cut.fabric).to.equal(pattern.fabric);
    });
});
