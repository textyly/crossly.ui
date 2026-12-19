import { expect } from 'chai';
import { indexesOf } from './mocks.js';
import { PatternGenerator } from '../../../src/code/canvas/utilities/patternGenerator.js';

describe('pattern generator', () => {
    it('crosses every square of the fabric with one thread', () => {
        const generator = new PatternGenerator();

        const [path, ...others] = generator.generateFullCrossStitch(3, 3, 'DMC 321', '#111e6a', 10);

        expect(others).to.have.length(0);
        expect(path.length).to.equal(16);
        expect(indexesOf(path).slice(0, 4)).to.deep.equal([[0, 0], [2, 2], [2, 0], [0, 2]]);
    });
});
