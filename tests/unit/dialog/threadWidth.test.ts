import { expect } from 'chai';
import { parseThreadWidth } from '../../../src/code/dialog/contents/threadWidth.js';

describe('thread width', () => {
    [4, 6, 8, 10, 12, 14].forEach((width) => {
        it(`reads ${width} from the dialog as ${width}`, () => {
            expect(parseThreadWidth(String(width))).to.equal(width);
        });
    });
});
