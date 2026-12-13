import type { CardActionEvent } from "../types.js";
export interface LightboxItem {
    src: string;
    alt: string;
    title?: string;
    caption?: string;
    meta?: string;
}
export interface OverlayControllerOptions {
    backgroundRoot?: HTMLElement;
    document?: Document;
}
export interface OpenCardOptions {
    title?: string;
}
export interface OverlayController {
    openCard(sourceEl: HTMLElement, trigger?: HTMLElement, opts?: OpenCardOptions): void;
    openLightbox(items: readonly LightboxItem[], startIndex: number, trigger?: HTMLElement): void;
    handleAction(event: CardActionEvent, root: HTMLElement): boolean;
    close(): void;
    isOpen(): boolean;
    destroy(): void;
}
export declare function createOverlayController(opts?: OverlayControllerOptions): OverlayController;
//# sourceMappingURL=overlay.d.ts.map