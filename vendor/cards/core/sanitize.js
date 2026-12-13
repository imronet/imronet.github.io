const ASCII_CONTROL_RE = /[\u0000-\u001F\u007F]/;
const UNSAFE_TEXT_CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;
const COMBINING_DIACRITICS_RE = /[\u0300-\u036f]/g;
const WHITESPACE_RUN_RE = /\s+/g;
const DANGEROUS_SCHEME_RE = /^(?:javascript|vbscript|data|blob|file)\s*:/i;
const HTTP_OR_HTTPS_RE = /^https?:\/\//i;
const HTTPS_ONLY_RE = /^https:\/\//i;
const MAILTO_RE = /^mailto:/i;
function decodePercentSequences(input) {
    let current = input;
    for (let i = 0; i < 3; i += 1) {
        const next = current.replace(/%([0-9a-fA-F]{2})/g, (_match, hex) => String.fromCharCode(Number.parseInt(hex, 16)));
        if (next === current) {
            break;
        }
        current = next;
    }
    return current;
}
function hasDangerousScheme(value) {
    if (DANGEROUS_SCHEME_RE.test(value)) {
        return true;
    }
    const decoded = decodePercentSequences(value);
    const compact = decoded.replace(/[\u0000-\u0020\u007F]+/g, "");
    return DANGEROUS_SCHEME_RE.test(compact);
}
function isValidHostname(hostname) {
    if (hostname.length === 0) {
        return false;
    }
    if (hostname.startsWith(".") || hostname.endsWith(".") || hostname.includes("..")) {
        return false;
    }
    return true;
}
function parseHttpUrl(value, httpsOnly) {
    if (httpsOnly ? !HTTPS_ONLY_RE.test(value) : !HTTP_OR_HTTPS_RE.test(value)) {
        return null;
    }
    let parsed;
    try {
        parsed = new URL(value);
    }
    catch {
        return null;
    }
    if (httpsOnly) {
        if (parsed.protocol !== "https:") {
            return null;
        }
    }
    else if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        return null;
    }
    if (!isValidHostname(parsed.hostname)) {
        return null;
    }
    return parsed;
}
export function sanitizeUrl(raw, context = "link") {
    if (typeof raw !== "string") {
        return null;
    }
    if (ASCII_CONTROL_RE.test(raw)) {
        return null;
    }
    const trimmed = raw.trim();
    if (trimmed.length === 0) {
        return null;
    }
    if (trimmed.startsWith("//") ||
        trimmed.startsWith("\\\\") ||
        trimmed.startsWith("/\\") ||
        trimmed.startsWith("\\/")) {
        return null;
    }
    if (hasDangerousScheme(trimmed)) {
        return null;
    }
    if (context === "embed") {
        return parseHttpUrl(trimmed, true) !== null ? trimmed : null;
    }
    if (context === "media") {
        if (trimmed.startsWith("/") || trimmed.startsWith("./") || trimmed.startsWith("../")) {
            return trimmed;
        }
        return parseHttpUrl(trimmed, false) !== null ? trimmed : null;
    }
    // "link" context
    if (trimmed.startsWith("/") ||
        trimmed.startsWith("./") ||
        trimmed.startsWith("../") ||
        trimmed.startsWith("#")) {
        return trimmed;
    }
    if (MAILTO_RE.test(trimmed)) {
        const rest = trimmed.slice("mailto:".length).trim();
        if (rest.length === 0) {
            return null;
        }
        try {
            const parsed = new URL(trimmed);
            return parsed.protocol === "mailto:" ? trimmed : null;
        }
        catch {
            return null;
        }
    }
    return parseHttpUrl(trimmed, false) !== null ? trimmed : null;
}
export function isSafeUrl(raw, context = "link") {
    return sanitizeUrl(raw, context) !== null;
}
export function sanitizePlainText(input) {
    if (typeof input !== "string") {
        return "";
    }
    return input.replace(UNSAFE_TEXT_CONTROL_RE, "");
}
export function normalizeQuery(input) {
    if (typeof input !== "string") {
        return "";
    }
    return input
        .normalize("NFD")
        .replace(COMBINING_DIACRITICS_RE, "")
        .toLowerCase()
        .replace(WHITESPACE_RUN_RE, " ")
        .trim();
}
//# sourceMappingURL=sanitize.js.map