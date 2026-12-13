import type { DropFileLimits, DropFileRejection } from "@cards/core";
export interface AttachDropzoneOptions extends DropFileLimits {
    onFilesAccepted: (files: File[]) => void;
    onFilesRejected?: ((files: DropFileRejection<File>[]) => void) | undefined;
}
export interface DropzoneHandle {
    destroy(): void;
}
/** Enhance a dropzone with a native file input. The input supplies multiple, disabled and default accept. */
export declare function attachDropzone(root: HTMLElement, options: AttachDropzoneOptions): DropzoneHandle;
//# sourceMappingURL=dropzone.d.ts.map