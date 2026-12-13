export function computeAutoCollapsePlan(items, availableHeight, gap, hysteresisPx = 24) {
    const collapseIds = [];
    const expandIds = [];
    if (!items.length || !Number.isFinite(availableHeight) || availableHeight <= 0) {
        return { collapseIds, expandIds };
    }
    let total = items.length > 1 ? (items.length - 1) * Math.max(0, gap) : 0;
    for (const it of items) {
        total += it.collapsed ? it.collapsedHeight : it.height;
    }
    if (total > availableHeight) {
        for (const prio of ["low", "normal"]) {
            for (let i = items.length - 1; i >= 0 && total > availableHeight; i -= 1) {
                const it = items[i];
                const save = it && !it.collapsed && !it.userPinned && it.priority === prio
                    ? it.height - it.collapsedHeight
                    : 0;
                if (it && save > 0) {
                    collapseIds.push(it.id);
                    total -= save;
                }
            }
        }
        return { collapseIds, expandIds };
    }
    const margin = Math.max(0, hysteresisPx);
    for (const prio of ["high", "normal", "low"]) {
        for (const it of items) {
            if (it.collapsed && !it.userPinned && it.priority === prio) {
                const need = Math.max(0, it.height - it.collapsedHeight);
                if (total + need + margin <= availableHeight) {
                    expandIds.push(it.id);
                    total += need;
                }
            }
        }
    }
    return { collapseIds, expandIds };
}
//# sourceMappingURL=auto-collapse.js.map