import { expect } from 'chai';
import { PlayerLayer } from '../../../src/code/player/layer.js';

describe('player layer', () => {
    it('switches the editor off while the player is shown, and back', () => {
        const editor = { inert: false } as HTMLElement;
        const player = { hidden: true } as HTMLElement;
        const document = { querySelector: () => player } as unknown as Document;
        const layer = new PlayerLayer(editor, document);

        layer.open();
        const opened = [editor.inert, player.hidden];
        layer.close();

        expect(opened).to.deep.equal([true, false]);
        expect([editor.inert, player.hidden]).to.deep.equal([false, true]);
    });
});
