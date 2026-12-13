import { computeAutoCollapsePlan } from "@cards/core";
import type { AutoCollapseChangeEvent, AutoCollapseItem, AutoCollapsePlan, CardPriority } from "@cards/core";
export { computeAutoCollapsePlan };
export type { AutoCollapseChangeEvent, AutoCollapseItem, AutoCollapsePlan, CardPriority, };
export interface AttachAutoCollapseOptions {
    activeOnlyInViewport?: boolean;
    gap?: number;
    hysteresisPx?: number;
    onAutoChange?: (event: AutoCollapseChangeEvent) => void;
    window?: Window;
}
export interface AutoCollapseHandle {
    evaluate(): void;
    resetUserPins(): void;
    destroy(): void;
}
export declare function attachAutoCollapse(container: HTMLElement, opts?: AttachAutoCollapseOptions): AutoCollapseHandle;
//# sourceMappingURL=auto-collapse.d.ts.map