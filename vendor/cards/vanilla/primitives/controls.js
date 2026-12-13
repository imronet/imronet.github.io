import { normalizeQuery } from "@cards/core";
import { append, attr, createCleanupScope, el, qs, qsa, removeNode, resolveDocument, sanitizePlainText, toggleAttr, } from "../dom.js";
let tipSeq = 0;
export function attachTooltip(trigger, text, opts = {}) {
    const doc = resolveDocument(trigger, opts.document);
    const scope = createCleanupScope();
    const id = opts.id ?? `cards-tooltip-${++tipSeq}`;
    const tip = el(doc, "span", "cards-tooltip", sanitizePlainText(text), {
        id,
        role: "tooltip",
        hidden: "",
    });
    append(doc.body, tip);
    let open = false;
    let pinned = false;
    let touch = false;
    const setOpen = (next) => {
        if (!next) {
            pinned = false;
        }
        if (open === next) {
            return;
        }
        open = next;
        toggleAttr(tip, "hidden", !next && "");
        toggleAttr(tip, "data-open", next && "true");
        const list = (attr(trigger, "aria-describedby") ?? "")
            .split(/\s+/)
            .filter((t) => t && t !== id);
        if (next) {
            list.push(id);
        }
        toggleAttr(trigger, "aria-describedby", list.join(" ") || false);
        const r = next ? trigger.getBoundingClientRect?.() : null;
        if (r && (r.width || r.height)) {
            const w = doc.defaultView;
            tip.style.setProperty("left", `${Math.max(8, Math.min(r.left, (w?.innerWidth || 1024) - 240)) | 0}px`);
            tip.style.setProperty("top", `${(r.bottom + 54 <= (w?.innerHeight || 768) ? r.bottom + 6 : Math.max(8, r.top - 48)) | 0}px`);
        }
    };
    const on = scope.on;
    on(trigger, "pointerdown", (e) => (touch = e.pointerType === "touch"));
    on(trigger, "mouseenter", () => !touch && setOpen(true));
    on(trigger, "focus", () => setOpen(true));
    on(trigger, "mouseleave", () => !pinned && setOpen(false));
    on(trigger, "blur", () => !pinned && setOpen(false));
    on(trigger, "click", () => {
        pinned = !(open && pinned);
        setOpen(pinned);
    });
    on(doc, "keydown", (e) => e.key === "Escape" && setOpen(false));
    on(doc, "pointerdown", (e) => {
        const t = e.target;
        if (open && t !== trigger && t !== tip && !trigger.contains?.(t) && !tip.contains?.(t)) {
            setOpen(false);
        }
    });
    return {
        show: () => setOpen(true),
        hide: () => setOpen(false),
        destroy: () => {
            setOpen(false);
            removeNode(tip);
            scope.dispose();
        },
    };
}
export function attachListFilter(listCard, input, opts = {}) {
    const doc = resolveDocument(listCard);
    const scope = createCleanupScope();
    const host = qs(listCard, ".cards-list__items");
    const empty = el(doc, host ? "li" : "p", "cards-list__empty", sanitizePlainText(opts.emptyText ?? "No matching items."), { role: "status", hidden: "" });
    append(host ?? listCard, empty);
    const filter = (query) => {
        const q = normalizeQuery(query);
        const rows = qsa(listCard, ".cards-list__row");
        let visible = 0;
        for (const row of rows) {
            const ok = !q || normalizeQuery(row.textContent ?? "").includes(q);
            toggleAttr(row, "hidden", !ok && "");
            if (ok) {
                visible += 1;
            }
        }
        toggleAttr(empty, "hidden", !(visible === 0 && rows.length > 0 && q) && "");
        opts.onFilter?.(visible, rows.length);
        return visible;
    };
    const clear = () => {
        input.value = "";
        filter("");
    };
    scope.on(input, "input", () => filter(input.value));
    scope.on(input, "keydown", (e) => e.key === "Escape" && input.value && clear());
    return {
        filter,
        clear,
        destroy: () => {
            for (const r of qsa(listCard, ".cards-list__row")) {
                r.removeAttribute("hidden");
            }
            removeNode(empty);
            scope.dispose();
        },
    };
}
const PREFS = [
    ["theme", "dark", "light"],
    ["accent", "signal", "transit", "monochrome"],
    ["density", "comfortable", "compact"],
    ["canvas", "fluid", "viewport", "contained"],
];
export function createCardsPreferences(root, opts = {}) {
    const key = opts.storageKey ?? "cards.preferences";
    const safe = (fn) => {
        try {
            return fn();
        }
        catch {
            return undefined;
        }
    };
    const storage = opts.storage ?? safe(() => globalThis.localStorage);
    const merge = (raw, base) => {
        const out = {};
        for (const [k, ...allowed] of PREFS) {
            const val = raw[k];
            out[k] = typeof val === "string" && allowed.includes(val) ? val : base ? base[k] : allowed[0];
        }
        return out;
    };
    const defaults = merge(opts.defaults ?? {});
    const parsed = safe(() => JSON.parse(storage?.getItem(key) || "null"));
    let current = defaults;
    const commit = (next, write) => {
        current = next;
        for (const [k] of PREFS) {
            root.setAttribute(`data-cards-${k}`, current[k]);
        }
        if (write > 0) {
            safe(() => storage?.setItem(key, JSON.stringify(current)));
        }
        else if (write < 0) {
            safe(() => storage?.removeItem(key));
        }
        return { ...current };
    };
    commit(merge(parsed && typeof parsed === "object" ? parsed : {}, defaults), 0);
    return {
        get: () => ({ ...current }),
        set: (partial) => commit(merge(partial, current), 1),
        reset: () => commit({ ...defaults }, -1),
    };
}
//# sourceMappingURL=controls.js.map