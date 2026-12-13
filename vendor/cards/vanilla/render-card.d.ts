import type { CardSpec } from "@cards/core";
import type { CleanupScope } from "./dom.js";
import type { MountCardOptions, MountedCardHandle } from "./types.js";
export declare function renderCardElement(doc: Document, spec: CardSpec, opts: MountCardOptions, scope: CleanupScope, renderExtended?: (root: HTMLElement) => HTMLElement): HTMLElement;
export declare function mountCard(target: HTMLElement, spec: CardSpec, opts?: MountCardOptions): MountedCardHandle;
//# sourceMappingURL=render-card.d.ts.map