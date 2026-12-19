import { ConfigFactory } from '../../../src/code/config/factory.js';
import { InputCanvasBase } from '../../../src/code/canvas/input/base.js';
import type { StitchSegment, Dot } from '../../../src/code/canvas/types.js';
import { CueCanvasFacade } from '../../../src/code/canvas/virtual/cue/facade.js';
import { FabricCanvasFacade } from '../../../src/code/canvas/virtual/fabric/facade.js';
import { StitchCanvasFacade } from '../../../src/code/canvas/virtual/stitch/facade.js';
import type { IStitchThreadPath } from '../../../src/code/canvas/utilities/arrays/types.js';
import { StitchThreadPath } from '../../../src/code/canvas/utilities/arrays/thread/stitch.js';

export type Point = [number, number];

export type Thread = { name: string; color: string; width: number };

class FakeInput extends InputCanvasBase {
    public constructor() {
        super(FakeInput.name);
        this.bounds = { left: 0, top: 0, width: 800, height: 600 };
    }
}

export function createStitch(): { canvas: StitchCanvasFacade; segments: StitchSegment[] } {
    const config = new ConfigFactory().create();
    const canvas = new StitchCanvasFacade(config.canvas.stitch, new FakeInput());

    const segments: StitchSegment[] = [];
    canvas.onDrawSegment((event) => segments.push(event.segment));

    return { canvas, segments };
}

export function createCue(): CueCanvasFacade {
    const config = new ConfigFactory().create();
    return new CueCanvasFacade(config.canvas.cue, new FakeInput());
}

export function click(canvas: { clickDot(index: { dotX: number; dotY: number }): void }, points: Point[]): void {
    points.forEach(([dotX, dotY]) => canvas.clickDot({ dotX, dotY }));
}

export function createPath(thread: Thread, points: Point[]): StitchThreadPath {
    const path = new StitchThreadPath(thread.name, thread.color, thread.width);
    points.forEach(([x, y]) => path.pushDotIndex(x, y));

    return path;
}

export function last<T>(items: readonly T[]): T {
    return items[items.length - 1];
}

export function indexesOf(path: IStitchThreadPath): Point[] {
    const indexesX = Array.from(path.indexesX);
    const indexesY = Array.from(path.indexesY);

    return indexesX.map((x, index) => [x, indexesY[index]]);
}

export function positionOf(canvas: StitchCanvasFacade, point: Point): Dot {
    const space = new ConfigFactory().create().canvas.stitch.dotsSpacing.space / 2;
    return { x: point[0] * space, y: point[1] * space };
}

export function createFabric(): FabricCanvasFacade {
    const config = new ConfigFactory().create();
    return new FabricCanvasFacade(config.canvas.fabric, new FakeInput());
}
