import { assertDeckSpec } from "@cards/core";
import { append, el, removeNode, replaceNode, resolveDocument } from "./dom.js";
import { mountCard } from "./render-card.js";
function renderDeckElement(doc, deckSpec, opts) {
    const root = el(doc, "div", "cards-deck", {
        "data-cards-deck-id": deckSpec.id,
        "data-cards-canvas": deckSpec.canvas,
        "data-cards-theme": deckSpec.theme,
        "data-cards-accent": deckSpec.accent,
        "data-cards-density": deckSpec.density,
    });
    const childOpts = { ...opts, validate: false, document: doc };
    const locale = opts.locale ?? deckSpec.locale;
    if (locale !== undefined) {
        childOpts.locale = locale;
    }
    const fallback = opts.fallbackLocale ?? deckSpec.fallbackLocale;
    if (fallback !== undefined) {
        childOpts.fallbackLocale = fallback;
    }
    const children = [];
    const mountChild = opts.mountCard ?? mountCard;
    const mountInto = (container, cards, secondaryRail = false) => {
        for (const card of cards) {
            const handle = mountChild(container, card, childOpts);
            if (secondaryRail) {
                const isScrollableList = card.type === "list" && card.scrollable !== false;
                handle.element.classList.add(isScrollableList ? "cards-stack__fill" : "cards-stack__fit");
            }
            children.push(handle);
        }
    };
    if (deckSpec.layout === "workspace-65-35") {
        const ws = el(doc, "div", "cards-workspace");
        const primary = el(doc, "div", "cards-workspace__primary cards-stack");
        const secondary = el(doc, "aside", "cards-workspace__secondary cards-stack");
        mountInto(primary, deckSpec.zones.primary, false);
        mountInto(secondary, deckSpec.zones.secondary, true);
        append(ws, primary, secondary);
        append(root, ws);
    }
    else if (deckSpec.layout === "bento") {
        const dense = deckSpec.packing !== "standard";
        const bento = el(doc, "div", dense ? "cards-bento cards-bento--dense" : "cards-bento", {
            "data-cards-packing": dense ? "dense" : undefined,
            "data-cards-cols": deckSpec.columns !== undefined ? String(deckSpec.columns) : undefined,
        });
        mountInto(bento, deckSpec.cards, false);
        append(root, bento);
    }
    else {
        const stack = el(doc, "div", "cards-stack");
        mountInto(stack, deckSpec.cards, false);
        append(root, stack);
    }
    return { root, children };
}
export function mountDeck(target, deckSpec, opts = {}) {
    let currentOpts = { ...opts };
    let state = null;
    const destroyChildren = () => {
        state?.children.forEach((c) => c.destroy());
        if (state) {
            state.children.length = 0;
        }
    };
    const mount = (nextSpec, nextOpts) => {
        if (nextOpts.validate !== false) {
            assertDeckSpec(nextSpec);
        }
        const doc = resolveDocument(target, nextOpts.document);
        const prev = state?.root ?? null;
        destroyChildren();
        const nextState = renderDeckElement(doc, nextSpec, nextOpts);
        if (prev) {
            replaceNode(target, prev, nextState.root);
        }
        else {
            append(target, nextState.root);
        }
        currentOpts = nextOpts;
        state = nextState;
    };
    mount(deckSpec, currentOpts);
    return {
        get element() {
            return state.root;
        },
        update(nextSpec, nextOpts) {
            mount(nextSpec, nextOpts ? { ...currentOpts, ...nextOpts } : currentOpts);
        },
        destroy() {
            destroyChildren();
            if (state) {
                removeNode(state.root);
            }
        },
    };
}
//# sourceMappingURL=render-deck.js.map