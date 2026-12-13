import { assertCardSpec } from "@cards/core";
import { append, attr, createCleanupScope, el, mountSlotInto, removeNode, replaceNode, resolveDocument, resolveSlotMount, safeUrl, sanitizePlainText, setAttrs, setCardCollapsed, setSafeLinkHref, svgIcon, textOf, } from "./dom.js";
const WEEKDAYS_EN = "SUN,MON,TUE,WED,THU,FRI,SAT".split(",");
const WEEKDAYS_ES = "DOM,LUN,MAR,MIE,JUE,VIE,SAB".split(",");
const isSpanish = (locale) => typeof locale === "string" && locale.trim().toLowerCase().startsWith("es");
const statusAttr = (variant) => variant && variant !== "neutral" ? { "data-cards-status": variant } : undefined;
const formatCoords = (lat, lng) => `${Math.abs(lat).toFixed(4)} ${lat >= 0 ? "N" : "S"}, ${Math.abs(lng).toFixed(4)} ${lng >= 0 ? "E" : "W"}`;
export function renderCardElement(doc, spec, opts, scope, renderExtended) {
    const state = spec.state ?? "ready";
    const tableOwnsState = spec.type === "table" && renderExtended !== undefined;
    const disabled = state === "disabled";
    const cardId = spec.id;
    const h = (tag, cls, textOrAttrs, attrs) => el(doc, tag, cls, textOrAttrs, attrs);
    const t = (val) => textOf(val, opts.locale, opts.fallbackLocale);
    const emit = (ev) => opts.onAction?.(ev);
    const on = scope.on;
    const selectOne = (buttons, active) => {
        for (const b of buttons) {
            const s = String(b === active);
            setAttrs(b, { "aria-pressed": s, "data-selected": s });
        }
    };
    const mountSlot = (parent, tag, slotKey, declaredId, cls) => {
        const slotMount = resolveSlotMount(opts.slots, cardId, slotKey, declaredId);
        if (!slotMount) {
            return false;
        }
        const host = h(tag, cls, { "data-cards-slot": slotKey });
        mountSlotInto(scope, host, slotMount);
        append(parent, host);
        return true;
    };
    const renderBadge = (badge) => h("span", "cards-card__badge", t(badge.label), statusAttr(badge.variant));
    const renderStatus = (status) => {
        const pill = h("span", "cards-card__status", statusAttr(status.variant));
        append(pill, h("span", status.pulse ? "cards-status-dot cards-status-dot--pulse" : "cards-status-dot", {
            "aria-hidden": "true",
        }), h("span", "", t(status.label)));
        return pill;
    };
    const renderAction = (action) => {
        const cls = action.variant && action.variant !== "default"
            ? `cards-button cards-button--${action.variant}`
            : "cards-button";
        const label = t(action.label);
        const isDisabled = disabled || action.disabled === true;
        const href = safeUrl(action.href, "link");
        if (href && !isDisabled) {
            const link = h("a", cls, label);
            setSafeLinkHref(link, href);
            on(link, "click", () => emit({ type: "card-action", cardId, actionId: action.id }));
            return link;
        }
        const btn = h("button", cls, label, isDisabled ? { "aria-disabled": "true" } : undefined);
        btn.disabled = isDisabled;
        on(btn, "click", () => !isDisabled && emit({ type: "card-action", cardId, actionId: action.id }));
        return btn;
    };
    const renderMetaStrip = (items) => {
        const strip = h("div", "cards-meta-strip");
        for (const item of items) {
            const valText = t(item.value);
            const href = safeUrl(item.href, "link");
            if (href) {
                const a = h("a", "cards-meta-strip__action", valText);
                setSafeLinkHref(a, href);
                if (item.actionId) {
                    const actionId = item.actionId;
                    on(a, "click", () => emit({ type: "card-action", cardId, actionId }));
                }
                append(strip, a);
            }
            else if (item.actionId) {
                const actionId = item.actionId;
                const btn = h("button", "cards-meta-strip__action", valText);
                btn.disabled = disabled;
                on(btn, "click", () => emit({ type: "card-action", cardId, actionId }));
                append(strip, btn);
            }
            else {
                append(strip, append(h("span", "cards-meta-strip__item"), item.label !== undefined && h("span", "cards-meta-strip__label", t(item.label)), h("span", item.accent ? "cards-meta-strip__value cards-meta-strip__value--accent" : "cards-meta-strip__value", valText)));
            }
        }
        return strip;
    };
    const appendCallouts = (parent, callouts) => {
        for (const c of callouts ?? []) {
            append(parent, append(h("aside", `cards-callout cards-callout--${c.variant}`), c.title !== undefined && h("p", "cards-callout__kicker", t(c.title)), h("p", "cards-callout__body cards-prose", t(c.text))));
        }
    };
    const classes = ["cards-surface", "cards-card", `cards-${spec.type}`];
    if (spec.tone === "subtle" || spec.tone === "elevated" || spec.tone === "inset") {
        classes.push(`cards-card--${spec.tone}`);
    }
    if (spec.type === "gallery") {
        if (spec.layout === "strip") {
            classes.push("cards-gallery--strip");
        }
        if (spec.aspectRatio === "1:1") {
            classes.push("cards-gallery--square");
        }
        else if (spec.aspectRatio === "4:5") {
            classes.push("cards-gallery--portrait");
        }
    }
    if (disabled) {
        classes.push("is-disabled");
    }
    const initialCollapsed = spec.collapsible === true && spec.defaultCollapsed === true;
    const root = h("article", classes.join(" "), {
        "data-cards-card-id": cardId,
        "data-cards-type": spec.type,
        "data-cards-priority": spec.priority ?? "normal",
        "data-cards-tile": spec.tile,
        "data-cards-density": spec.density,
        "data-cards-tone": spec.tone,
        "aria-disabled": disabled ? "true" : undefined,
        "data-cards-collapsed": initialCollapsed ? "true" : undefined,
    });
    const collapsible = h("div", "cards-card__collapsible");
    if (initialCollapsed) {
        collapsible.inert = true;
    }
    const inner = h("div", "cards-card__collapsible-inner");
    const body = h("div", "cards-card__body");
    const header = h("header", spec.type === "step" ? "cards-card__header cards-step__header" : "cards-card__header");
    const isHero = spec.type === "hero";
    const hdr = spec.header;
    const ftr = spec.footer;
    const slots = spec.slots;
    const emptySpec = spec.emptyState;
    const titleText = t(hdr.title);
    const heading = h("div", "cards-card__heading");
    if (hdr.kicker !== undefined) {
        append(heading, h("p", "cards-card__kicker", t(hdr.kicker)));
    }
    if (spec.type === "step") {
        append(heading, append(h("div", "cards-step__heading"), h("span", "cards-step__index", sanitizePlainText(spec.stepNumber)), h("h2", "cards-card__title", titleText), spec.tag !== undefined && renderBadge(spec.tag)));
    }
    else {
        append(heading, h("h2", isHero ? "cards-card__title cards-hero__title" : "cards-card__title", titleText));
    }
    if (hdr.subtitle !== undefined) {
        append(heading, h("p", isHero ? "cards-card__subtitle cards-prose" : "cards-card__subtitle", t(hdr.subtitle)));
    }
    if (isHero && spec.emblem !== undefined) {
        const embSpec = spec.emblem;
        const heroTop = h("div", "cards-hero__top");
        if (embSpec.kind === "text") {
            append(heroTop, h("div", "cards-hero__emblem", sanitizePlainText(embSpec.value), { "aria-hidden": "true" }));
        }
        else {
            const emb = h("div", "cards-hero__emblem cards-hero__emblem--media");
            const src = safeUrl(embSpec.src, "media");
            if (src) {
                append(emb, h("img", "", { src, alt: t(embSpec.alt), loading: "lazy" }));
            }
            append(heroTop, emb);
        }
        heading.className = "cards-card__heading cards-hero__content";
        append(header, append(heroTop, heading));
    }
    else {
        append(header, heading);
    }
    if (spec.collapsedSummary !== undefined) {
        append(header, h("span", "cards-card__summary", t(spec.collapsedSummary)));
    }
    const hasHeaderSlot = resolveSlotMount(opts.slots, cardId, "header-actions", slots?.["header-actions"]) !== undefined;
    const hasActions = hasHeaderSlot || spec.collapsible === true || spec.expandable === true;
    if (hdr.status !== undefined || hdr.badge !== undefined || hasActions) {
        const tools = append(h("div", "cards-card__header-tools"), hdr.status !== undefined && renderStatus(hdr.status), hdr.badge !== undefined && renderBadge(hdr.badge));
        if (hasActions) {
            const actions = h("div", "cards-card__actions");
            mountSlot(actions, "span", "header-actions", slots?.["header-actions"]);
            if (spec.collapsible === true) {
                const collapseBtn = append(h("button", "cards-card__collapse"), svgIcon(doc, "chevron"));
                const syncCollapse = (collapsed) => {
                    const lbl = `${collapsed ? "Expand" : "Collapse"} ${titleText}`;
                    setAttrs(collapseBtn, { "aria-expanded": String(!collapsed), "aria-label": lbl, title: lbl });
                };
                syncCollapse(initialCollapsed);
                on(collapseBtn, "click", () => {
                    const nextCollapsed = attr(root, "data-cards-collapsed") !== "true";
                    setCardCollapsed(root, nextCollapsed);
                    syncCollapse(nextCollapsed);
                    emit({ type: "collapse-toggle", cardId, collapsed: nextCollapsed });
                });
                append(actions, collapseBtn);
            }
            if (spec.expandable === true) {
                const lbl = `Expand ${titleText}`;
                const expandBtn = append(h("button", "cards-card__expand", { "aria-label": lbl, title: lbl }), svgIcon(doc, "plus"));
                on(expandBtn, "click", () => emit({ type: "expand-request", cardId, trigger: expandBtn }));
                append(actions, expandBtn);
            }
            append(tools, actions);
        }
        append(header, tools);
    }
    if (!tableOwnsState && state === "loading") {
        append(body, append(h("div", "cards-skeleton", { role: "status", "aria-label": "Loading" }), h("div", "cards-skeleton__line cards-skeleton__line--title"), h("div", "cards-skeleton__line"), h("div", "cards-skeleton__line cards-skeleton__line--short"), h("div", "cards-skeleton__block")));
    }
    else if (!tableOwnsState && state === "empty") {
        const empty = append(h("div", "cards-empty"), emptySpec?.code !== undefined && h("p", "cards-empty__code", sanitizePlainText(emptySpec.code)), h("p", "cards-empty__message", emptySpec !== undefined ? t(emptySpec.message) : "No data available."));
        if (emptySpec?.actionLabel !== undefined) {
            const btn = h("button", "cards-button cards-button--sm", t(emptySpec.actionLabel));
            const actionId = emptySpec.actionId ?? "empty-action";
            on(btn, "click", () => emit({ type: "card-action", cardId, actionId }));
            append(empty, append(h("div", "cards-empty__actions"), btn));
        }
        append(body, empty);
    }
    else {
        if (spec.metaStrip?.length) {
            append(body, renderMetaStrip(spec.metaStrip));
        }
        switch (spec.type) {
            case "table":
            case "media":
            case "stream":
                if (renderExtended) {
                    append(body, renderExtended(root));
                }
                break;
            case "hero":
                if (spec.badges?.length) {
                    append(body, append(h("div", "cards-hero__meta"), ...spec.badges.map(renderBadge)));
                }
                if (spec.actions?.length) {
                    append(body, append(h("div", "cards-hero__actions"), ...spec.actions.map(renderAction)));
                }
                break;
            case "telemetry":
                if (spec.kpis?.length) {
                    append(body, append(h("div", "cards-kpi-row"), ...spec.kpis.map((item) => append(h("div", "cards-kpi"), h("span", "cards-kpi__label", t(item.label)), h("span", item.variant === "accent" ? "cards-kpi__value cards-kpi__value--accent" : "cards-kpi__value", t(item.value)), item.delta !== undefined && h("span", "cards-kpi__delta", t(item.delta), statusAttr(item.variant))))));
                }
                for (const m of spec.meters ?? []) {
                    const rawPct = m.total > 0 ? (m.used / m.total) * 100 : 0;
                    const pct = Math.min(100, Math.max(0, Number.isFinite(rawPct) ? rawPct : 0));
                    const pctRounded = Math.round(pct);
                    const label = t(m.label);
                    const unit = m.unit !== undefined ? ` ${t(m.unit)}` : "";
                    const meter = h("div", "cards-meter", statusAttr(m.variant));
                    meter.style.setProperty("--cards-meter-value", `${pct}%`);
                    append(body, append(meter, append(h("div", "cards-meter__header"), h("span", "cards-meter__label", label), h("span", "cards-meter__readout", `${m.used} / ${m.total}${unit} (${pctRounded}%)`)), append(h("div", "cards-meter__track", {
                        role: "progressbar",
                        "aria-label": label,
                        "aria-valuemin": "0",
                        "aria-valuemax": "100",
                        "aria-valuenow": String(pctRounded),
                    }), h("div", "cards-meter__fill"))));
                }
                if (spec.nodes?.length) {
                    append(body, append(h("div", "cards-telemetry__grid"), ...spec.nodes.map((n) => append(h("div", "cards-node", statusAttr(n.variant)), append(h("div", "cards-node__header"), h("span", "cards-node__label", t(n.label))), h("span", "cards-node__value", t(n.value)), n.meta !== undefined && h("span", "cards-node__meta", t(n.meta))))));
                }
                break;
            case "dossier":
                append(body, append(h("dl", "cards-dossier__grid"), ...spec.fields.map((f) => append(h("div", "cards-dossier__cell"), h("dt", "cards-dossier__key", t(f.key)), h("dd", "cards-dossier__value", t(f.value), f.mono === false ? { "data-cards-mono": "false" } : undefined)))), spec.bio !== undefined && h("p", "cards-dossier__bio cards-prose", t(spec.bio)), spec.chips?.length ? append(h("ul", "cards-chip-list"), ...spec.chips.map((c) => h("li", "cards-chip", t(c)))) : undefined);
                break;
            case "list": {
                const ul = h("div", "cards-list__items", {
                    "data-cards-scroll": spec.scrollable !== false ? "internal" : undefined,
                    "data-cards-max-visible": spec.maxVisible !== undefined ? String(spec.maxVisible) : undefined,
                });
                for (const item of spec.items) {
                    const li = h("div", "cards-list__row cards-list__row--interactive", {
                        "data-cards-item-id": item.id,
                        role: "button",
                        "aria-current": item.active ? "true" : undefined,
                        "data-selected": item.active ? "true" : undefined,
                    });
                    li.tabIndex = disabled ? -1 : 0;
                    append(ul, append(li, item.index !== undefined && h("span", "cards-list__lead", sanitizePlainText(item.index)), append(h("div", "cards-list__main"), h("p", "cards-list__title", t(item.title)), item.subtitle !== undefined && h("p", "cards-list__meta", t(item.subtitle))), (item.badge !== undefined || item.meta !== undefined) &&
                        append(h("div", "cards-list__trail"), item.badge !== undefined && renderBadge(item.badge), item.meta !== undefined && h("span", "cards-list__time", t(item.meta)))));
                    const select = () => {
                        if (!disabled) {
                            emit(item.actionId !== undefined
                                ? { type: "list-select", cardId, itemId: item.id, actionId: item.actionId }
                                : { type: "list-select", cardId, itemId: item.id });
                        }
                    };
                    on(li, "click", select);
                    on(li, "keydown", (ev) => {
                        if (ev.key === "Enter" || ev.key === " ") {
                            ev.preventDefault();
                            select();
                        }
                    });
                }
                append(body, ul);
                break;
            }
            case "step":
                for (const sec of spec.sections ?? []) {
                    const nested = append(h("div", "cards-step__nested"), h("p", "cards-label", t(sec.title)), sec.body !== undefined && h("p", "cards-card__subtitle cards-prose", t(sec.body)), sec.metaStrip?.length ? renderMetaStrip(sec.metaStrip) : undefined);
                    appendCallouts(nested, sec.callouts);
                    append(body, nested);
                }
                if (spec.fields?.length) {
                    const wrap = h("div", "cards-step__fields");
                    for (const f of spec.fields) {
                        const inputId = `${cardId}-field-${f.id}`;
                        const input = h("input", "cards-input");
                        input.id = inputId;
                        input.type = f.kind ?? "text";
                        if (f.value !== undefined)
                            input.value = sanitizePlainText(f.value);
                        if (f.placeholder !== undefined)
                            input.placeholder = t(f.placeholder);
                        input.disabled = disabled;
                        on(input, "input", () => emit({ type: "field-input", cardId, fieldId: f.id, value: input.value }));
                        append(wrap, append(h("div", "cards-field"), h("label", "cards-label", t(f.label), { for: inputId }), input));
                    }
                    append(body, wrap);
                }
                for (const group of spec.choices ?? []) {
                    const groupLabel = t(group.label);
                    const grid = h("div", "cards-choice-grid", { role: "group", "aria-label": groupLabel });
                    const buttons = [];
                    for (const opt of group.options) {
                        const selected = String(opt.selected === true);
                        const btn = append(h("button", "cards-choice", { "aria-pressed": selected, "data-selected": selected, "data-value": opt.value }), h("span", "cards-choice__title", t(opt.title)), opt.description !== undefined && h("span", "cards-choice__meta", t(opt.description)));
                        btn.disabled = disabled;
                        on(btn, "click", () => {
                            selectOne(buttons, btn);
                            emit({ type: "choice-change", cardId, groupId: group.id, value: opt.value });
                        });
                        buttons.push(btn);
                        append(grid, btn);
                    }
                    append(body, append(h("div", "cards-field"), h("span", "cards-label", groupLabel), grid));
                }
                break;
            case "gallery": {
                const grid = h("div", spec.layout === "strip" ? "cards-gallery__grid cards-gallery__grid--strip" : "cards-gallery__grid");
                spec.items.forEach((item, index) => {
                    const alt = t(item.alt);
                    const src = safeUrl(item.src, "media");
                    const titleSrc = item.title ?? item.caption;
                    const metaSrc = item.meta ?? (item.title !== undefined ? item.caption : undefined);
                    const hasCaption = titleSrc !== undefined || metaSrc !== undefined;
                    const trigger = append(h("button", "cards-gallery__trigger", !hasCaption && !src ? { "aria-label": alt } : undefined), src ? h("img", "cards-gallery__media", { src, alt, loading: "lazy" }) : null, hasCaption &&
                        append(h("figcaption", "cards-gallery__caption"), titleSrc !== undefined && h("span", "cards-gallery__title", t(titleSrc)), metaSrc !== undefined && h("span", "cards-gallery__meta", t(metaSrc))));
                    trigger.disabled = disabled;
                    on(trigger, "click", () => emit({ type: "gallery-open", cardId, itemId: item.id, index, trigger }));
                    append(grid, append(h("figure", "cards-gallery__item"), trigger));
                });
                append(body, grid);
                break;
            }
            case "map": {
                const formatPlace = (place, sector) => sector !== undefined ? `${t(place)} // ${t(sector)}` : t(place);
                const placeEl = h("p", "cards-map__place", formatPlace(spec.place, spec.sector));
                const coordsEl = h("p", "cards-map__coords", formatCoords(spec.lat, spec.lng));
                const mapHeader = append(h("div", "cards-map__header"), append(h("div", "cards-map__meta"), placeEl, coordsEl));
                let extLink = null;
                const syncExternal = (rawUrl) => {
                    const safeHref = safeUrl(rawUrl, "link");
                    if (!safeHref)
                        return;
                    if (!extLink) {
                        extLink = append(h("a", "cards-map__external"), h("span", "", "Open Map"), svgIcon(doc, "external"));
                        append(mapHeader, extLink);
                    }
                    setSafeLinkHref(extLink, safeHref);
                };
                syncExternal(spec.externalUrl);
                const frame = h("div", "cards-map__frame");
                let embedIframe = null;
                if (!mountSlot(frame, "div", "map-canvas", spec.slots?.["map-canvas"], "cards-map__slot")) {
                    const safeEmbed = safeUrl(spec.embedUrl, "embed");
                    if (safeEmbed) {
                        embedIframe = h("iframe", "cards-map__embed", {
                            src: safeEmbed,
                            loading: "lazy",
                            referrerpolicy: "no-referrer",
                            title: t(spec.place),
                            "data-cards-map-filter": spec.adaptiveFilter !== false ? "adaptive" : undefined,
                        });
                        append(frame, embedIframe);
                    }
                    else {
                        append(frame, h("div", "cards-map__slot", { "data-cards-slot": "map-canvas" }));
                    }
                }
                append(body, mapHeader, frame);
                if (spec.waypoints?.length) {
                    const list = h("ul", "cards-map__waypoints");
                    const buttons = [];
                    spec.waypoints.forEach((wp, idx) => {
                        const init = String(idx === 0);
                        const btn = append(h("button", "cards-map__waypoint", { "aria-pressed": init, "data-selected": init, "data-waypoint-id": wp.id }), h("span", "cards-map__waypoint-index", String(idx + 1).padStart(2, "0")), h("span", "", t(wp.label)));
                        btn.disabled = disabled;
                        on(btn, "click", () => {
                            selectOne(buttons, btn);
                            placeEl.textContent = formatPlace(wp.label, wp.sector ?? spec.sector);
                            coordsEl.textContent = formatCoords(wp.lat, wp.lng);
                            if (wp.externalUrl !== undefined)
                                syncExternal(wp.externalUrl);
                            if (embedIframe && wp.embedUrl !== undefined) {
                                const nextEmbed = safeUrl(wp.embedUrl, "embed");
                                if (nextEmbed)
                                    embedIframe.setAttribute("src", nextEmbed);
                            }
                            emit({ type: "waypoint-select", cardId, waypointId: wp.id, lat: wp.lat, lng: wp.lng });
                        });
                        buttons.push(btn);
                        append(list, append(h("li"), btn));
                    });
                    append(body, list);
                }
                break;
            }
            case "calendar": {
                const es = isSpanish(opts.locale);
                const monthLabel = `${new Intl.DateTimeFormat(es ? "es" : "en", { month: "long", timeZone: "UTC" })
                    .format(new Date(Date.UTC(spec.year, spec.month - 1, 1)))
                    .toUpperCase()} ${spec.year}`;
                const baseDays = es ? WEEKDAYS_ES : WEEKDAYS_EN;
                const weekdays = spec.weekStartsOn === "sunday" ? baseDays : [...baseDays.slice(1), baseDays[0] ?? "SUN"];
                const grid = h("div", "cards-calendar__grid", { role: "group", "aria-label": monthLabel });
                const buttons = [];
                for (const day of spec.days) {
                    const outside = day.status === "outside";
                    const btn = append(h("button", "cards-calendar__day", {
                        "data-cards-date": day.date,
                        "aria-label": day.label !== undefined ? `${day.date} ${t(day.label)}` : day.date,
                        "data-cards-day": day.status !== "default" ? day.status : undefined,
                        "aria-pressed": outside ? undefined : String(day.status === "selected"),
                        "aria-current": day.status === "today" ? "date" : undefined,
                    }), h("span", "", day.date.slice(8, 10)), day.marker && append(h("span", "cards-calendar__dots", { "aria-hidden": "true" }), h("span", "cards-calendar__dot")));
                    btn.disabled = outside || disabled;
                    if (!outside) {
                        buttons.push(btn);
                        on(btn, "click", () => {
                            for (const other of buttons)
                                other.setAttribute("aria-pressed", String(other === btn));
                            emit(day.actionId !== undefined
                                ? { type: "calendar-select", cardId, date: day.date, actionId: day.actionId }
                                : { type: "calendar-select", cardId, date: day.date });
                        });
                    }
                    append(grid, btn);
                }
                append(body, append(h("div", "cards-calendar__header"), h("p", "cards-calendar__month", monthLabel)), append(h("div", "cards-calendar__weekdays", { "aria-hidden": "true" }), ...weekdays.map((wd) => h("span", "cards-calendar__weekday", wd))), grid, spec.legend?.length
                    ? append(h("div", "cards-calendar__legend"), ...spec.legend.map((item) => append(h("span", "cards-calendar__legend-item"), h("span", item.variant === "marker" ? "cards-calendar__dot" : `cards-calendar__swatch cards-calendar__swatch--${item.variant}`, { "aria-hidden": "true" }), h("span", "", t(item.label)))))
                    : null);
                break;
            }
        }
        appendCallouts(body, spec.callouts);
        if (spec.note !== undefined) {
            append(body, append(h("div", "cards-note"), spec.note.kicker !== undefined && h("span", "cards-note__tag", t(spec.note.kicker)), h("p", "cards-note__text", t(spec.note.text))));
        }
        mountSlot(body, "div", "body-inject", slots?.["body-inject"]);
    }
    append(inner, body);
    const hasFooterSlot = resolveSlotMount(opts.slots, cardId, "footer", slots?.footer) !== undefined;
    if (ftr !== undefined || hasFooterSlot) {
        const footer = append(h("footer", "cards-card__footer"), ftr?.left !== undefined && h("span", "", t(ftr.left)), ftr?.right !== undefined && h("span", "", t(ftr.right)), ftr?.actions?.length ? append(h("div", "cards-card__actions"), ...ftr.actions.map(renderAction)) : undefined);
        mountSlot(footer, "div", "footer", slots?.footer);
        append(inner, footer);
    }
    append(collapsible, inner);
    append(root, header, collapsible);
    return root;
}
export function mountCard(target, spec, opts = {}) {
    let currentOpts = { ...opts };
    let scope = createCleanupScope();
    let currentEl = null;
    const mount = (nextSpec, nextOpts) => {
        if (nextOpts.validate !== false) {
            assertCardSpec(nextSpec);
        }
        const doc = resolveDocument(target, nextOpts.document);
        scope.dispose();
        const nextScope = createCleanupScope();
        const nextEl = renderCardElement(doc, nextSpec, nextOpts, nextScope);
        if (currentEl) {
            replaceNode(target, currentEl, nextEl);
        }
        else {
            append(target, nextEl);
        }
        currentOpts = nextOpts;
        scope = nextScope;
        currentEl = nextEl;
    };
    mount(spec, currentOpts);
    return {
        get element() {
            return currentEl;
        },
        update(nextSpec, nextOpts) {
            mount(nextSpec, nextOpts ? { ...currentOpts, ...nextOpts } : currentOpts);
        },
        destroy() {
            scope.dispose();
            if (currentEl) {
                removeNode(currentEl);
            }
        },
    };
}
//# sourceMappingURL=render-card.js.map