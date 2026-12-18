import { expect } from 'chai';
import { click, createCue } from './mocks.js';

const blue = { name: 'DMC 321', color: '#111e6a', width: 10 };
const red = { name: 'DMC 666', color: '#e31d42', width: 10 };

describe('cue canvas', () => {
    it('starts a new path when the current one has points', () => {
        const cue = createCue();
        click(cue, [[0, 0], [2, 2]]);

        cue.useThread(red.name, red.color, red.width);

        expect(cue.pattern).to.have.length(2);
    });

    it('does not leave an empty path behind when the colour changes again before drawing', () => {
        const cue = createCue();

        cue.useThread(red.name, red.color, red.width);
        cue.useThread(blue.name, blue.color, blue.width);
        cue.useThread(red.name, red.color, red.width);

        expect(cue.pattern).to.have.length(1);
        expect(cue.pattern[0].color).to.equal(red.color);
    });
});
