import { minPathPoints } from './consts.js';
import type { IStitchThreadPath } from '../canvas/utilities/arrays/types.js';
import { StitchThreadPath } from '../canvas/utilities/arrays/thread/stitch.js';
import { dataModelVersion } from '@textyly/crossly-private-persistence-contracts';
import type { CrosslyCanvasPattern, FabricPattern, StitchPattern } from '../canvas/types.js';
import type {
    IConverter,
    FabricDataModel,
    ThreadDataModel,
    ThreadsDataModel,
    CrosslyDataModel,
    PatternDataModel,
} from './types.js';

export class Converter implements IConverter {
    public get version(): string {
        return dataModelVersion;
    }

    public convertToDataModel(name: string, pattern: CrosslyCanvasPattern): CrosslyDataModel {
        const paths = pattern.stitch.filter((path) => path.length >= minPathPoints);

        const fabric = this.toFabricDataModel(pattern.fabric);
        const threads = this.toThreadsDataModel(paths);
        const patternDataModel = this.toPatternDataModel(paths, threads);

        return { version: this.version, name, fabric, threads, pattern: patternDataModel };
    }

    public convertToCanvasPattern(dataModel: CrosslyDataModel): CrosslyCanvasPattern {
        if (this.version !== dataModel.version) {
            const message = `the converter version is ${this.version} but the data model version is ${dataModel.version}`;
            throw new Error(message);
        }

        const fabric = this.toFabricPattern(dataModel.fabric);
        const stitch = this.toStitchPattern(dataModel.pattern, dataModel.threads);

        return { fabric, stitch };
    }

    private toFabricDataModel(fabric: FabricPattern): FabricDataModel {
        const { name, columns, rows, color } = fabric;
        const dots = { color: fabric.dots.color };
        const threads = { color: fabric.threads.color };

        return { name, columns, rows, color, dots, threads };
    }

    private toThreadsDataModel(paths: StitchPattern): ThreadsDataModel {
        const threads = new Array<ThreadDataModel>();

        paths.forEach((path) => {
            if (!threads.some((thread) => this.isSameThread(thread, path))) {
                const { name, color, width } = path;
                threads.push({ name, color, width });
            }
        });

        return threads;
    }

    private toPatternDataModel(paths: StitchPattern, threads: ThreadsDataModel): PatternDataModel {
        return paths.map((path) => {
            const threadIndex = threads.findIndex((thread) => this.isSameThread(thread, path));

            const indexesX = Array.from(path.indexesX);
            const indexesY = Array.from(path.indexesY);
            const needlePath = { indexesX, indexesY };

            return { threadIndex, needlePath };
        });
    }

    private toFabricPattern(fabric: FabricDataModel): FabricPattern {
        const { name, columns, rows, color } = fabric;
        const dots = { color: fabric.dots.color };
        const threads = { color: fabric.threads.color };

        return { name, columns, rows, color, dots, threads };
    }

    private toStitchPattern(paths: PatternDataModel, threads: ThreadsDataModel): StitchPattern {
        return paths.map((path) => {
            const { name, color, width } = threads[path.threadIndex];
            const stitchPath = new StitchThreadPath(name, color, width);

            const { indexesX, indexesY } = path.needlePath;
            for (let index = 0; index < indexesX.length; index++) {
                stitchPath.pushDotIndex(indexesX[index], indexesY[index]);
            }

            return stitchPath;
        });
    }

    private isSameThread(thread: ThreadDataModel, path: IStitchThreadPath): boolean {
        return thread.name === path.name && thread.color === path.color && thread.width === path.width;
    }
}
