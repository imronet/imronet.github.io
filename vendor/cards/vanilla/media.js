import { assertCardSpec } from "@cards/core";
import { append, createCleanupScope, el, removeNode, resolveDocument, safeUrl, setAttrs, setSafeLinkHref, textOf } from "./dom.js";
import { renderCardElement } from "./render-card.js";
const coverShapes = {
    "1:1": "square",
    "2:3": "poster",
    "16:9": "wide",
};
const playbackPaths = {
    idle: "M5 3l8 5-8 5z",
    loading: "M3 8a5 5 0 1 1 5 5",
    playing: "M6 3v10m4-10v10",
};
function buildMediaCard(doc, spec, options, scope, playbackControls) {
    if (options.validate !== false) {
        assertCardSpec(spec);
    }
    const t = (value) => textOf(value, options.locale, options.fallbackLocale);
    const es = (options.locale ?? options.fallbackLocale)?.trim().toLowerCase().startsWith("es") === true;
    const disabled = spec.state === "disabled";
    const coverClass = "cards-media__cover cards-media__cover--" + coverShapes[spec.aspectRatio ?? "1:1"];
    const element = renderCardElement(doc, spec, options, scope, () => {
        const list = el(doc, "ul", "cards-media__items", { role: "list" });
        const items = spec.maxItems === undefined ? spec.items : spec.items.slice(0, spec.maxItems);
        for (const item of items) {
            const title = t(item.title);
            const cover = el(doc, "div", coverClass);
            const src = safeUrl(item.coverUrl, "media");
            if (src) {
                append(cover, el(doc, "img", undefined, {
                    src, alt: item.coverAlt === undefined ? "" : t(item.coverAlt), loading: "lazy",
                }));
            }
            const info = append(el(doc, "div", "cards-media__info"), el(doc, "p", "cards-media__title", title), item.subtitle !== undefined && el(doc, "p", "cards-media__subtitle", t(item.subtitle)), item.meta !== undefined && el(doc, "p", "cards-media__meta", t(item.meta)), item.badge && el(doc, "span", "cards-card__badge cards-media__badge", t(item.badge.label), {
                "data-cards-status": item.badge.variant,
            }));
            const actions = el(doc, "div", "cards-media__actions");
            if (item.playable) {
                const play = el(doc, "button", "cards-media__play", {
                    "aria-label": (es ? "Reproducir " : "Play ") + title,
                });
                const ns = "http://www.w3.org/2000/svg";
                const svg = doc.createElementNS(ns, "svg");
                setAttrs(svg, { viewBox: "0 0 16 16", "aria-hidden": "true", focusable: "false" });
                const path = doc.createElementNS(ns, "path");
                const setPlayback = (state) => {
                    setAttrs(play, {
                        "data-cards-playback": state,
                        "aria-pressed": String(state === "playing"),
                        "aria-busy": state === "loading" ? "true" : undefined,
                    });
                    if (state !== "loading")
                        play.removeAttribute("aria-busy");
                    play.disabled = disabled || state === "loading" || !options.onPlayToggle;
                    path.setAttribute("d", playbackPaths[state]);
                };
                setPlayback(item.playbackState ?? "idle");
                playbackControls?.set(item.id, setPlayback);
                append(actions, append(play, append(svg, path)));
                if (!disabled && options.onPlayToggle) {
                    scope.on(play, "click", () => {
                        if (!play.disabled)
                            options.onPlayToggle?.(item);
                    });
                }
            }
            const href = disabled ? null : safeUrl(item.externalUrl, "link");
            const actionLabel = item.actionLabel === undefined
                ? (href ? (es ? "Abrir" : "Open") : (es ? "Detalles" : "Details"))
                : t(item.actionLabel);
            const actionAttrs = { "aria-label": item.actionLabel === undefined ? actionLabel + " " + title : undefined };
            if (href) {
                const link = el(doc, "a", "cards-media__action", actionLabel, actionAttrs);
                setSafeLinkHref(link, href);
                append(actions, link);
            }
            else if (item.actionId !== undefined || item.actionLabel !== undefined) {
                const action = el(doc, "button", "cards-media__action", actionLabel, actionAttrs);
                action.disabled = disabled || !options.onItemAction;
                if (!disabled && options.onItemAction) {
                    scope.on(action, "click", () => options.onItemAction?.(item));
                }
                append(actions, action);
            }
            append(list, append(el(doc, "li", "cards-media__item"), cover, info, actions));
        }
        return list;
    });
    element.classList.add("cards-media--" + (spec.variant ?? "grid-2x2"));
    return element;
}
export function renderMediaCard(spec, options = {}) {
    const scope = createCleanupScope();
    try {
        return buildMediaCard(resolveDocument(null, options.document), spec, options, scope);
    }
    finally {
        scope.dispose();
    }
}
export function mountMediaCard(target, spec, options = {}) {
    const scope = createCleanupScope();
    const playbackControls = new Map();
    try {
        const element = buildMediaCard(resolveDocument(target, options.document), spec, options, scope, playbackControls);
        append(target, element);
        return {
            element,
            setPlaybackState: (itemId, state) => playbackControls.get(itemId)?.(state),
            destroy() {
                scope.dispose();
                playbackControls.clear();
                removeNode(element);
            },
        };
    }
    catch (error) {
        scope.dispose();
        throw error;
    }
}
//# sourceMappingURL=media.js.map