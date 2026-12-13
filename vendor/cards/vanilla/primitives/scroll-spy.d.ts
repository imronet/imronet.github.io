export interface ScrollSpyOptions {
    navRoot: HTMLElement;
    contentRoot: HTMLElement;
    itemSelector?: string;
    targetAttr?: string;
    activeClass?: string;
    onActiveChange?: (targetId: string) => void;
    window?: Window;
}
export interface ScrollSpyHandle {
    setActive(targetId: string): void;
    destroy(): void;
}
export declare function attachScrollSpy(opts: ScrollSpyOptions): ScrollSpyHandle;
//# sourceMappingURL=scroll-spy.d.ts.map