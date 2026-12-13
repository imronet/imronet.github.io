import type { LocalizedText } from "./types.js";
export interface CooperativeZoomModifierEvent {
    readonly ctrlKey?: boolean | undefined;
    readonly metaKey?: boolean | undefined;
}
export interface CooperativeZoomMapAdapter {
    scrollWheelZoom?: {
        enable(): void;
        disable(): void;
        enabled?(): boolean;
    } | undefined;
    scrollZoom?: {
        enable(): void;
        disable(): void;
        isEnabled?(): boolean;
    } | undefined;
}
export interface MapZoomHintOptions {
    locale?: string | undefined;
    isMac?: boolean | undefined;
    platform?: string | undefined;
    hintText?: LocalizedText | undefined;
}
export declare function isApplePlatform(platform?: string): boolean;
export declare function isCooperativeZoomModifier(event: CooperativeZoomModifierEvent): boolean;
export declare function resolveMapZoomHint(options?: MapZoomHintOptions): string;
//# sourceMappingURL=map-zoom.d.ts.map