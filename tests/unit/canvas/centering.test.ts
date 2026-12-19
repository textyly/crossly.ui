import { expect } from 'chai';
import { createFabric } from './mocks.js';

describe('centring the view', () => {
    const margin = 60;
    const farCorner = { dotX: 2198, dotY: 2198 };

    it('shows a point only when it is away from the edges of the screen', () => {
        const canvas = createFabric();

        expect(canvas.shows({ dotX: 10, dotY: 10 }, margin)).to.equal(true);
        expect(canvas.shows({ dotX: 0, dotY: 0 }, margin)).to.equal(false);
        expect(canvas.shows({ dotX: 200, dotY: 10 }, margin)).to.equal(false);
    });

    it('moves to a point off the screen, once', () => {
        const canvas = createFabric();
        const point = { dotX: 200, dotY: 200 };

        const moved = canvas.centerOn(point);
        const movedAgain = canvas.centerOn(point);

        expect([moved, movedAgain]).to.deep.equal([true, false]);
        expect(canvas.shows(point, margin)).to.equal(true);
    });

    it('does not move before the start of the fabric', () => {
        const canvas = createFabric();

        expect(canvas.centerOn({ dotX: 3, dotY: 3 })).to.equal(false);
    });

    it('does not move past the far edge of the fabric', () => {
        const canvas = createFabric();

        canvas.centerOn(farCorner);

        expect(canvas.shows(farCorner, 0)).to.equal(true);
        expect(canvas.shows(farCorner, 1)).to.equal(false);
    });
});
