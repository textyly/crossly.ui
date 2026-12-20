import { expect } from 'chai';
import { PatternNameMenu } from '../../../src/code/menu/menus/patternName.js';

describe('pattern name box', () => {
    function createMenu() {
        const listeners = new Map<string, (event?: unknown) => void>();
        const input = {
            value: '',
            blur: () => listeners.get('blur')?.(),
            addEventListener: (type: string, listener: (event?: unknown) => void) => { listeners.set(type, listener); },
            removeEventListener: () => { },
        };
        const container = { querySelector: () => input } as unknown as Element;
        const menu = new PatternNameMenu(container);
        const names: string[] = [];
        menu.onRename((event) => names.push(event.name));
        menu.show('Untitled');

        const leave = (value: string) => { input.value = value; input.blur(); };
        const press = (value: string, key: string) => { input.value = value; listeners.get('keydown')?.({ key }); };

        const undo = (inputType: string) => {
            let cancelled = false;
            listeners.get('beforeinput')?.({ inputType, preventDefault: () => (cancelled = true) });
            return cancelled;
        };

        return { input, names, leave, press, undo };
    }

    it('gives the new name once, without the spaces around it', () => {
        const { input, names, leave } = createMenu();

        leave('  Rose ');
        leave('Rose');

        expect(names).to.deep.equal(['Rose']);
        expect(input.value).to.equal('Rose');
    });

    it('refuses the undo and redo of the browser, which belong to the drawing', () => {
        const { undo } = createMenu();

        expect([undo('historyUndo'), undo('historyRedo'), undo('insertText')]).to.deep.equal([true, true, false]);
    });

    it('keeps the old name when the box is left empty', () => {
        const { input, names, leave } = createMenu();

        leave('   ');

        expect(names).to.have.length(0);
        expect(input.value).to.equal('Untitled');
    });

    it('keeps the name on Enter and brings the old one back on Escape', () => {
        const { input, names, press } = createMenu();

        press('Rose', 'Enter');
        press('Tulip', 'Escape');

        expect(names).to.deep.equal(['Rose']);
        expect(input.value).to.equal('Rose');
    });
});
