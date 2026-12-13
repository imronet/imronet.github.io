import { assertCardSpec } from "@cards/core";
import { append, createCleanupScope, el, removeNode, resolveDocument, safeUrl, sanitizePlainText, setSafeLinkHref, svgIcon, textOf, toggleAttr, } from "./dom.js";
import { renderCardElement } from "./render-card.js";
const TONE_CLASSES = {
    success: "cards-table__cell--positive",
    danger: "cards-table__cell--negative",
    warning: "cards-table__cell--warning",
    neutral: "cards-table__cell--muted",
};
let tableSequence = 0;
function isTableCellObject(value) {
    return typeof value === "object" && value !== null && "text" in value;
}
function buildTableCard(doc, spec, options, scope) {
    if (options.validate !== false) {
        assertCardSpec(spec);
    }
    const h = (tag, cls, textOrAttrs, attrs) => el(doc, tag, cls, textOrAttrs, attrs);
    const t = (value) => textOf(value, options.locale, options.fallbackLocale);
    const es = options.locale?.trim().toLowerCase().startsWith("es") === true;
    const selectable = spec.selectable === true;
    const disabled = spec.state === "disabled";
    const loading = spec.state === "loading";
    const rows = loading || spec.state === "empty" ? [] : spec.rows;
    const tableId = `cards-table-${++tableSequence}`;
    const expandable = rows.some((row) => row.detail !== undefined);
    const colSpan = Math.max(1, spec.columns.length + Number(selectable) + Number(expandable));
    const enabledRows = rows.filter((row) => !row.disabled);
    const enabledIds = new Set(enabledRows.map((row) => row.id));
    const selected = new Set(options.defaultSelectedRowIds ??
        enabledRows.filter((row) => row.selected).map((row) => row.id));
    const initiallyExpanded = new Set(options.defaultExpandedRowIds);
    const getSelectedRowIds = () => selectable ? enabledRows.filter((row) => selected.has(row.id)).map((row) => row.id) : [];
    const selectLabel = es ? "Seleccionar" : "Select";
    const detailLabel = es ? "Detalle" : "Detail";
    const checkbox = (label) => h("input", "cards-checkbox__input", {
        type: "checkbox", "aria-label": label,
    });
    const wrapCheckbox = (input) => append(h("label", "cards-table__checkbox-wrap"), input);
    const headerRow = h("tr", "", { role: "row" });
    const selectAll = selectable ? checkbox(es ? "Seleccionar todas las filas" : "Select all rows") : null;
    if (selectAll) {
        append(headerRow, append(h("th", "cards-table__th cards-table__th--select", { scope: "col", role: "columnheader" }), wrapCheckbox(selectAll)));
        selectAll.disabled = disabled || enabledRows.length === 0;
    }
    if (expandable) {
        append(headerRow, append(h("th", "cards-table__th cards-table__th--expand", { scope: "col", role: "columnheader" }), h("span", "cards-sr-only", detailLabel)));
    }
    const columns = spec.columns.map((column) => {
        const label = t(column.label);
        const th = h("th", column.align ? `cards-table__th cards-table__th--${column.align}` : "cards-table__th", label, { scope: "col", role: "columnheader", "data-column-key": column.key, "data-align": column.align });
        if (column.width !== undefined) {
            th.style.setProperty("width", column.width);
        }
        append(headerRow, th);
        return { column, label };
    });
    const table = h("table", "cards-table__table", { role: "table", "aria-busy": loading ? "true" : undefined });
    const tbody = h("tbody", "cards-table__body", { role: "rowgroup" });
    append(table, spec.caption !== undefined && h("caption", "cards-table__caption", t(spec.caption)), append(h("thead", "cards-table__head", { role: "rowgroup" }), headerRow), tbody);
    const scroll = append(h("div", "cards-table__scroll"), table);
    if (options.maxHeight !== undefined) {
        scroll.style.setProperty("--cards-table-max-height", typeof options.maxHeight === "number" ? `${options.maxHeight}px` : options.maxHeight);
    }
    const frame = append(h("div", "cards-table__frame"), scroll);
    const bulkBar = h("div", "cards-table__bulk-bar", {
        role: "region", "aria-label": es ? "Acciones masivas" : "Bulk actions", "aria-live": "polite",
    });
    const bulkCount = h("span", "cards-table__bulk-count");
    const rowControls = [];
    function syncSelection(emit = false) {
        if (!selectAll)
            return;
        const ids = getSelectedRowIds();
        const visible = ids.length > 0;
        for (const { id, row, input } of rowControls) {
            const checked = selected.has(id) && enabledIds.has(id);
            input.checked = checked;
            row.classList.toggle("cards-table__row--selected", checked);
            toggleAttr(row, "data-selected", checked && "true");
        }
        selectAll.checked = visible && ids.length === enabledRows.length;
        selectAll.indeterminate = visible && !selectAll.checked;
        selectAll.setAttribute("aria-checked", selectAll.indeterminate ? "mixed" : String(selectAll.checked));
        toggleAttr(bulkBar, "hidden", !visible && "");
        bulkCount.textContent = `${ids.length} ${es ? "SELECCIONADAS" : "SELECTED"}`;
        if (emit)
            options.onSelectionChange?.(ids);
    }
    for (const row of rows) {
        const rowDisabled = disabled || row.disabled === true;
        const tr = h("tr", rowDisabled ? "cards-table__row is-disabled" : "cards-table__row", {
            role: "row", "data-cards-row-id": row.id, "aria-disabled": rowDisabled ? "true" : undefined,
        });
        append(tbody, tr);
        if (selectable) {
            const input = checkbox(`${selectLabel} ${sanitizePlainText(row.id)}`);
            input.disabled = rowDisabled;
            rowControls.push({ id: row.id, row: tr, input });
            append(tr, append(h("td", "cards-table__cell cards-table__cell--select", { role: "cell", "data-label": selectLabel }), wrapCheckbox(input)));
            scope?.on(input, "change", () => {
                if (input.disabled)
                    return;
                if (input.checked)
                    selected.add(row.id);
                else
                    selected.delete(row.id);
                syncSelection(true);
            });
        }
        if (expandable) {
            const cell = h("td", "cards-table__cell cards-table__cell--expand", { role: "cell", "data-label": detailLabel });
            append(tr, cell);
            if (row.detail !== undefined) {
                const detailId = `${tableId}-detail-${tbody.children.length}`;
                const detailCell = append(h("td", "cards-table__detail-cell", { role: "cell" }), h("p", "cards-table__detail-content cards-prose", t(row.detail)));
                detailCell.colSpan = colSpan;
                const detail = append(h("tr", "cards-table__detail-row", { id: detailId, role: "row", "data-cards-detail-for": row.id }), detailCell);
                append(tbody, detail);
                const icon = svgIcon(doc, "chevron");
                icon.setAttribute("stroke-width", "1.5");
                const button = append(h("button", "cards-table__expand-btn", { "aria-controls": detailId }), icon);
                button.disabled = rowDisabled;
                append(cell, button);
                let expanded = initiallyExpanded.has(row.id);
                const syncDetail = () => {
                    toggleAttr(detail, "hidden", !expanded && "");
                    button.setAttribute("aria-expanded", String(expanded));
                    const label = expanded
                        ? (es ? "Ocultar detalle de" : "Collapse detail for")
                        : (es ? "Mostrar detalle de" : "Expand detail for");
                    button.setAttribute("aria-label", `${label} ${sanitizePlainText(row.id)}`);
                };
                syncDetail();
                scope?.on(button, "click", () => {
                    if (button.disabled)
                        return;
                    expanded = !expanded;
                    syncDetail();
                    options.onExpandedChange?.(row.id, expanded);
                });
            }
        }
        for (const { column, label } of columns) {
            const value = Object.hasOwn(row.cells, column.key) ? row.cells[column.key] : undefined;
            const rich = isTableCellObject(value) ? value : undefined;
            const classes = [
                "cards-table__cell",
                column.align && `cards-table__cell--${column.align}`,
                column.mono && "cards-table__cell--num",
                rich?.tone && TONE_CLASSES[rich.tone],
            ].filter(Boolean).join(" ");
            const cell = h("td", classes, {
                role: "cell", "data-label": label, "data-align": column.align,
                "data-column-key": column.key, "data-cards-status": rich?.tone,
            });
            if (isTableCellObject(value)) {
                const badge = value.badge;
                append(cell, append(h("span", "cards-table__cell-inner"), h("span", "", t(value.text)), badge && h("span", "cards-card__badge", t(badge.label), { "data-cards-status": badge.variant })));
            }
            else if (value !== undefined) {
                cell.textContent = t(value);
            }
            append(tr, cell);
        }
    }
    if (loading) {
        for (let index = 0; index < 4; index += 1) {
            const row = h("tr", "cards-table__skeleton-row", { "aria-hidden": "true" });
            for (let column = 0; column < colSpan; column += 1) {
                append(row, append(h("td", "cards-table__skeleton-cell"), h("span", (index + column) % 2 ? "cards-table__skeleton-bar cards-table__skeleton-bar--short" : "cards-table__skeleton-bar")));
            }
            append(tbody, row);
        }
    }
    else if (rows.length === 0) {
        const empty = spec.emptyState;
        const message = empty ? t(empty.message) : es ? "No hay registros disponibles." : "No records available.";
        const content = append(h("div", "cards-empty"), empty?.code !== undefined && h("p", "cards-empty__code", sanitizePlainText(empty.code)), h("p", "cards-empty__message", message));
        if (empty?.actionLabel !== undefined) {
            const button = h("button", "cards-button cards-button--sm", t(empty.actionLabel));
            button.disabled = disabled;
            scope?.on(button, "click", () => {
                if (!disabled)
                    options.onAction?.({ type: "card-action", cardId: spec.id, actionId: empty.actionId ?? "empty-action" });
            });
            append(content, append(h("div", "cards-empty__actions"), button));
        }
        const cell = append(h("td", "cards-table__empty-cell", { role: "cell" }), content);
        cell.colSpan = colSpan;
        append(tbody, append(h("tr", "cards-table__empty-row", { role: "row" }), cell));
    }
    if (selectAll) {
        append(frame, append(bulkBar, bulkCount));
        if (spec.bulkActions?.length) {
            const actions = h("div", "cards-table__bulk-actions");
            for (const action of spec.bulkActions) {
                const cls = action.variant && action.variant !== "default"
                    ? `cards-button cards-button--${action.variant}` : "cards-button";
                const isDisabled = disabled || action.disabled === true;
                const href = isDisabled ? null : safeUrl(action.href, "link");
                const button = h(href ? "a" : "button", cls, t(action.label));
                if (href)
                    setSafeLinkHref(button, href);
                if (isDisabled)
                    button.setAttribute("disabled", "");
                scope?.on(button, "click", (event) => {
                    const ids = getSelectedRowIds();
                    if (isDisabled || ids.length === 0) {
                        event.preventDefault();
                        return;
                    }
                    options.onBulkAction?.(action.id, ids);
                });
                append(actions, button);
            }
            append(bulkBar, actions);
        }
        scope?.on(selectAll, "change", () => {
            if (selectAll.disabled)
                return;
            selected.clear();
            if (selectAll.checked) {
                for (const row of enabledRows)
                    selected.add(row.id);
            }
            syncSelection(true);
        });
        syncSelection();
    }
    const cardScope = scope ?? createCleanupScope();
    const element = renderCardElement(doc, spec, options, cardScope, (root) => {
        root.classList.toggle("cards-table--sticky", spec.stickyHeader !== false);
        root.classList.toggle("cards-table--stacked", spec.stackedMobile !== false);
        root.setAttribute("data-cards-sticky-header", String(spec.stickyHeader !== false));
        root.setAttribute("data-cards-stacked", String(spec.stackedMobile !== false));
        return frame;
    });
    if (!scope)
        cardScope.dispose();
    return { element, getSelectedRowIds };
}
export function renderTableCard(spec, options = {}) {
    return buildTableCard(resolveDocument(null, options.document), spec, options).element;
}
export function mountTableCard(target, spec, options = {}) {
    const scope = createCleanupScope();
    try {
        const { element, getSelectedRowIds } = buildTableCard(resolveDocument(target, options.document), spec, options, scope);
        append(target, element);
        return {
            element,
            getSelectedRowIds,
            destroy() {
                scope.dispose();
                removeNode(element);
            },
        };
    }
    catch (error) {
        scope.dispose();
        throw error;
    }
}
//# sourceMappingURL=table.js.map