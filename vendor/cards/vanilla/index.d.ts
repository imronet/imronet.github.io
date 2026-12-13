export { CARDS_VERSION } from "@cards/core";
export { mountCard } from "./render-card.js";
export { mountDeck } from "./render-deck.js";
export { createOverlayController } from "./primitives/overlay.js";
export { attachScrollSpy } from "./primitives/scroll-spy.js";
export { attachAutoCollapse, computeAutoCollapsePlan, } from "./primitives/auto-collapse.js";
export { attachListFilter, attachTooltip, createCardsPreferences, } from "./primitives/controls.js";
export type { CardActionEvent, MountCardOptions, MountDeckOptions, MountedCardHandle, MountedDeckHandle, SlotCleanup, SlotMount, SlotMountFn, } from "./types.js";
export type { LightboxItem, OpenCardOptions, OverlayController, OverlayControllerOptions, } from "./primitives/overlay.js";
export type { ScrollSpyHandle, ScrollSpyOptions, } from "./primitives/scroll-spy.js";
export type { AttachAutoCollapseOptions, AutoCollapseChangeEvent, AutoCollapseHandle, AutoCollapseItem, AutoCollapsePlan, CardPriority, } from "./primitives/auto-collapse.js";
export type { CardsPreferences, CardsPreferencesHandle, CardsPreferencesOptions, ListFilterHandle, ListFilterOptions, TooltipHandle, TooltipOptions, } from "./primitives/controls.js";
//# sourceMappingURL=index.d.ts.map