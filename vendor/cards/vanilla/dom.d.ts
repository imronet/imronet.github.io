import type { LocalizedText, UrlSanitizationContext } from "@cards/core";
import type { SlotMount } from "./types.js";
declare const ICON_PATHS: {
    readonly chevron: "M4 6l4 4 4-4";
    readonly plus: "M3 8h10M8 3v10";
    readonly close: "M3.5 3.5l9 9M12.5 3.5l-9 9";
    readonly external: "M6 3h7v7M13 3L3.5 12.5";
};
export type AttrMap = Record<string, string | undefined>;
export interface CleanupScope {
    on<K extends keyof HTMLElementEventMap>(target: EventTarget, type: K, listener: (event: HTMLElementEventMap[K]) => void): void;
    on(target: EventTarget, type: string, listener: EventListener): void;
    add(cleanup: () => void): void;
    dispose(): void;
}
export declare function createCleanupScope(): CleanupScope;
export declare function resolveDocument(target?: HTMLElement | null, explicitDoc?: Document): Document;
export declare function toggleAttr(node: Element, name: string, value: string | false | null | undefined): void;
export declare function setAttrs(node: Element, attrs: AttrMap): void;
export declare function el<K extends keyof HTMLElementTagNameMap>(doc: Document, tag: K, className?: string, textOrAttrs?: string | AttrMap, attrs?: AttrMap): HTMLElementTagNameMap[K];
export declare function append<T extends Node>(parent: T, ...children: ReadonlyArray<Node | null | undefined | false>): T;
export declare function svgIcon(doc: Document, kind: keyof typeof ICON_PATHS): SVGSVGElement;
export { sanitizePlainText, sanitizeUrl } from "@cards/core";
export declare const textOf: (value: LocalizedText, locale?: string, fallbackLocale?: string) => string;
export declare const safeUrl: (raw: string | undefined, context: UrlSanitizationContext) => string | null;
export declare function setSafeLinkHref(anchor: HTMLAnchorElement, safeHref: string): void;
export declare const resolveSlotMount: (slots: Record<string, SlotMount> | undefined, cardId: string, slotKey: string, declaredId?: string) => SlotMount | undefined;
export declare function mountSlotInto(scope: CleanupScope, container: HTMLElement, slotMount: SlotMount): void;
export declare const removeNode: (node: HTMLElement) => void;
export declare const attr: (node: Element, name: string) => string | null;
export declare const qs: (root: ParentNode, sel: string) => HTMLElement | null;
export declare const qsa: (root: ParentNode, sel: string) => HTMLElement[];
export declare function findCard(root: HTMLElement, id: string): HTMLElement | null;
export declare function setCardCollapsed(card: HTMLElement, collapsed: boolean, auto?: boolean): void;
export declare function replaceNode(target: HTMLElement, current: HTMLElement, next: HTMLElement): void;
//# sourceMappingURL=dom.d.ts.map