import { expect } from 'chai';
import type { IMenus, RenameListener } from '../../../src/code/menu/menus/types.js';
import { MenuPatternStoreHandler } from '../../../src/code/handlers/menuPatternStore.js';
import type { ICurrentPatternStore } from '../../../src/code/stores/currentPattern/types.js';

describe('menu and pattern store handler', () => {
    it('shows the name of the pattern and passes a new one to the store', () => {
        const calls: string[] = [];
        let rename: RenameListener = () => { };
        const patternName = {
            show: (name: string) => calls.push(`show ${name}`),
            onRename: (listener: RenameListener) => { rename = listener; return () => { }; },
        };
        const menus = { patternName };
        const store = { name: 'Rose', rename: (name: string) => calls.push(`rename ${name}`) };
        const handler = new MenuPatternStoreHandler(menus as unknown as IMenus, store as unknown as ICurrentPatternStore);

        handler.startListening();
        rename({ name: 'Tulip' });

        expect(calls).to.deep.equal(['show Rose', 'rename Tulip']);
    });
});
