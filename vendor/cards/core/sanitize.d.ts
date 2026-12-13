import type { UrlSanitizationContext } from "./types.js";
export declare function sanitizeUrl(raw: string, context?: UrlSanitizationContext): string | null;
export declare function isSafeUrl(raw: string, context?: UrlSanitizationContext): boolean;
export declare function sanitizePlainText(input: string): string;
export declare function normalizeQuery(input: string): string;
//# sourceMappingURL=sanitize.d.ts.map