import { expect } from 'chai';
import { dataModel } from './consts.js';
import type { CrosslyDataModel } from '../../../src/code/data-model/types.js';
import { Validator } from '../../../src/code/data-model/validator.js';
import { DataModelValidator, type IDataModelValidator } from '@textyly/crossly-private-persistence-contracts';

function modelWith(change: (model: CrosslyDataModel) => void): CrosslyDataModel {
    const model = structuredClone(dataModel);
    change(model);

    return model;
}

describe('validator', () => {
    describe('with the shared rules', () => {
        const rules = new DataModelValidator();
        const validator = new Validator(rules);

        it('accepts a valid data model', () => {
            expect(() => validator.validateDataModel(dataModel)).not.to.throw();
        });

        it('accepts a data model with no paths, a drawing undone to nothing', () => {
            const model = modelWith((m) => { m.pattern = []; m.threads = []; });

            expect(() => validator.validateDataModel(model)).not.to.throw();
        });

        it('throws an error that names the place and the reason', () => {
            const model = modelWith((m) => { m.pattern[0].needlePath.indexesY[3] = -5; });

            expect(() => validator.validateDataModel(model)).to.throw('pattern[0].needlePath.indexesY[3] must be a number that is 0 or more');
        });

        it('rejects another version', () => {
            const model = modelWith((m) => { m.version = '0.0.0.2'; });

            expect(() => validator.validateDataModel(model)).to.throw(/^version /);
        });

        it('rejects a fraction of a column', () => {
            const model = modelWith((m) => { m.fabric.columns = 2.5; });

            expect(() => validator.validateDataModel(model)).to.throw(/fabric.columns/);
        });

        it('rejects a missing data model', () => {
            expect(() => validator.validateDataModel(undefined as unknown as CrosslyDataModel)).to.throw('model must be an object');
        });
    });

    describe('with the rules it is given', () => {
        it('passes the data model to them and accepts it when they find nothing', () => {
            const received: unknown[] = [];
            const rules: IDataModelValidator = { validate: (value) => { received.push(value); return undefined; } };
            const validator = new Validator(rules);

            validator.validateDataModel(dataModel);

            expect(received).to.deep.equal([dataModel]);
        });

        it('throws the problem they find', () => {
            const rules: IDataModelValidator = { validate: () => ({ path: 'some.path', reason: 'is not right' }) };
            const validator = new Validator(rules);

            expect(() => validator.validateDataModel(dataModel)).to.throw('some.path is not right');
        });
    });
});
