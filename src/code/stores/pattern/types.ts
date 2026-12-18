import type { IDisposable } from '../../types.js';
import type { CrosslyCanvasPattern } from '../../canvas/types.js';

export interface IPatternStore extends IDisposable {
    change(pattern: CrosslyCanvasPattern): void;
    save(): Promise<void>;
}
