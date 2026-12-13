import type { CooperativeZoomMapAdapter, LocalizedText } from "@cards/core";
export interface AttachMapCooperativeZoomOptions {
    map?: CooperativeZoomMapAdapter | undefined;
    locale?: string | undefined;
    isMac?: boolean | undefined;
    platform?: string | undefined;
    hintText?: LocalizedText | undefined;
    hintDurationMs?: number | undefined;
    document?: Document | undefined;
    window?: EventTarget | undefined;
    preventBrowserZoom?: boolean | undefined;
    onZoomEnabledChange?: ((enabled: boolean) => void) | undefined;
    onWheelZoom?: ((event: WheelEvent) => void) | undefined;
    onBlockedWheel?: ((event: WheelEvent) => void) | undefined;
}
export interface MapCooperativeZoomHandle {
    readonly hintElement: HTMLElement;
    isZoomEnabled(): boolean;
    isHintVisible(): boolean;
    getHintText(): string;
    setLocale(locale: string): void;
    showHint(): void;
    hideHint(): void;
    destroy(): void;
}
export declare function attachMapCooperativeZoom(root: HTMLElement, options?: AttachMapCooperativeZoomOptions): MapCooperativeZoomHandle;
//# sourceMappingURL=map-zoom.d.ts.map