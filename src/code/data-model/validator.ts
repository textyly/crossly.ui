import assert from '../asserts/assert.js';
import { dataModelVersion } from './consts.js';
import type { CrosslyCanvasPattern, FabricPattern, StitchPattern } from '../canvas/types.js';
import type { CrosslyDataModel, FabricDataModel, IValidator, PatternDataModel, ThreadsDataModel } from './types.js';

export class Validator implements IValidator {
    public validateDataModel(dataModel: CrosslyDataModel): void {
        assert.defined(dataModel, 'dataModel');
        assert.that(dataModel.version === dataModelVersion, `dataModel.version must be ${dataModelVersion}.`);
        assert.greaterThanZero(dataModel.name?.length, 'dataModel.name.length');

        this.validateFabric(dataModel.fabric);
        this.validateThreads(dataModel.threads);
        this.validatePaths(dataModel.pattern);
    }

    public validateCrosslyPattern(pattern: CrosslyCanvasPattern): void {
        assert.defined(pattern, 'pattern');

        this.validateFabric(pattern.fabric);
        this.validateStitchPattern(pattern.stitch);
    }

    private validateFabric(fabric: FabricDataModel | FabricPattern): void {
        assert.greaterThanZero(fabric?.name?.length, 'fabric.name.length');
        assert.greaterThanZero(fabric?.columns, 'fabric.columns');
        assert.greaterThanZero(fabric?.rows, 'fabric.rows');
        assert.greaterThanZero(fabric?.color?.length, 'fabric.color.length');
        assert.greaterThanZero(fabric?.dots?.color?.length, 'fabric.dots.color.length');
        assert.greaterThanZero(fabric?.threads?.color?.length, 'fabric.threads.color.length');
    }

    private validateThreads(threads: ThreadsDataModel): void {
        assert.defined(threads, 'threads');

        threads.forEach((thread) => {
            assert.greaterThanZero(thread?.name?.length, 'thread.name.length');
            assert.greaterThanZero(thread?.color?.length, 'thread.color.length');
            assert.greaterThanZero(thread?.width, 'thread.width');
        });
    }

    private validatePaths(paths: PatternDataModel): void {
        assert.defined(paths, 'pattern');

        paths.forEach((path) => {
            assert.positive(path?.threadIndex, 'threadPath.threadIndex');

            const indexesX = path.needlePath?.indexesX;
            assert.defined(indexesX, 'indexesX');

            const indexesY = path.needlePath?.indexesY;
            assert.defined(indexesY, 'indexesY');

            assert.that(indexesX.length === indexesY.length, 'indexesX and indexesY lengths must be equal.');

            this.assertPositive(indexesX, 'indexesX');
            this.assertPositive(indexesY, 'indexesY');
        });
    }

    private validateStitchPattern(stitch: StitchPattern): void {
        assert.defined(stitch, 'stitch');

        stitch.forEach((path) => {
            assert.greaterThanZero(path?.name?.length, 'threadPath.name.length');
            assert.greaterThanZero(path?.color?.length, 'threadPath.color.length');
            assert.greaterThanZero(path?.width, 'threadPath.width');

            const indexesX = path.indexesX;
            assert.defined(indexesX, 'indexesX');

            const indexesY = path.indexesY;
            assert.defined(indexesY, 'indexesY');

            assert.that(indexesX.length === indexesY.length, 'indexesX and indexesY lengths must be equal.');
            assert.that(indexesX.length === path.length, 'indexes length must be equal to threadPath length.');

            this.assertPositive(indexesX, 'indexesX');
            this.assertPositive(indexesY, 'indexesY');
        });
    }

    private assertPositive(values: ArrayLike<number>, name: string): void {
        for (let index = 0; index < values.length; index++) {
            if (!(values[index] >= 0)) {
                assert.positive(values[index], `${name}[${index}]`);
            }
        }
    }
}
