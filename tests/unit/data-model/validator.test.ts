import { expect } from 'chai';
import { blue, dataModel } from './consts.js';
import { createPath, createPattern, createZigZag } from './mocks.js';
import type { CrosslyDataModel } from '../../../src/code/data-model/types.js';
import { Validator } from '../../../src/code/data-model/validator.js';

function modelWith(change: (model: CrosslyDataModel) => void): CrosslyDataModel {
    const model = structuredClone(dataModel);
    change(model);

    return model;
}

describe('validator', () => {
    const validator = new Validator();

    describe('data model', () => {
        it('accepts a valid data model', () => {
            expect(() => validator.validateDataModel(dataModel)).not.to.throw();
        });

        it('accepts a data model with no paths, a drawing undone to nothing', () => {
            const model = modelWith((m) => { m.pattern = []; m.threads = []; });

            expect(() => validator.validateDataModel(model)).not.to.throw();
        });

        it('rejects another version', () => {
            const model = modelWith((m) => { m.version = '0.0.0.2'; });

            expect(() => validator.validateDataModel(model)).to.throw(/version/);
        });

        it('rejects a missing data model', () => {
            expect(() => validator.validateDataModel(undefined as unknown as CrosslyDataModel)).to.throw(/dataModel/);
        });

        it('rejects an empty name', () => {
            const model = modelWith((m) => { m.name = ''; });

            expect(() => validator.validateDataModel(model)).to.throw(/name/);
        });

        it('rejects a missing fabric', () => {
            const model = modelWith((m) => { delete (m as Partial<CrosslyDataModel>).fabric; });

            expect(() => validator.validateDataModel(model)).to.throw(/fabric/);
        });

        it('rejects a fabric without columns', () => {
            const model = modelWith((m) => { m.fabric.columns = 0; });

            expect(() => validator.validateDataModel(model)).to.throw(/columns/);
        });

        it('rejects a fabric without a dots colour', () => {
            const model = modelWith((m) => { m.fabric.dots.color = ''; });

            expect(() => validator.validateDataModel(model)).to.throw(/dots/);
        });

        it('rejects a thread without a name', () => {
            const model = modelWith((m) => { m.threads[0].name = ''; });

            expect(() => validator.validateDataModel(model)).to.throw(/thread.name/);
        });

        it('rejects a thread without a width', () => {
            const model = modelWith((m) => { m.threads[0].width = 0; });

            expect(() => validator.validateDataModel(model)).to.throw(/width/);
        });

        it('rejects a negative thread number', () => {
            const model = modelWith((m) => { m.pattern[0].threadIndex = -1; });

            expect(() => validator.validateDataModel(model)).to.throw(/threadIndex/);
        });

        it('rejects a path without indexes', () => {
            const model = modelWith((m) => { delete (m.pattern[0].needlePath as { indexesY?: number[] }).indexesY; });

            expect(() => validator.validateDataModel(model)).to.throw(/indexesY/);
        });

        it('rejects X and Y lists of different lengths', () => {
            const model = modelWith((m) => { m.pattern[0].needlePath.indexesY.pop(); });

            expect(() => validator.validateDataModel(model)).to.throw(/lengths/);
        });

        it('rejects a negative X and says which one', () => {
            const model = modelWith((m) => { m.pattern[0].needlePath.indexesX[2] = -1; });

            expect(() => validator.validateDataModel(model)).to.throw(/indexesX\[2\]/);
        });

        it('rejects a negative Y and says which one', () => {
            const model = modelWith((m) => { m.pattern[0].needlePath.indexesY[3] = -5; });

            expect(() => validator.validateDataModel(model)).to.throw(/indexesY\[3\]/);
        });

        it('rejects a missing coordinate', () => {
            const model = modelWith((m) => { delete (m.pattern[0].needlePath.indexesY as unknown[])[1]; });

            expect(() => validator.validateDataModel(model)).to.throw(/indexesY\[1\]/);
        });

        it('checks a very long path quickly', () => {
            const long = Array.from({ length: 1000000 }, (_, index) => index % 1000);
            const model = modelWith((m) => { m.pattern[0].needlePath = { indexesX: long, indexesY: long }; });

            const started = performance.now();
            validator.validateDataModel(model);

            expect(performance.now() - started).to.be.lessThan(500);
        });
    });

    describe('drawing', () => {
        it('accepts a drawing, including empty paths', () => {
            const pattern = createPattern(createPath(blue, [[0, 0], [2, 2]]), createPath(blue, []));

            expect(() => validator.validateCrosslyPattern(pattern)).not.to.throw();
        });

        it('accepts a drawing without paths', () => {
            const pattern = createPattern();

            expect(() => validator.validateCrosslyPattern(pattern)).not.to.throw();
        });

        it('rejects a negative X and says which one', () => {
            const pattern = createPattern(createPath(blue, [[0, 0], [-2, 2]]));

            expect(() => validator.validateCrosslyPattern(pattern)).to.throw(/indexesX\[1\]/);
        });

        it('rejects a negative Y and says which one', () => {
            const pattern = createPattern(createPath(blue, [[0, 0], [2, -2]]));

            expect(() => validator.validateCrosslyPattern(pattern)).to.throw(/indexesY\[1\]/);
        });

        it('rejects a path without a name', () => {
            const pattern = createPattern(createPath({ ...blue, name: '' }, [[0, 0], [2, 2]]));

            expect(() => validator.validateCrosslyPattern(pattern)).to.throw(/name/);
        });

        it('rejects a missing drawing', () => {
            expect(() => validator.validateCrosslyPattern(undefined as never)).to.throw(/pattern/);
        });

        it('rejects a fabric without rows', () => {
            const pattern = createPattern();
            pattern.fabric.rows = 0;

            expect(() => validator.validateCrosslyPattern(pattern)).to.throw(/rows/);
        });

        it('checks a very long path quickly', () => {
            const pattern = createPattern(createZigZag(blue, 1000000));

            const started = performance.now();
            validator.validateCrosslyPattern(pattern);

            expect(performance.now() - started).to.be.lessThan(500);
        });
    });
});
