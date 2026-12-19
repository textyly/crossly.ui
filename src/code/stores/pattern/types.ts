import type { IDisposable } from '../../types.js';
import type { CrosslyCanvasPattern } from '../../canvas/types.js';

export interface IPatternStore extends IDisposable {
    change(drawing: CrosslyCanvasPattern): void;
    rename(name: string): void;
    save(): Promise<void>;
}
