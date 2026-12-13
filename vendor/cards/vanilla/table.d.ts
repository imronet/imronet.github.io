import type { TableCardSpec } from "@cards/core";
import type { MountCardOptions } from "./types.js";
export interface RenderTableCardOptions extends Omit<MountCardOptions, "slots" | "onAction"> {
    defaultSelectedRowIds?: readonly string[];
    defaultExpandedRowIds?: readonly string[];
    maxHeight?: string | number;
}
export interface MountTableCardOptions extends RenderTableCardOptions, MountCardOptions {
    onSelectionChange?: (selectedRowIds: string[]) => void;
    onExpandedChange?: (rowId: string, expanded: boolean) => void;
    onBulkAction?: (actionId: string, selectedRowIds: string[]) => void;
}
export interface MountedTableCardHandle {
    readonly element: HTMLElement;
    getSelectedRowIds(): string[];
    destroy(): void;
}
export declare function renderTableCard(spec: TableCardSpec, options?: RenderTableCardOptions): HTMLElement;
export declare function mountTableCard(target: HTMLElement, spec: TableCardSpec, options?: MountTableCardOptions): MountedTableCardHandle;
//# sourceMappingURL=table.d.ts.map