import { resolveLocalizedText, sanitizePlainText, sanitizeUrl, } from "@cards/core";
const SVG_NS = "http://www.w3.org/2000/svg";
const HTTP_URL_RE = /^https?:\/\//i;
const ICON_PATHS = {
    chevron: "M4 6l4 4 4-4",
    plus: "M3 8h10M8 3v10",
    close: "M3.5 3.5l9 9M12.5 3.5l-9 9",
    external: "M6 3h7v7M13 3L3.5 12.5",
};
export function createCleanupScope() {
    const cleanups = [];
    return {
        on(target, type, listener) {
            target.addEventListener(type, listener);
            cleanups.push(() => target.removeEventListener(type, listener));
        },
        add(cleanup) {
            cleanups.push(cleanup);
        },
        dispose() {
            for (let i = cleanups.length - 1; i >= 0; i -= 1) {
                cleanups[i]?.();
            }
            cleanups.length = 0;
        },
    };
}
export function resolveDocument(target, explicitDoc) {
    const doc = explicitDoc ?? target?.ownerDocument ?? globalThis.document;
    if (!doc) {
        throw new Error("Document required");
    }
    return doc;
}
export function toggleAttr(node, name, value) {
    if (value === false || value === null || value === undefined) {
        node.removeAttribute(name);
    }
    else {
        node.setAttribute(name, value);
    }
}
export function setAttrs(node, attrs) {
    for (const [k, v] of Object.entries(attrs)) {
        if (v !== undefined) {
            node.setAttribute(k, v);
        }
    }
}
export function el(doc, tag, className, textOrAttrs, attrs) {
    const node = doc.createElement(tag);
    if (tag === "button") {
        node.type = "button";
    }
    if (className) {
        node.className = className;
    }
    if (typeof textOrAttrs === "string") {
        node.textContent = textOrAttrs;
    }
    else if (textOrAttrs) {
        setAttrs(node, textOrAttrs);
    }
    if (attrs) {
        setAttrs(node, attrs);
    }
    return node;
}
export function append(parent, ...children) {
    for (const child of children) {
        if (child) {
            parent.appendChild(child);
        }
    }
    return parent;
}
export function svgIcon(doc, kind) {
    const svg = doc.createElementNS(SVG_NS, "svg");
    setAttrs(svg, { viewBox: "0 0 16 16", "aria-hidden": "true", focusable: "false" });
    const path = doc.createElementNS(SVG_NS, "path");
    path.setAttribute("d", ICON_PATHS[kind]);
    svg.appendChild(path);
    return svg;
}
export { sanitizePlainText, sanitizeUrl } from "@cards/core";
export const textOf = (value, locale, fallbackLocale) => sanitizePlainText(resolveLocalizedText(value, locale, fallbackLocale));
export const safeUrl = (raw, context) => (raw === undefined ? null : sanitizeUrl(raw, context));
export function setSafeLinkHref(anchor, safeHref) {
    anchor.setAttribute("href", safeHref);
    const ext = HTTP_URL_RE.test(safeHref);
    toggleAttr(anchor, "target", ext ? "_blank" : false);
    toggleAttr(anchor, "rel", ext ? "noopener noreferrer" : false);
}
export const resolveSlotMount = (slots, cardId, slotKey, declaredId) => slots &&
    ((declaredId ? slots[`${cardId}:${declaredId}`] : undefined) ??
        slots[`${cardId}:${slotKey}`] ??
        (declaredId ? slots[declaredId] : undefined) ??
        slots[slotKey]);
export function mountSlotInto(scope, container, slotMount) {
    if (typeof slotMount === "function") {
        const cleanup = slotMount(container);
        if (typeof cleanup === "function") {
            scope.add(cleanup);
        }
    }
    else {
        container.appendChild(slotMount);
    }
}
export const removeNode = (node) => {
    node.parentNode?.removeChild(node);
};
export const attr = (node, name) => node.getAttribute(name);
export const qs = (root, sel) => root.querySelector(sel);
export const qsa = (root, sel) => Array.from(root.querySelectorAll(sel));
export function findCard(root, id) {
    for (const node of [root, ...qsa(root, "[data-cards-card-id]"), ...qsa(root, "[id]")]) {
        if (attr(node, "data-cards-card-id") === id || node.id === id) {
            return node;
        }
    }
    return null;
}
export function setCardCollapsed(card, collapsed, auto = false) {
    toggleAttr(card, "data-cards-collapsed", collapsed && "true");
    toggleAttr(card, "data-cards-auto-collapsed", collapsed && auto && "true");
    const section = qs(card, ".cards-card__collapsible");
    if (section) {
        section.inert = collapsed;
    }
    qs(card, ".cards-card__collapse")?.setAttribute("aria-expanded", String(!collapsed));
}
export function replaceNode(target, current, next) {
    if (current.parentNode) {
        current.parentNode.replaceChild(next, current);
    }
    else {
        target.appendChild(next);
    }
}
//# sourceMappingURL=dom.js.map