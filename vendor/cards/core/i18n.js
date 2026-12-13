import { LOCALE_KEY_PATTERN } from "./types.js";
function isPlainRecord(value) {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return false;
    }
    const proto = Object.getPrototypeOf(value);
    return proto === Object.prototype || proto === null;
}
function normalizeLocaleTag(locale) {
    return locale.trim().replace(/_/g, "-").toLowerCase();
}
function lookupNormalizedLocale(exactMap, rawLocale) {
    if (typeof rawLocale !== "string") {
        return undefined;
    }
    const normalized = normalizeLocaleTag(rawLocale);
    if (normalized.length === 0) {
        return undefined;
    }
    const exact = exactMap.get(normalized);
    if (exact !== undefined) {
        return exact;
    }
    const dashIdx = normalized.indexOf("-");
    if (dashIdx > 0) {
        const base = normalized.slice(0, dashIdx);
        const baseMatch = exactMap.get(base);
        if (baseMatch !== undefined) {
            return baseMatch;
        }
    }
    return undefined;
}
export function isLocalizedText(value) {
    if (typeof value === "string") {
        return value.trim().length > 0;
    }
    if (!isPlainRecord(value)) {
        return false;
    }
    const keys = Object.keys(value);
    if (keys.length === 0) {
        return false;
    }
    for (const key of keys) {
        if (!LOCALE_KEY_PATTERN.test(key)) {
            return false;
        }
        const entry = value[key];
        if (typeof entry !== "string" || entry.trim().length === 0) {
            return false;
        }
    }
    return true;
}
export function resolveLocalizedText(value, locale = "en", fallbackLocale = "en") {
    if (typeof value === "string") {
        return value;
    }
    if (!isPlainRecord(value)) {
        return "";
    }
    const sortedKeys = Object.keys(value).sort();
    const exactMap = new Map();
    let firstNonEmpty;
    for (const key of sortedKeys) {
        const candidate = value[key];
        if (typeof candidate !== "string" || candidate.trim().length === 0) {
            continue;
        }
        if (firstNonEmpty === undefined) {
            firstNonEmpty = candidate;
        }
        const normalizedKey = normalizeLocaleTag(key);
        if (normalizedKey.length > 0 && !exactMap.has(normalizedKey)) {
            exactMap.set(normalizedKey, candidate);
        }
    }
    const requestedMatch = lookupNormalizedLocale(exactMap, locale);
    if (requestedMatch !== undefined) {
        return requestedMatch;
    }
    const fallbackMatch = lookupNormalizedLocale(exactMap, fallbackLocale);
    if (fallbackMatch !== undefined) {
        return fallbackMatch;
    }
    if (firstNonEmpty !== undefined) {
        return firstNonEmpty;
    }
    return "";
}
//# sourceMappingURL=i18n.js.map