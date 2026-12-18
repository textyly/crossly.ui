import type { FabricPattern } from '../../../src/code/canvas/types.js';
import type { CrosslyDataModel } from '../../../src/code/data-model/types.js';

export const fabric: FabricPattern = {
    name: 'Aida 14',
    columns: 20,
    rows: 10,
    color: '#f2f2f2',
    dots: { color: '#d1d1d1' },
    threads: { color: '#e5e5e5' },
};

export const dataModel: CrosslyDataModel = {
    version: '0.0.0.1',
    name: 'test',
    fabric: { name: 'Aida 14', columns: 20, rows: 10, color: '#f2f2f2', dots: { color: '#d1d1d1' }, threads: { color: '#e5e5e5' } },
    threads: [{ name: 'DMC 321', color: '#111e6a', width: 10 }],
    pattern: [{ threadIndex: 0, needlePath: { indexesX: [0, 2, 2, 0], indexesY: [0, 2, 0, 2] } }],
};

export const red = { name: 'DMC 666', color: '#e31d42', width: 10 };
export const blue = { name: 'DMC 321', color: '#111e6a', width: 10 };
