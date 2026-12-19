import { expect } from 'chai';
import { click, createCue, createPath } from './mocks.js';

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

    it('draws nothing by itself while loading', () => {
        const canvas = createCue();
        let redraws = 0;
        canvas.onRedraw(() => redraws++);

        canvas.load(1100, 1100, [createPath(blue, [[1, 1], [2, 2]]), createPath(red, [[3, 3], [4, 4]])]);

        expect(redraws).to.equal(0);
    });

    it('follows clicks and undo after loading a pattern that has no paths', () => {
        const cue = createCue();

        cue.load(20, 20, []);

        expect(() => { click(cue, [[0, 0], [2, 2]]); cue.undo(); }).not.to.throw();
        expect(cue.pattern).to.have.length(1);
    });

    it('draws once when the thread is changed', () => {
        const canvas = createCue();
        let redraws = 0;
        canvas.onRedraw(() => redraws++);

        canvas.useThread(red.name, red.color, red.width);

        expect(redraws).to.equal(1);
    });

    it('can undo when the previous point is off the screen', () => {
        const canvas = createCue();
        click(canvas, [[4, 20], [200, 20], [210, 20]]);
        canvas.centerOn({ dotX: 210, dotY: 20 });

        expect(() => { canvas.undo(); canvas.undo(); }).not.to.throw();
    });
});
