import { fabric } from './consts.js';
import type { CrosslyCanvasPattern } from '../../../src/code/canvas/types.js';
import { StitchThreadPath } from '../../../src/code/canvas/utilities/arrays/thread/stitch.js';

export type Thread = { name: string; color: string; width: number };
export type Point = [number, number];

export function createPath(thread: Thread, points: Point[]): StitchThreadPath {
    const path = new StitchThreadPath(thread.name, thread.color, thread.width);

    points.forEach(([x, y]) => path.pushDotIndex(x, y));

    return path;
}

export function createPattern(...paths: StitchThreadPath[]): CrosslyCanvasPattern {
    return { fabric: structuredClone(fabric), stitch: paths };
}

export function createZigZag(thread: Thread, length: number): StitchThreadPath {
    const path = new StitchThreadPath(thread.name, thread.color, thread.width);

    for (let index = 0; index < length; index++) {
        path.pushDotIndex(index % 1000, index % 2);
    }

    return path;
}
