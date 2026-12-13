import type { CardPriority } from "./types.js";
export interface AutoCollapseItem {
    id: string;
    priority: CardPriority;
    height: number;
    collapsedHeight: number;
    collapsed: boolean;
    userPinned?: boolean;
}
export interface AutoCollapsePlan {
    collapseIds: string[];
    expandIds: string[];
}
export interface AutoCollapseChangeEvent {
    cardId: string;
    collapsed: boolean;
    reason: "auto-fit" | "auto-restore";
}
export declare function computeAutoCollapsePlan(items: readonly AutoCollapseItem[], availableHeight: number, gap: number, hysteresisPx?: number): AutoCollapsePlan;
//# sourceMappingURL=auto-collapse.d.ts.map