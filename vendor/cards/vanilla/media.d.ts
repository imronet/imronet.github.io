import type { MediaCardSpec, MediaItem, MediaPlaybackState } from "@cards/core";
import type { MountCardOptions } from "./types.js";
export type RenderMediaCardOptions = Omit<MountCardOptions, "slots" | "onAction">;
export interface MountMediaCardOptions extends MountCardOptions {
    onPlayToggle?: (item: MediaItem) => void;
    onItemAction?: (item: MediaItem) => void;
}
export interface MountedMediaCardHandle {
    readonly element: HTMLElement;
    setPlaybackState(itemId: string, state: MediaPlaybackState): void;
    destroy(): void;
}
export declare function renderMediaCard(spec: MediaCardSpec, options?: RenderMediaCardOptions): HTMLElement;
export declare function mountMediaCard(target: HTMLElement, spec: MediaCardSpec, options?: MountMediaCardOptions): MountedMediaCardHandle;
//# sourceMappingURL=media.d.ts.map