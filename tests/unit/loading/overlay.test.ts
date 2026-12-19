import { expect } from 'chai';
import { LoadingOverlay } from '../../../src/code/loading/overlay.js';

describe('loading overlay', () => {
    it('switches the editor off while it is shown, and back', () => {
        const editor = { inert: false } as HTMLElement;
        const element = { hidden: true } as HTMLElement;
        const document = { querySelector: () => element };
        Object.assign(globalThis, { document });
        const overlay = new LoadingOverlay(editor);
        Reflect.deleteProperty(globalThis, 'document');

        overlay.show();
        const shown = [editor.inert, element.hidden];
        overlay.hide();

        expect(shown).to.deep.equal([true, false]);
        expect([editor.inert, element.hidden]).to.deep.equal([false, true]);
    });
});
