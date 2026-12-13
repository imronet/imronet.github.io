export interface TooltipOptions {
    id?: string;
    document?: Document;
}
export interface TooltipHandle {
    show(): void;
    hide(): void;
    destroy(): void;
}
export interface ListFilterOptions {
    onFilter?: (visibleCount: number, totalCount: number) => void;
    emptyText?: string;
}
export interface ListFilterHandle {
    filter(query: string): number;
    clear(): void;
    destroy(): void;
}
export interface CardsPreferences {
    theme: "dark" | "light";
    accent: "signal" | "transit" | "monochrome";
    density: "comfortable" | "compact";
    canvas: "fluid" | "viewport" | "contained";
}
export interface CardsPreferencesOptions {
    storageKey?: string;
    storage?: Storage;
    defaults?: Partial<CardsPreferences>;
}
export interface CardsPreferencesHandle {
    get(): CardsPreferences;
    set(partial: Partial<CardsPreferences>): CardsPreferences;
    reset(): CardsPreferences;
}
export declare function attachTooltip(trigger: HTMLElement, text: string, opts?: TooltipOptions): TooltipHandle;
export declare function attachListFilter(listCard: HTMLElement, input: HTMLInputElement, opts?: ListFilterOptions): ListFilterHandle;
export declare function createCardsPreferences(root: HTMLElement, opts?: CardsPreferencesOptions): CardsPreferencesHandle;
//# sourceMappingURL=controls.d.ts.map