import type { IValidator, CrosslyDataModel } from './types.js';
import type { IDataModelValidator } from '@textyly/crossly-private-persistence-contracts';

export class Validator implements IValidator {
    public constructor(private readonly validator: IDataModelValidator) {}

    public validateDataModel(dataModel: CrosslyDataModel): void {
        const problem = this.validator.validate(dataModel);

        if (problem) {
            throw new Error(`${problem.path} ${problem.reason}`);
        }
    }
}
