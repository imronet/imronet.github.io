import { CARDS_VERSION, normalizeQuery } from "@cards/core";
import { mountMediaCard } from "./media.js";
import { mountCard } from "./render-card.js";
import { mountStreamCard } from "./stream.js";
import { mountTableCard } from "./table.js";
import { append, attr, createCleanupScope, el, qs, qsa, removeNode, resolveDocument, sanitizePlainText, svgIcon, toggleAttr, } from "./dom.js";
export { normalizeQuery };
export { isApplePlatform, isCooperativeZoomModifier, resolveMapZoomHint, } from "@cards/core";
export { attachMapCooperativeZoom } from "./map-zoom.js";
export { attachDropzone } from "./dropzone.js";
export { mountTableCard, renderTableCard } from "./table.js";
export { mountMediaCard, renderMediaCard } from "./media.js";
export { attachComposer, mountStreamCard, renderStreamCard } from "./stream.js";
/** Mount any v1 archetype, either directly or as the card renderer for mountDeck. */
export function mountExtendedCard(target, spec, options = {}) {
    switch (spec.type) {
        case "table": return mountTableCard(target, spec, options);
        case "media": return mountMediaCard(target, spec, options);
        case "stream": return mountStreamCard(target, spec, options);
        default: return mountCard(target, spec, options);
    }
}
export const CARDS_EXTENDED_VERSION = CARDS_VERSION;
export const CARDS_EXTENDED = {
    version: CARDS_VERSION,
    subpath: "@cards/vanilla/extended",
    ready: true,
};
let extendedSeq = 0;
function nextEnabledIndex(disabledFlags, currentIndex, key) {
    const len = disabledFlags.length;
    if (len === 0) {
        return -1;
    }
    const firstEnabled = () => {
        for (let i = 0; i < len; i += 1) {
            if (!disabledFlags[i]) {
                return i;
            }
        }
        return -1;
    };
    const lastEnabled = () => {
        for (let i = len - 1; i >= 0; i -= 1) {
            if (!disabledFlags[i]) {
                return i;
            }
        }
        return -1;
    };
    if (key === "Home") {
        return firstEnabled();
    }
    if (key === "End") {
        return lastEnabled();
    }
    const forward = key === "ArrowDown" || key === "ArrowRight";
    if (currentIndex < 0 || currentIndex >= len) {
        return forward ? firstEnabled() : lastEnabled();
    }
    const delta = forward ? 1 : -1;
    for (let step = 1; step <= len; step += 1) {
        const next = (currentIndex + delta * step + len * 2) % len;
        if (!disabledFlags[next]) {
            return next;
        }
    }
    return -1;
}
function isTabDisabled(tab) {
    return (tab.disabled === true ||
        attr(tab, "aria-disabled") === "true" ||
        tab.hasAttribute("disabled"));
}
export function attachTabs(root, opts = {}) {
    const scope = createCleanupScope();
    const list = qs(root, ".cards-tabs__list");
    if (list && !attr(list, "role")) {
        list.setAttribute("role", "tablist");
    }
    const tabs = qsa(root, ".cards-tabs__tab");
    const panels = qsa(root, ".cards-tabs__panel");
    const groupId = `cards-tabs-${++extendedSeq}`;
    const entries = tabs.map((tab, idx) => {
        const explicitId = attr(tab, "data-cards-tab") ?? tab.id ?? "";
        const controls = attr(tab, "aria-controls");
        const panel = (controls ? panels.find((p) => p.id === controls) : undefined) ??
            (explicitId
                ? panels.find((p) => attr(p, "data-cards-panel") === explicitId || p.id === explicitId)
                : undefined) ??
            panels[idx] ??
            null;
        const tabId = explicitId || (panel ? attr(panel, "data-cards-panel") ?? panel.id : "") || `tab-${idx}`;
        const tabDomId = tab.id || `${groupId}-tab-${idx}`;
        const panelDomId = panel?.id || `${groupId}-panel-${idx}`;
        tab.setAttribute("id", tabDomId);
        tab.setAttribute("role", "tab");
        if (panel) {
            panel.setAttribute("id", panelDomId);
            panel.setAttribute("role", "tabpanel");
            panel.setAttribute("aria-labelledby", tabDomId);
            tab.setAttribute("aria-controls", panelDomId);
        }
        return { id: tabId, tab, panel };
    });
    let activeId = "";
    const applyActive = (nextId, emit, focusTab) => {
        const target = entries.find((entry) => entry.id === nextId);
        if (!target || isTabDisabled(target.tab)) {
            return;
        }
        const changed = activeId !== target.id;
        activeId = target.id;
        for (const entry of entries) {
            const selected = entry.id === activeId;
            entry.tab.setAttribute("aria-selected", String(selected));
            entry.tab.tabIndex = selected ? 0 : -1;
            if (entry.panel) {
                toggleAttr(entry.panel, "hidden", !selected && "");
            }
        }
        if (focusTab) {
            target.tab.focus?.();
        }
        if (emit && changed) {
            opts.onChange?.(activeId);
        }
    };
    entries.forEach((entry, idx) => {
        scope.on(entry.tab, "click", () => {
            applyActive(entry.id, true, false);
        });
        scope.on(entry.tab, "keydown", (event) => {
            const key = event.key;
            if (key !== "ArrowRight" &&
                key !== "ArrowLeft" &&
                key !== "Home" &&
                key !== "End") {
                return;
            }
            event.preventDefault();
            const disabledFlags = entries.map((e) => isTabDisabled(e.tab));
            const nextIdx = nextEnabledIndex(disabledFlags, idx, key);
            const nextEntry = nextIdx >= 0 ? entries[nextIdx] : undefined;
            if (nextEntry) {
                applyActive(nextEntry.id, true, true);
            }
        });
    });
    const preselected = opts.initialId ??
        entries.find((e) => attr(e.tab, "aria-selected") === "true" && !isTabDisabled(e.tab))?.id ??
        entries.find((e) => !isTabDisabled(e.tab))?.id ??
        "";
    if (preselected) {
        applyActive(preselected, false, false);
    }
    return {
        activate: (tabId) => applyActive(tabId, true, false),
        getActiveId: () => activeId,
        destroy: () => scope.dispose(),
    };
}
function matchesOption(opt, normalizedQuery) {
    if (!normalizedQuery) {
        return true;
    }
    if (normalizeQuery(opt.label).includes(normalizedQuery)) {
        return true;
    }
    if (opt.code && normalizeQuery(opt.code).includes(normalizedQuery)) {
        return true;
    }
    if (opt.meta && normalizeQuery(opt.meta).includes(normalizedQuery)) {
        return true;
    }
    if (opt.keywords) {
        for (const kw of opt.keywords) {
            if (normalizeQuery(kw).includes(normalizedQuery)) {
                return true;
            }
        }
    }
    return false;
}
export function attachCombobox(root, opts) {
    const doc = resolveDocument(root, opts.document);
    const scope = createCleanupScope();
    const baseId = `cards-combobox-${++extendedSeq}`;
    let createdControl = false;
    let createdListbox = false;
    let input = qs(root, ".cards-combobox__input");
    if (!input) {
        const control = el(doc, "div", "cards-combobox__control");
        input = el(doc, "input", "cards-combobox__input", { type: "text" });
        append(control, input);
        append(root, control);
        createdControl = true;
    }
    let listbox = qs(root, ".cards-combobox__listbox");
    if (!listbox) {
        listbox = el(doc, "ul", "cards-combobox__listbox", { hidden: "" });
        append(root, listbox);
        createdListbox = true;
    }
    const trigger = qs(root, ".cards-combobox__trigger");
    const inputId = input.id || `${baseId}-input`;
    const listboxId = listbox.id || `${baseId}-listbox`;
    input.setAttribute("id", inputId);
    input.setAttribute("role", "combobox");
    input.setAttribute("autocomplete", "off");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-controls", listboxId);
    input.setAttribute("aria-expanded", "false");
    listbox.setAttribute("id", listboxId);
    listbox.setAttribute("role", "listbox");
    toggleAttr(listbox, "hidden", "");
    let allOptions = [...opts.options];
    let filtered = [...allOptions];
    let selectedValue = opts.initialValue ?? "";
    let isOpen = false;
    let activeIndex = -1;
    let optionScope = createCleanupScope();
    let optionNodes = [];
    const emptyText = sanitizePlainText(opts.emptyText ?? "No matching options");
    const findSelectedOption = () => allOptions.find((o) => o.value === selectedValue) ?? null;
    const syncActiveHighlight = () => {
        for (let i = 0; i < optionNodes.length; i += 1) {
            const node = optionNodes[i];
            if (!node) {
                continue;
            }
            toggleAttr(node, "data-active", i === activeIndex && "true");
        }
        const activeNode = activeIndex >= 0 ? optionNodes[activeIndex] : undefined;
        toggleAttr(input, "aria-activedescendant", isOpen && activeNode ? activeNode.id : false);
    };
    const renderOptions = () => {
        optionScope.dispose();
        optionScope = createCleanupScope();
        optionNodes = [];
        if (filtered.length === 0) {
            const emptyNode = el(doc, "li", "cards-combobox__empty", emptyText, {
                role: "presentation",
            });
            listbox.replaceChildren(emptyNode);
            activeIndex = -1;
            syncActiveHighlight();
            return;
        }
        const nodes = filtered.map((opt, idx) => {
            const optId = `${baseId}-opt-${idx}`;
            const li = el(doc, "li", "cards-combobox__option", {
                id: optId,
                role: "option",
                "aria-selected": String(opt.value === selectedValue),
            });
            if (opt.disabled) {
                li.setAttribute("aria-disabled", "true");
            }
            const labelSpan = el(doc, "span", undefined, sanitizePlainText(opt.label));
            append(li, labelSpan);
            if (opt.code !== undefined || opt.meta !== undefined) {
                const right = el(doc, "span");
                if (opt.code !== undefined) {
                    append(right, el(doc, "span", "cards-combobox__code", sanitizePlainText(opt.code)));
                }
                if (opt.meta !== undefined) {
                    append(right, el(doc, "span", "cards-combobox__meta", sanitizePlainText(opt.meta)));
                }
                append(li, right);
            }
            optionScope.on(li, "click", () => {
                if (!opt.disabled) {
                    commitSelection(opt, true);
                }
            });
            optionScope.on(li, "mouseenter", () => {
                if (!opt.disabled) {
                    activeIndex = idx;
                    syncActiveHighlight();
                }
            });
            return li;
        });
        optionNodes = nodes;
        listbox.replaceChildren(...nodes);
        syncActiveHighlight();
    };
    const setOpen = (next) => {
        if (isOpen === next) {
            return;
        }
        isOpen = next;
        input.setAttribute("aria-expanded", String(next));
        if (trigger) {
            trigger.setAttribute("aria-expanded", String(next));
        }
        toggleAttr(listbox, "hidden", !next && "");
        if (next) {
            const selIdx = filtered.findIndex((o) => o.value === selectedValue && !o.disabled);
            activeIndex =
                selIdx >= 0
                    ? selIdx
                    : nextEnabledIndex(filtered.map((o) => Boolean(o.disabled)), -1, "ArrowDown");
            renderOptions();
        }
        else {
            activeIndex = -1;
            toggleAttr(input, "aria-activedescendant", false);
        }
    };
    const commitSelection = (option, emit) => {
        selectedValue = option?.value ?? "";
        input.value = option?.label ?? "";
        filtered = [...allOptions];
        setOpen(false);
        if (emit) {
            opts.onSelect?.(selectedValue, option);
        }
    };
    const filter = (query) => {
        const q = normalizeQuery(query);
        filtered = q ? allOptions.filter((opt) => matchesOption(opt, q)) : [...allOptions];
        activeIndex = nextEnabledIndex(filtered.map((o) => Boolean(o.disabled)), -1, "ArrowDown");
        renderOptions();
        return filtered.length;
    };
    if (selectedValue) {
        const initOpt = findSelectedOption();
        if (initOpt) {
            input.value = initOpt.label;
        }
    }
    renderOptions();
    scope.on(input, "focus", () => {
        setOpen(true);
    });
    scope.on(input, "input", () => {
        filter(input.value);
        setOpen(true);
    });
    scope.on(input, "keydown", (event) => {
        const ke = event;
        const disabledFlags = filtered.map((o) => Boolean(o.disabled));
        switch (ke.key) {
            case "ArrowDown": {
                ke.preventDefault();
                if (!isOpen) {
                    setOpen(true);
                }
                else {
                    activeIndex = nextEnabledIndex(disabledFlags, activeIndex, "ArrowDown");
                    syncActiveHighlight();
                }
                break;
            }
            case "ArrowUp": {
                ke.preventDefault();
                if (!isOpen) {
                    setOpen(true);
                    activeIndex = nextEnabledIndex(disabledFlags, -1, "ArrowUp");
                    syncActiveHighlight();
                }
                else {
                    activeIndex = nextEnabledIndex(disabledFlags, activeIndex, "ArrowUp");
                    syncActiveHighlight();
                }
                break;
            }
            case "Home": {
                if (isOpen) {
                    ke.preventDefault();
                    activeIndex = nextEnabledIndex(disabledFlags, activeIndex, "Home");
                    syncActiveHighlight();
                }
                break;
            }
            case "End": {
                if (isOpen) {
                    ke.preventDefault();
                    activeIndex = nextEnabledIndex(disabledFlags, activeIndex, "End");
                    syncActiveHighlight();
                }
                break;
            }
            case "Enter": {
                if (isOpen && activeIndex >= 0) {
                    const opt = filtered[activeIndex];
                    if (opt && !opt.disabled) {
                        ke.preventDefault();
                        commitSelection(opt, true);
                    }
                }
                break;
            }
            case "Escape": {
                if (isOpen) {
                    ke.preventDefault();
                    const current = findSelectedOption();
                    input.value = current?.label ?? "";
                    filtered = [...allOptions];
                    setOpen(false);
                }
                break;
            }
            default:
                break;
        }
    });
    if (trigger) {
        scope.on(trigger, "click", () => {
            setOpen(!isOpen);
            input.focus?.();
        });
    }
    scope.on(doc, "pointerdown", (event) => {
        if (!isOpen) {
            return;
        }
        const target = event.target;
        if (target && target !== root && !root.contains?.(target)) {
            const current = findSelectedOption();
            input.value = current?.label ?? "";
            filtered = [...allOptions];
            setOpen(false);
        }
    });
    return {
        open: () => setOpen(true),
        close: () => setOpen(false),
        select: (value) => {
            const match = allOptions.find((o) => o.value === value && !o.disabled) ?? null;
            commitSelection(match, true);
        },
        clear: () => {
            commitSelection(null, true);
        },
        filter,
        setOptions: (nextOptions) => {
            allOptions = [...nextOptions];
            filtered = [...allOptions];
            renderOptions();
        },
        getValue: () => selectedValue,
        destroy: () => {
            optionScope.dispose();
            scope.dispose();
            toggleAttr(input, "aria-activedescendant", false);
            if (createdListbox && listbox) {
                removeNode(listbox);
            }
            else if (listbox) {
                listbox.replaceChildren();
            }
            if (createdControl && input?.parentNode) {
                removeNode(input.parentNode);
            }
        },
    };
}
export function createToastManager(opts = {}) {
    const doc = resolveDocument(opts.container, opts.document);
    const host = opts.container ?? doc.body;
    const maxVisible = Math.max(1, Math.trunc(opts.maxVisible ?? 5));
    const defaultDurationMs = opts.defaultDurationMs ?? 5000;
    const dismissLabel = sanitizePlainText(opts.dismissLabel ?? "Dismiss notification");
    const region = el(doc, "div", "cards-toast-region", {
        role: "region",
        "aria-label": sanitizePlainText(opts.ariaLabel ?? "Notifications"),
    });
    append(host, region);
    const records = new Map();
    const order = [];
    let destroyed = false;
    const stopTimer = (record) => {
        if (record.timer !== null) {
            clearTimeout(record.timer);
            record.timer = null;
        }
    };
    const removeRecord = (id) => {
        const record = records.get(id);
        if (!record) {
            return;
        }
        stopTimer(record);
        record.scope.dispose();
        removeNode(record.node);
        records.delete(id);
        const idx = order.indexOf(id);
        if (idx >= 0) {
            order.splice(idx, 1);
        }
    };
    const scheduleRecord = (record, ms) => {
        stopTimer(record);
        if (!Number.isFinite(ms) || ms <= 0) {
            return;
        }
        record.remainingMs = ms;
        record.startedAt = Date.now();
        record.paused = false;
        record.timer = setTimeout(() => {
            record.timer = null;
            removeRecord(record.id);
        }, ms);
    };
    const push = (input) => {
        if (destroyed) {
            return "";
        }
        const id = input.id ?? `cards-toast-${++extendedSeq}`;
        if (records.has(id)) {
            removeRecord(id);
        }
        while (order.length >= maxVisible) {
            const oldest = order[0];
            if (!oldest) {
                break;
            }
            removeRecord(oldest);
        }
        const variant = input.variant ?? "info";
        const isDanger = variant === "danger";
        const toastNode = el(doc, "div", `cards-toast cards-toast--${variant}`, {
            role: isDanger ? "alert" : "status",
            "aria-live": isDanger ? "assertive" : "polite",
            "aria-atomic": "true",
            "data-cards-toast-id": id,
        });
        const body = el(doc, "div", "cards-toast__body");
        if (input.title !== undefined) {
            append(body, el(doc, "p", "cards-callout__kicker", sanitizePlainText(input.title)));
        }
        append(body, el(doc, "span", undefined, sanitizePlainText(input.message)));
        const dismissBtn = append(el(doc, "button", "cards-toast__dismiss", { "aria-label": dismissLabel }), svgIcon(doc, "close"));
        append(toastNode, body, dismissBtn);
        append(region, toastNode);
        const toastScope = createCleanupScope();
        const durationMs = input.durationMs ?? defaultDurationMs;
        const record = {
            id,
            node: toastNode,
            scope: toastScope,
            timer: null,
            remainingMs: durationMs,
            startedAt: Date.now(),
            paused: false,
        };
        const pause = () => {
            if (record.paused || record.timer === null) {
                return;
            }
            stopTimer(record);
            record.remainingMs = Math.max(0, record.remainingMs - (Date.now() - record.startedAt));
            record.paused = true;
        };
        const resume = () => {
            if (!record.paused) {
                return;
            }
            if (record.remainingMs <= 0) {
                removeRecord(id);
                return;
            }
            scheduleRecord(record, record.remainingMs);
        };
        toastScope.on(dismissBtn, "click", () => removeRecord(id));
        toastScope.on(toastNode, "mouseenter", pause);
        toastScope.on(toastNode, "mouseleave", resume);
        toastScope.on(toastNode, "focusin", pause);
        toastScope.on(toastNode, "focusout", resume);
        records.set(id, record);
        order.push(id);
        scheduleRecord(record, durationMs);
        return id;
    };
    const clear = () => {
        for (const id of [...order]) {
            removeRecord(id);
        }
    };
    return {
        region,
        push,
        dismiss: removeRecord,
        clear,
        count: () => records.size,
        destroy: () => {
            destroyed = true;
            clear();
            removeNode(region);
        },
    };
}
//# sourceMappingURL=extended.js.map