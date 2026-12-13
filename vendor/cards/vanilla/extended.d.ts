import { CARDS_VERSION, normalizeQuery } from "@cards/core";
import type { CardSpec } from "@cards/core";
import type { MountCardOptions } from "./types.js";
export { normalizeQuery };
export { isApplePlatform, isCooperativeZoomModifier, resolveMapZoomHint, } from "@cards/core";
export type { CooperativeZoomMapAdapter, CooperativeZoomModifierEvent, MapZoomHintOptions, } from "@cards/core";
export { attachMapCooperativeZoom } from "./map-zoom.js";
export type { AttachMapCooperativeZoomOptions, MapCooperativeZoomHandle, } from "./map-zoom.js";
export { attachDropzone } from "./dropzone.js";
export type { AttachDropzoneOptions, DropzoneHandle } from "./dropzone.js";
export { mountTableCard, renderTableCard } from "./table.js";
export { mountMediaCard, renderMediaCard } from "./media.js";
export { attachComposer, mountStreamCard, renderStreamCard } from "./stream.js";
export type { AttachComposerOptions, ComposerHandle, MountedStreamCardHandle, MountStreamCardOptions, RenderStreamCardOptions } from "./stream.js";
export type { MountedMediaCardHandle, MountMediaCardOptions, RenderMediaCardOptions } from "./media.js";
export type { MountedTableCardHandle, MountTableCardOptions, RenderTableCardOptions } from "./table.js";
/** Mount any v1 archetype, either directly or as the card renderer for mountDeck. */
export declare function mountExtendedCard(target: HTMLElement, spec: CardSpec, options?: MountCardOptions): import("./types.js").MountedCardHandle | import("./media.js").MountedMediaCardHandle | import("./table.js").MountedTableCardHandle | import("./stream.js").MountedStreamCardHandle;
export declare const CARDS_EXTENDED_VERSION: "1.2.2";
export interface CardsExtendedNamespace {
    readonly version: typeof CARDS_VERSION;
    readonly subpath: "@cards/vanilla/extended";
    readonly ready: true;
}
export declare const CARDS_EXTENDED: CardsExtendedNamespace;
export interface AttachTabsOptions {
    initialId?: string | undefined;
    onChange?: ((tabId: string) => void) | undefined;
}
export interface TabsHandle {
    activate(tabId: string): void;
    getActiveId(): string;
    destroy(): void;
}
export declare function attachTabs(root: HTMLElement, opts?: AttachTabsOptions): TabsHandle;
export interface VanillaComboboxOption {
    value: string;
    label: string;
    code?: string | undefined;
    meta?: string | undefined;
    keywords?: readonly string[] | undefined;
    disabled?: boolean | undefined;
}
export interface AttachComboboxOptions {
    options: readonly VanillaComboboxOption[];
    initialValue?: string | undefined;
    emptyText?: string | undefined;
    onSelect?: ((value: string, option: VanillaComboboxOption | null) => void) | undefined;
    document?: Document | undefined;
}
export interface ComboboxHandle {
    open(): void;
    close(): void;
    select(value: string): void;
    clear(): void;
    filter(query: string): number;
    setOptions(options: readonly VanillaComboboxOption[]): void;
    getValue(): string;
    destroy(): void;
}
export declare function attachCombobox(root: HTMLElement, opts: AttachComboboxOptions): ComboboxHandle;
export type VanillaToastVariant = "info" | "success" | "warning" | "danger";
export interface VanillaToastInput {
    id?: string | undefined;
    message: string;
    title?: string | undefined;
    variant?: VanillaToastVariant | undefined;
    durationMs?: number | undefined;
}
export interface ToastManagerOptions {
    container?: HTMLElement | undefined;
    document?: Document | undefined;
    maxVisible?: number | undefined;
    defaultDurationMs?: number | undefined;
    dismissLabel?: string | undefined;
    ariaLabel?: string | undefined;
}
export interface ToastManagerHandle {
    readonly region: HTMLElement;
    push(input: VanillaToastInput): string;
    dismiss(id: string): void;
    clear(): void;
    count(): number;
    destroy(): void;
}
export declare function createToastManager(opts?: ToastManagerOptions): ToastManagerHandle;
//# sourceMappingURL=extended.d.ts.map