export interface DropFileLimits {
    accept?: string | undefined;
    maxSizeBytes?: number | undefined;
    maxFiles?: number | undefined;
}
export type DropFileRejectionCode = "INVALID_TYPE" | "FILE_TOO_LARGE" | "TOO_MANY_FILES";
export interface DropFileRejection<T> {
    file: T;
    code: DropFileRejectionCode;
}
/** Count valid files in input order, with type and size errors taking priority. */
export declare function validateDroppedFiles<T extends {
    name: string;
    size: number;
    type: string;
}>(files: Iterable<T>, { accept, maxSizeBytes, maxFiles }?: DropFileLimits): {
    accepted: T[];
    rejected: DropFileRejection<T>[];
};
//# sourceMappingURL=drop-files.d.ts.map