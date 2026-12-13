import type { StreamCardSpec } from "@cards/core";
import type { MountCardOptions } from "./types.js";
export interface AttachComposerOptions {
    onSubmit?: (value: string) => void;
    onAbort?: () => void;
}
export interface ComposerHandle {
    setStreaming(streaming: boolean): void;
    destroy(): void;
}
export declare function attachComposer(root: HTMLElement, options?: AttachComposerOptions): ComposerHandle;
export type RenderStreamCardOptions = Omit<MountCardOptions, "slots" | "onAction">;
export interface MountStreamCardOptions extends MountCardOptions, AttachComposerOptions {
}
export interface MountedStreamCardHandle {
    readonly element: HTMLElement;
    readonly composer: ComposerHandle | null;
    destroy(): void;
}
export declare function renderStreamCard(spec: StreamCardSpec, options?: RenderStreamCardOptions): HTMLElement;
export declare function mountStreamCard(target: HTMLElement, spec: StreamCardSpec, options?: MountStreamCardOptions): MountedStreamCardHandle;
//# sourceMappingURL=stream.d.ts.map