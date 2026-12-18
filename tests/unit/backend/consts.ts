import type { CrosslyDataModel } from '@textyly/crossly-private-persistence-contracts';

export const model: CrosslyDataModel = {
    version: '0.0.0.1',
    name: 'test',
    fabric: { name: 'Aida 14', columns: 10, rows: 10, color: '#f2f2f2', dots: { color: '#d1d1d1' }, threads: { color: '#e5e5e5' } },
    threads: [{ name: 'DMC 321', color: '#111e6a', width: 10 }],
    pattern: [{ threadIndex: 0, needlePath: { indexesX: [0, 2, 2, 0], indexesY: [0, 2, 0, 2] } }],
};

export const session = { clientId: 'client-1', guest: true };

export const pageAddress = 'https://crossly.example/';

export const patient = { timeoutMs: 60000 };
export const hasty = { timeoutMs: 5 };
