import type { CardSpec, DeckSpec } from "@cards/core";
export type SlotCleanup = () => void;
export type SlotMountFn = (container: HTMLElement) => void | SlotCleanup;
export type SlotMount = Node | SlotMountFn;
export type CardActionEvent = {
    type: "card-action";
    cardId: string;
    actionId: string;
} | {
    type: "collapse-toggle";
    cardId: string;
    collapsed: boolean;
} | {
    type: "expand-request";
    cardId: string;
    trigger: HTMLElement;
} | {
    type: "list-select";
    cardId: string;
    itemId: string;
    actionId?: string;
} | {
    type: "choice-change";
    cardId: string;
    groupId: string;
    value: string;
} | {
    type: "field-input";
    cardId: string;
    fieldId: string;
    value: string;
} | {
    type: "gallery-open";
    cardId: string;
    itemId: string;
    index: number;
    trigger: HTMLElement;
} | {
    type: "waypoint-select";
    cardId: string;
    waypointId: string;
    lat: number;
    lng: number;
} | {
    type: "calendar-select";
    cardId: string;
    date: string;
    actionId?: string;
};
export interface MountCardOptions {
    locale?: string;
    fallbackLocale?: string;
    slots?: Record<string, SlotMount>;
    onAction?: (event: CardActionEvent) => void;
    validate?: boolean;
    document?: Document;
}
export interface MountDeckOptions extends MountCardOptions {
    /** Supply a renderer for decks that include archetypes from the extended subpath. */
    mountCard?: (target: HTMLElement, spec: CardSpec, options: MountCardOptions) => Pick<MountedCardHandle, "element" | "destroy">;
}
export interface MountedCardHandle {
    readonly element: HTMLElement;
    update(nextSpec: CardSpec, nextOpts?: Partial<MountCardOptions>): void;
    destroy(): void;
}
export interface MountedDeckHandle {
    readonly element: HTMLElement;
    update(nextSpec: DeckSpec, nextOpts?: Partial<MountDeckOptions>): void;
    destroy(): void;
}
//# sourceMappingURL=types.d.ts.map