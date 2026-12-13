import { resolveLocalizedText } from "./i18n.js";
import { sanitizePlainText } from "./sanitize.js";
export function isApplePlatform(platform) {
    const source = platform ??
        (typeof navigator !== "undefined"
            ? (navigator.userAgentData?.platform ??
                navigator.platform ??
                navigator.userAgent ??
                "")
            : "");
    return /mac|iphone|ipad|ipod/i.test(source);
}
export function isCooperativeZoomModifier(event) {
    return Boolean(event.ctrlKey || event.metaKey);
}
export function resolveMapZoomHint(options = {}) {
    const { locale, isMac, platform, hintText } = options;
    if (hintText !== undefined) {
        return sanitizePlainText(resolveLocalizedText(hintText, locale, "en"));
    }
    const es = Boolean(locale && locale.trim().toLowerCase().startsWith("es"));
    const mac = isMac ?? isApplePlatform(platform);
    const key = mac ? "Cmd" : "Ctrl";
    return es
        ? `Usa ${key} + scroll para hacer zoom`
        : `Use ${key} + scroll to zoom the map`;
}
//# sourceMappingURL=map-zoom.js.map