import { isSafeUrl } from "./sanitize.js";
import { CALENDAR_DAY_STATUSES, CALENDAR_LEGEND_VARIANTS, CALENDAR_WEEK_STARTS, CARD_ACTION_VARIANTS, CARD_ARCHETYPES, CARD_CALLOUT_VARIANTS, CARD_DENSITIES, CARD_ID_PATTERN, CARD_PRIORITIES, CARD_SLOT_ID_PATTERN, CARD_SLOT_NAMES, CARD_STATES, CARD_TILES, CARD_TONES, CARD_ZONES, GALLERY_ASPECT_RATIOS, GALLERY_LAYOUTS, LOCALE_KEY_PATTERN, MEDIA_ASPECT_RATIOS, MEDIA_PLAYBACK_STATES, MEDIA_VARIANTS, SEMANTIC_VARIANTS, STEP_FIELD_KINDS, STREAM_ROLES, STREAM_TOOL_STATUSES, STREAM_TURN_STATUSES, TABLE_COLUMN_ALIGNS, } from "./types.js";
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const BASE_KEYS = [
    "$schema",
    "id",
    "type",
    "zone",
    "tile",
    "density",
    "tone",
    "priority",
    "collapsible",
    "defaultCollapsed",
    "collapsedSummary",
    "expandable",
    "state",
    "slots",
    "header",
    "metaStrip",
    "callouts",
    "note",
    "emptyState",
    "footer",
];
const ARCHETYPE_KEYS = {
    hero: ["emblem", "badges", "actions"],
    telemetry: ["kpis", "meters", "nodes"],
    dossier: ["fields", "bio", "chips"],
    list: ["items", "scrollable", "maxVisible"],
    step: ["stepNumber", "tag", "sections", "choices", "fields"],
    gallery: ["layout", "aspectRatio", "lightbox", "items"],
    map: ["place", "sector", "lat", "lng", "externalUrl", "embedUrl", "adaptiveFilter", "waypoints"],
    calendar: ["year", "month", "weekStartsOn", "legend", "days"],
    table: ["columns", "rows", "selectable", "bulkActions", "stickyHeader", "stackedMobile", "caption"],
    media: ["variant", "aspectRatio", "maxItems", "items"],
    stream: ["turns", "composer"],
};
const ARCHETYPE_ALLOWED_KEY_SETS = {
    hero: new Set([...BASE_KEYS, ...ARCHETYPE_KEYS.hero]),
    telemetry: new Set([...BASE_KEYS, ...ARCHETYPE_KEYS.telemetry]),
    dossier: new Set([...BASE_KEYS, ...ARCHETYPE_KEYS.dossier]),
    list: new Set([...BASE_KEYS, ...ARCHETYPE_KEYS.list]),
    step: new Set([...BASE_KEYS, ...ARCHETYPE_KEYS.step]),
    gallery: new Set([...BASE_KEYS, ...ARCHETYPE_KEYS.gallery]),
    map: new Set([...BASE_KEYS, ...ARCHETYPE_KEYS.map]),
    calendar: new Set([...BASE_KEYS, ...ARCHETYPE_KEYS.calendar]),
    table: new Set([...BASE_KEYS, ...ARCHETYPE_KEYS.table]),
    media: new Set([...BASE_KEYS, ...ARCHETYPE_KEYS.media]),
    stream: new Set([...BASE_KEYS, ...ARCHETYPE_KEYS.stream]),
};
const ALL_SLOT_KEYS = new Set(CARD_SLOT_NAMES);
const HEADER_KEYS = new Set(["kicker", "title", "subtitle", "badge", "status"]);
const BADGE_KEYS = new Set(["label", "variant"]);
const MEDIA_ITEM_KEYS = new Set([
    "id", "title", "subtitle", "meta", "coverUrl", "coverAlt", "badge",
    "playable", "playbackState", "actionLabel", "actionId", "externalUrl",
]);
const STATUS_KEYS = new Set(["label", "variant", "pulse"]);
const ACTION_KEYS = new Set(["id", "label", "variant", "href", "disabled"]);
const META_ITEM_KEYS = new Set(["label", "value", "accent", "href", "actionId"]);
const CALLOUT_KEYS = new Set(["variant", "title", "text"]);
const NOTE_KEYS = new Set(["kicker", "text"]);
const EMPTY_STATE_KEYS = new Set(["code", "message", "actionLabel", "actionId"]);
const FOOTER_KEYS = new Set(["left", "right", "actions"]);
const HERO_TEXT_EMBLEM_KEYS = new Set(["kind", "value"]);
const HERO_IMAGE_EMBLEM_KEYS = new Set(["kind", "src", "alt"]);
const TELEMETRY_KPI_KEYS = new Set(["label", "value", "delta", "variant"]);
const TELEMETRY_METER_KEYS = new Set(["label", "used", "total", "unit", "variant"]);
const TELEMETRY_NODE_KEYS = new Set(["label", "value", "meta", "variant"]);
const DOSSIER_FIELD_KEYS = new Set(["key", "value", "mono"]);
const LIST_ITEM_KEYS = new Set([
    "id",
    "index",
    "title",
    "subtitle",
    "badge",
    "meta",
    "actionId",
    "active",
]);
const STEP_SECTION_KEYS = new Set(["title", "body", "metaStrip", "callouts"]);
const STEP_CHOICE_GROUP_KEYS = new Set(["id", "label", "options"]);
const STEP_CHOICE_OPTION_KEYS = new Set(["value", "title", "description", "selected"]);
const STEP_FIELD_KEYS = new Set(["id", "label", "placeholder", "value", "kind"]);
const GALLERY_ITEM_KEYS = new Set(["id", "src", "alt", "title", "caption", "meta"]);
const MAP_WAYPOINT_KEYS = new Set([
    "id",
    "label",
    "sector",
    "lat",
    "lng",
    "externalUrl",
    "embedUrl",
]);
const CALENDAR_LEGEND_KEYS = new Set(["label", "variant"]);
const CALENDAR_DAY_KEYS = new Set(["date", "status", "marker", "label", "actionId"]);
const TABLE_COLUMN_KEYS = new Set(["key", "label", "align", "mono", "width"]);
const TABLE_CELL_OBJECT_KEYS = new Set(["text", "badge", "tone"]);
const TABLE_ROW_KEYS = new Set(["id", "cells", "selected", "detail", "disabled"]);
const STREAM_TURN_KEYS = new Set(["id", "role", "author", "timestamp", "content", "status", "toolEvents", "groundedCards"]);
const STREAM_TOOL_KEYS = new Set(["id", "label", "status", "detail"]);
const STREAM_COMPOSER_KEYS = new Set(["enabled", "placeholder", "submitLabel", "stopLabel", "hint", "streaming", "disabled"]);
function isPlainObject(value) {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return false;
    }
    const proto = Object.getPrototypeOf(value);
    return proto === Object.prototype || proto === null;
}
function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
}
function joinPath(base, key) {
    return `${base}.${key}`;
}
function joinIndex(base, index) {
    return `${base}[${index}]`;
}
function pushError(errors, path, field, code, message) {
    errors.push({ path, field, code, message });
}
function checkUnknownProperties(obj, allowed, basePath, errors) {
    const keys = Object.keys(obj).sort();
    for (const key of keys) {
        if (!allowed.has(key)) {
            pushError(errors, joinPath(basePath, key), key, "UNKNOWN_PROPERTY", `Unknown property "${key}".`);
        }
    }
}
function checkNonEmptyString(obj, key, basePath, required, errors) {
    const path = joinPath(basePath, key);
    if (!hasOwn(obj, key)) {
        if (required) {
            pushError(errors, path, key, "REQUIRED_FIELD", `Missing required string "${key}".`);
        }
        return undefined;
    }
    const val = obj[key];
    if (typeof val !== "string") {
        pushError(errors, path, key, "INVALID_TYPE", `Expected "${key}" to be a string.`);
        return undefined;
    }
    if (val.trim().length === 0) {
        pushError(errors, path, key, "EMPTY_STRING", `Expected "${key}" to be a non-empty string.`);
        return undefined;
    }
    return val;
}
function checkSafeUrl(obj, key, basePath, required, context, errors) {
    const val = checkNonEmptyString(obj, key, basePath, required, errors);
    if (val !== undefined && !isSafeUrl(val, context)) {
        pushError(errors, joinPath(basePath, key), key, "UNSAFE_URL", `Unsafe or disallowed URL for "${key}" in "${context}" context.`);
        return undefined;
    }
    return val;
}
function validateLocalizedTextValue(val, path, field, errors) {
    if (typeof val === "string") {
        if (val.trim().length === 0) {
            pushError(errors, path, field, "EMPTY_STRING", `Expected "${field}" to be a non-empty string.`);
        }
        return;
    }
    if (!isPlainObject(val)) {
        pushError(errors, path, field, "INVALID_TYPE", `Expected "${field}" to be a string or a localized text dictionary.`);
        return;
    }
    const localeKeys = Object.keys(val).sort();
    if (localeKeys.length === 0) {
        pushError(errors, path, field, "EMPTY_LOCALIZED_TEXT", `Expected "${field}" localized dictionary to contain at least one locale entry.`);
        return;
    }
    for (const localeKey of localeKeys) {
        const localePath = joinPath(path, localeKey);
        if (!LOCALE_KEY_PATTERN.test(localeKey)) {
            pushError(errors, localePath, localeKey, "INVALID_LOCALE", `Invalid locale key "${localeKey}" (must match ${LOCALE_KEY_PATTERN.source}).`);
            continue;
        }
        const entry = val[localeKey];
        if (typeof entry !== "string") {
            pushError(errors, localePath, localeKey, "INVALID_TYPE", `Expected localized text for "${localeKey}" to be a string.`);
        }
        else if (entry.trim().length === 0) {
            pushError(errors, localePath, localeKey, "EMPTY_STRING", `Expected localized text for "${localeKey}" to be a non-empty string.`);
        }
    }
}
function checkLocalizedText(obj, key, basePath, required, errors) {
    const path = joinPath(basePath, key);
    if (!hasOwn(obj, key)) {
        if (required) {
            pushError(errors, path, key, "REQUIRED_FIELD", `Missing required localized text "${key}".`);
        }
        return;
    }
    validateLocalizedTextValue(obj[key], path, key, errors);
}
function checkOptionalRawString(obj, key, basePath, errors) {
    if (!hasOwn(obj, key)) {
        return;
    }
    const path = joinPath(basePath, key);
    if (typeof obj[key] !== "string") {
        pushError(errors, path, key, "INVALID_TYPE", `Expected "${key}" to be a string.`);
    }
}
function checkBoolean(obj, key, basePath, required, errors) {
    const path = joinPath(basePath, key);
    if (!hasOwn(obj, key)) {
        if (required) {
            pushError(errors, path, key, "REQUIRED_FIELD", `Missing required boolean "${key}".`);
        }
        return;
    }
    if (typeof obj[key] !== "boolean") {
        pushError(errors, path, key, "INVALID_TYPE", `Expected "${key}" to be a boolean.`);
    }
}
function checkEnum(obj, key, basePath, allowed, required, errors) {
    const path = joinPath(basePath, key);
    if (!hasOwn(obj, key)) {
        if (required) {
            pushError(errors, path, key, "REQUIRED_FIELD", `Missing required field "${key}" (expected one of: ${allowed.join(", ")}).`);
        }
        return undefined;
    }
    const val = obj[key];
    if (typeof val !== "string") {
        pushError(errors, path, key, "INVALID_TYPE", `Expected "${key}" to be one of: ${allowed.join(", ")}.`);
        return undefined;
    }
    if (!allowed.includes(val)) {
        pushError(errors, path, key, "INVALID_ENUM", `Invalid value "${val}" for "${key}" (expected one of: ${allowed.join(", ")}).`);
        return undefined;
    }
    return val;
}
function checkNumber(obj, key, basePath, constraint, errors) {
    const path = joinPath(basePath, key);
    if (!hasOwn(obj, key)) {
        if (constraint.required) {
            pushError(errors, path, key, "REQUIRED_FIELD", `Missing required number "${key}".`);
        }
        return undefined;
    }
    const val = obj[key];
    if (typeof val !== "number") {
        pushError(errors, path, key, "INVALID_TYPE", `Expected "${key}" to be a number.`);
        return undefined;
    }
    if (!Number.isFinite(val)) {
        pushError(errors, path, key, "INVALID_NUMBER", `Expected "${key}" to be a finite number.`);
        return undefined;
    }
    if (constraint.integer && !Number.isInteger(val)) {
        pushError(errors, path, key, "INVALID_INTEGER", `Expected "${key}" to be an integer.`);
        return undefined;
    }
    if (constraint.min !== undefined && val < constraint.min) {
        pushError(errors, path, key, "OUT_OF_RANGE", `Expected "${key}" to be >= ${constraint.min}, received ${val}.`);
        return undefined;
    }
    if (constraint.exclusiveMin !== undefined && val <= constraint.exclusiveMin) {
        pushError(errors, path, key, "OUT_OF_RANGE", `Expected "${key}" to be > ${constraint.exclusiveMin}, received ${val}.`);
        return undefined;
    }
    if (constraint.max !== undefined && val > constraint.max) {
        pushError(errors, path, key, "OUT_OF_RANGE", `Expected "${key}" to be <= ${constraint.max}, received ${val}.`);
        return undefined;
    }
    return val;
}
function isLeapYear(year) {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}
function daysInMonth(year, month) {
    switch (month) {
        case 2:
            return isLeapYear(year) ? 29 : 28;
        case 4:
        case 6:
        case 9:
        case 11:
            return 30;
        default:
            return 31;
    }
}
export function isValidIsoDate(value) {
    if (!ISO_DATE_RE.test(value)) {
        return false;
    }
    const year = Number(value.slice(0, 4));
    const month = Number(value.slice(5, 7));
    const day = Number(value.slice(8, 10));
    if (month < 1 || month > 12) {
        return false;
    }
    const maxDay = daysInMonth(year, month);
    return day >= 1 && day <= maxDay;
}
function checkArray(obj, key, basePath, required, minItems, validateItem, errors) {
    const path = joinPath(basePath, key);
    if (!hasOwn(obj, key)) {
        if (required) {
            pushError(errors, path, key, "REQUIRED_FIELD", `Missing required array "${key}".`);
        }
        return;
    }
    const val = obj[key];
    if (!Array.isArray(val)) {
        pushError(errors, path, key, "INVALID_TYPE", `Expected "${key}" to be an array.`);
        return;
    }
    if (val.length < minItems) {
        pushError(errors, path, key, "EMPTY_ARRAY", `Expected "${key}" to contain at least ${minItems} item(s).`);
        return;
    }
    for (let i = 0; i < val.length; i += 1) {
        validateItem(val[i], joinIndex(path, i), key);
    }
}
function validateSlots(value, path, archetype, errors) {
    if (!isPlainObject(value)) {
        pushError(errors, path, "slots", "INVALID_TYPE", 'Expected "slots" to be an object.');
        return;
    }
    const keys = Object.keys(value).sort();
    for (const key of keys) {
        const slotPath = joinPath(path, key);
        if (!ALL_SLOT_KEYS.has(key)) {
            pushError(errors, slotPath, key, "UNKNOWN_PROPERTY", `Unknown slot key "${key}".`);
            continue;
        }
        if (key === "map-canvas" && archetype !== undefined && archetype !== "map") {
            pushError(errors, slotPath, key, "INVALID_SLOT", 'Slot "map-canvas" is only allowed on cards with type "map".');
            continue;
        }
        const slotId = checkNonEmptyString(value, key, path, true, errors);
        if (slotId !== undefined && !CARD_SLOT_ID_PATTERN.test(slotId)) {
            pushError(errors, slotPath, key, "INVALID_PATTERN", `Invalid slot identifier "${slotId}" for "${key}" (must match ${CARD_SLOT_ID_PATTERN.source}).`);
        }
    }
}
function validateBadge(value, path, field, errors) {
    if (!isPlainObject(value)) {
        pushError(errors, path, field, "INVALID_TYPE", `Expected "${field}" to be an object.`);
        return;
    }
    checkUnknownProperties(value, BADGE_KEYS, path, errors);
    checkLocalizedText(value, "label", path, true, errors);
    checkEnum(value, "variant", path, SEMANTIC_VARIANTS, false, errors);
}
function validateStatus(value, path, field, errors) {
    if (!isPlainObject(value)) {
        pushError(errors, path, field, "INVALID_TYPE", `Expected "${field}" to be an object.`);
        return;
    }
    checkUnknownProperties(value, STATUS_KEYS, path, errors);
    checkLocalizedText(value, "label", path, true, errors);
    checkEnum(value, "variant", path, SEMANTIC_VARIANTS, false, errors);
    checkBoolean(value, "pulse", path, false, errors);
}
function validateAction(value, path, field, errors) {
    if (!isPlainObject(value)) {
        pushError(errors, path, field, "INVALID_TYPE", `Expected "${field}" item to be an object.`);
        return;
    }
    checkUnknownProperties(value, ACTION_KEYS, path, errors);
    checkNonEmptyString(value, "id", path, true, errors);
    checkLocalizedText(value, "label", path, true, errors);
    checkEnum(value, "variant", path, CARD_ACTION_VARIANTS, false, errors);
    checkSafeUrl(value, "href", path, false, "link", errors);
    checkBoolean(value, "disabled", path, false, errors);
}
function validateHeader(value, path, errors) {
    if (!isPlainObject(value)) {
        pushError(errors, path, "header", "INVALID_TYPE", 'Expected "header" to be an object.');
        return;
    }
    checkUnknownProperties(value, HEADER_KEYS, path, errors);
    checkLocalizedText(value, "kicker", path, false, errors);
    checkLocalizedText(value, "title", path, true, errors);
    checkLocalizedText(value, "subtitle", path, false, errors);
    if (hasOwn(value, "badge")) {
        validateBadge(value.badge, joinPath(path, "badge"), "badge", errors);
    }
    if (hasOwn(value, "status")) {
        validateStatus(value.status, joinPath(path, "status"), "status", errors);
    }
}
function validateMetaItem(value, path, field, errors) {
    if (!isPlainObject(value)) {
        pushError(errors, path, field, "INVALID_TYPE", `Expected "${field}" item to be an object.`);
        return;
    }
    checkUnknownProperties(value, META_ITEM_KEYS, path, errors);
    checkLocalizedText(value, "label", path, false, errors);
    checkLocalizedText(value, "value", path, true, errors);
    checkBoolean(value, "accent", path, false, errors);
    checkSafeUrl(value, "href", path, false, "link", errors);
    checkNonEmptyString(value, "actionId", path, false, errors);
}
function validateCallout(value, path, field, errors) {
    if (!isPlainObject(value)) {
        pushError(errors, path, field, "INVALID_TYPE", `Expected "${field}" item to be an object.`);
        return;
    }
    checkUnknownProperties(value, CALLOUT_KEYS, path, errors);
    checkEnum(value, "variant", path, CARD_CALLOUT_VARIANTS, true, errors);
    checkLocalizedText(value, "title", path, false, errors);
    checkLocalizedText(value, "text", path, true, errors);
}
function validateNote(value, path, errors) {
    if (!isPlainObject(value)) {
        pushError(errors, path, "note", "INVALID_TYPE", 'Expected "note" to be an object.');
        return;
    }
    checkUnknownProperties(value, NOTE_KEYS, path, errors);
    checkLocalizedText(value, "kicker", path, false, errors);
    checkLocalizedText(value, "text", path, true, errors);
}
function validateEmptyState(value, path, errors) {
    if (!isPlainObject(value)) {
        pushError(errors, path, "emptyState", "INVALID_TYPE", 'Expected "emptyState" to be an object.');
        return;
    }
    checkUnknownProperties(value, EMPTY_STATE_KEYS, path, errors);
    checkNonEmptyString(value, "code", path, false, errors);
    checkLocalizedText(value, "message", path, true, errors);
    checkLocalizedText(value, "actionLabel", path, false, errors);
    checkNonEmptyString(value, "actionId", path, false, errors);
}
function validateFooter(value, path, errors) {
    if (!isPlainObject(value)) {
        pushError(errors, path, "footer", "INVALID_TYPE", 'Expected "footer" to be an object.');
        return;
    }
    checkUnknownProperties(value, FOOTER_KEYS, path, errors);
    checkLocalizedText(value, "left", path, false, errors);
    checkLocalizedText(value, "right", path, false, errors);
    checkArray(value, "actions", path, false, 0, (item, itemPath, field) => validateAction(item, itemPath, field, errors), errors);
}
function validateHero(obj, errors) {
    if (hasOwn(obj, "emblem")) {
        const emblemPath = "$.emblem";
        const emblem = obj.emblem;
        if (!isPlainObject(emblem)) {
            pushError(errors, emblemPath, "emblem", "INVALID_TYPE", 'Expected "emblem" to be an object.');
        }
        else {
            const kind = checkEnum(emblem, "kind", emblemPath, ["text", "image"], true, errors);
            if (kind === "text") {
                checkUnknownProperties(emblem, HERO_TEXT_EMBLEM_KEYS, emblemPath, errors);
                checkNonEmptyString(emblem, "value", emblemPath, true, errors);
            }
            else if (kind === "image") {
                checkUnknownProperties(emblem, HERO_IMAGE_EMBLEM_KEYS, emblemPath, errors);
                checkSafeUrl(emblem, "src", emblemPath, true, "media", errors);
                checkLocalizedText(emblem, "alt", emblemPath, true, errors);
            }
        }
    }
    checkArray(obj, "badges", "$", false, 0, (item, itemPath, field) => validateBadge(item, itemPath, field, errors), errors);
    checkArray(obj, "actions", "$", false, 0, (item, itemPath, field) => validateAction(item, itemPath, field, errors), errors);
}
function validateTelemetry(obj, errors) {
    checkArray(obj, "kpis", "$", false, 0, (item, itemPath, field) => {
        if (!isPlainObject(item)) {
            pushError(errors, itemPath, field, "INVALID_TYPE", 'Expected "kpis" item to be an object.');
            return;
        }
        checkUnknownProperties(item, TELEMETRY_KPI_KEYS, itemPath, errors);
        checkLocalizedText(item, "label", itemPath, true, errors);
        checkLocalizedText(item, "value", itemPath, true, errors);
        checkLocalizedText(item, "delta", itemPath, false, errors);
        checkEnum(item, "variant", itemPath, SEMANTIC_VARIANTS, false, errors);
    }, errors);
    checkArray(obj, "meters", "$", false, 0, (item, itemPath, field) => {
        if (!isPlainObject(item)) {
            pushError(errors, itemPath, field, "INVALID_TYPE", 'Expected "meters" item to be an object.');
            return;
        }
        checkUnknownProperties(item, TELEMETRY_METER_KEYS, itemPath, errors);
        checkLocalizedText(item, "label", itemPath, true, errors);
        checkNumber(item, "used", itemPath, { required: true, min: 0 }, errors);
        checkNumber(item, "total", itemPath, { required: true, exclusiveMin: 0 }, errors);
        checkLocalizedText(item, "unit", itemPath, false, errors);
        checkEnum(item, "variant", itemPath, SEMANTIC_VARIANTS, false, errors);
    }, errors);
    checkArray(obj, "nodes", "$", false, 0, (item, itemPath, field) => {
        if (!isPlainObject(item)) {
            pushError(errors, itemPath, field, "INVALID_TYPE", 'Expected "nodes" item to be an object.');
            return;
        }
        checkUnknownProperties(item, TELEMETRY_NODE_KEYS, itemPath, errors);
        checkLocalizedText(item, "label", itemPath, true, errors);
        checkLocalizedText(item, "value", itemPath, true, errors);
        checkLocalizedText(item, "meta", itemPath, false, errors);
        checkEnum(item, "variant", itemPath, SEMANTIC_VARIANTS, false, errors);
    }, errors);
}
function validateDossier(obj, errors) {
    checkArray(obj, "fields", "$", true, 1, (item, itemPath, field) => {
        if (!isPlainObject(item)) {
            pushError(errors, itemPath, field, "INVALID_TYPE", 'Expected "fields" item to be an object.');
            return;
        }
        checkUnknownProperties(item, DOSSIER_FIELD_KEYS, itemPath, errors);
        checkLocalizedText(item, "key", itemPath, true, errors);
        checkLocalizedText(item, "value", itemPath, true, errors);
        checkBoolean(item, "mono", itemPath, false, errors);
    }, errors);
    checkLocalizedText(obj, "bio", "$", false, errors);
    checkArray(obj, "chips", "$", false, 0, (item, itemPath, field) => {
        validateLocalizedTextValue(item, itemPath, field, errors);
    }, errors);
}
function validateList(obj, errors) {
    checkArray(obj, "items", "$", true, 1, (item, itemPath, field) => {
        if (!isPlainObject(item)) {
            pushError(errors, itemPath, field, "INVALID_TYPE", 'Expected "items" entry to be an object.');
            return;
        }
        checkUnknownProperties(item, LIST_ITEM_KEYS, itemPath, errors);
        checkNonEmptyString(item, "id", itemPath, true, errors);
        checkNonEmptyString(item, "index", itemPath, false, errors);
        checkLocalizedText(item, "title", itemPath, true, errors);
        checkLocalizedText(item, "subtitle", itemPath, false, errors);
        if (hasOwn(item, "badge")) {
            validateBadge(item.badge, joinPath(itemPath, "badge"), "badge", errors);
        }
        checkLocalizedText(item, "meta", itemPath, false, errors);
        checkNonEmptyString(item, "actionId", itemPath, false, errors);
        checkBoolean(item, "active", itemPath, false, errors);
    }, errors);
    checkBoolean(obj, "scrollable", "$", false, errors);
    checkNumber(obj, "maxVisible", "$", { required: false, integer: true, min: 1 }, errors);
}
function validateStep(obj, errors) {
    checkNonEmptyString(obj, "stepNumber", "$", true, errors);
    if (hasOwn(obj, "tag")) {
        validateBadge(obj.tag, "$.tag", "tag", errors);
    }
    checkArray(obj, "sections", "$", false, 0, (item, itemPath, field) => {
        if (!isPlainObject(item)) {
            pushError(errors, itemPath, field, "INVALID_TYPE", 'Expected "sections" item to be an object.');
            return;
        }
        checkUnknownProperties(item, STEP_SECTION_KEYS, itemPath, errors);
        checkLocalizedText(item, "title", itemPath, true, errors);
        checkLocalizedText(item, "body", itemPath, false, errors);
        checkArray(item, "metaStrip", itemPath, false, 0, (metaItem, metaPath, metaField) => validateMetaItem(metaItem, metaPath, metaField, errors), errors);
        checkArray(item, "callouts", itemPath, false, 0, (calloutItem, calloutPath, calloutField) => validateCallout(calloutItem, calloutPath, calloutField, errors), errors);
    }, errors);
    checkArray(obj, "choices", "$", false, 0, (group, groupPath, field) => {
        if (!isPlainObject(group)) {
            pushError(errors, groupPath, field, "INVALID_TYPE", 'Expected "choices" item to be an object.');
            return;
        }
        checkUnknownProperties(group, STEP_CHOICE_GROUP_KEYS, groupPath, errors);
        checkNonEmptyString(group, "id", groupPath, true, errors);
        checkLocalizedText(group, "label", groupPath, true, errors);
        checkArray(group, "options", groupPath, true, 1, (opt, optPath, optField) => {
            if (!isPlainObject(opt)) {
                pushError(errors, optPath, optField, "INVALID_TYPE", 'Expected "options" item to be an object.');
                return;
            }
            checkUnknownProperties(opt, STEP_CHOICE_OPTION_KEYS, optPath, errors);
            checkNonEmptyString(opt, "value", optPath, true, errors);
            checkLocalizedText(opt, "title", optPath, true, errors);
            checkLocalizedText(opt, "description", optPath, false, errors);
            checkBoolean(opt, "selected", optPath, false, errors);
        }, errors);
    }, errors);
    checkArray(obj, "fields", "$", false, 0, (item, itemPath, field) => {
        if (!isPlainObject(item)) {
            pushError(errors, itemPath, field, "INVALID_TYPE", 'Expected "fields" item to be an object.');
            return;
        }
        checkUnknownProperties(item, STEP_FIELD_KEYS, itemPath, errors);
        checkNonEmptyString(item, "id", itemPath, true, errors);
        checkLocalizedText(item, "label", itemPath, true, errors);
        checkLocalizedText(item, "placeholder", itemPath, false, errors);
        checkOptionalRawString(item, "value", itemPath, errors);
        checkEnum(item, "kind", itemPath, STEP_FIELD_KINDS, false, errors);
    }, errors);
}
function validateGallery(obj, errors) {
    checkEnum(obj, "layout", "$", GALLERY_LAYOUTS, false, errors);
    checkEnum(obj, "aspectRatio", "$", GALLERY_ASPECT_RATIOS, false, errors);
    checkBoolean(obj, "lightbox", "$", false, errors);
    checkArray(obj, "items", "$", true, 1, (item, itemPath, field) => {
        if (!isPlainObject(item)) {
            pushError(errors, itemPath, field, "INVALID_TYPE", 'Expected "items" entry to be an object.');
            return;
        }
        checkUnknownProperties(item, GALLERY_ITEM_KEYS, itemPath, errors);
        checkNonEmptyString(item, "id", itemPath, true, errors);
        checkSafeUrl(item, "src", itemPath, true, "media", errors);
        checkLocalizedText(item, "alt", itemPath, true, errors);
        checkLocalizedText(item, "title", itemPath, false, errors);
        checkLocalizedText(item, "caption", itemPath, false, errors);
        checkLocalizedText(item, "meta", itemPath, false, errors);
    }, errors);
}
function validateMap(obj, errors) {
    checkLocalizedText(obj, "place", "$", true, errors);
    checkLocalizedText(obj, "sector", "$", false, errors);
    checkNumber(obj, "lat", "$", { required: true, min: -90, max: 90 }, errors);
    checkNumber(obj, "lng", "$", { required: true, min: -180, max: 180 }, errors);
    checkSafeUrl(obj, "externalUrl", "$", false, "link", errors);
    checkSafeUrl(obj, "embedUrl", "$", false, "embed", errors);
    checkBoolean(obj, "adaptiveFilter", "$", false, errors);
    checkArray(obj, "waypoints", "$", false, 0, (item, itemPath, field) => {
        if (!isPlainObject(item)) {
            pushError(errors, itemPath, field, "INVALID_TYPE", 'Expected "waypoints" entry to be an object.');
            return;
        }
        checkUnknownProperties(item, MAP_WAYPOINT_KEYS, itemPath, errors);
        checkNonEmptyString(item, "id", itemPath, true, errors);
        checkLocalizedText(item, "label", itemPath, true, errors);
        checkLocalizedText(item, "sector", itemPath, false, errors);
        checkNumber(item, "lat", itemPath, { required: true, min: -90, max: 90 }, errors);
        checkNumber(item, "lng", itemPath, { required: true, min: -180, max: 180 }, errors);
        checkSafeUrl(item, "externalUrl", itemPath, false, "link", errors);
        checkSafeUrl(item, "embedUrl", itemPath, false, "embed", errors);
    }, errors);
}
function validateCalendar(obj, errors) {
    checkNumber(obj, "year", "$", { required: true, integer: true, min: 1970, max: 2100 }, errors);
    checkNumber(obj, "month", "$", { required: true, integer: true, min: 1, max: 12 }, errors);
    checkEnum(obj, "weekStartsOn", "$", CALENDAR_WEEK_STARTS, false, errors);
    checkArray(obj, "legend", "$", false, 0, (item, itemPath, field) => {
        if (!isPlainObject(item)) {
            pushError(errors, itemPath, field, "INVALID_TYPE", 'Expected "legend" entry to be an object.');
            return;
        }
        checkUnknownProperties(item, CALENDAR_LEGEND_KEYS, itemPath, errors);
        checkLocalizedText(item, "label", itemPath, true, errors);
        checkEnum(item, "variant", itemPath, CALENDAR_LEGEND_VARIANTS, true, errors);
    }, errors);
    checkArray(obj, "days", "$", true, 1, (item, itemPath, field) => {
        if (!isPlainObject(item)) {
            pushError(errors, itemPath, field, "INVALID_TYPE", 'Expected "days" entry to be an object.');
            return;
        }
        checkUnknownProperties(item, CALENDAR_DAY_KEYS, itemPath, errors);
        const dateVal = checkNonEmptyString(item, "date", itemPath, true, errors);
        if (dateVal !== undefined && !isValidIsoDate(dateVal)) {
            pushError(errors, joinPath(itemPath, "date"), "date", "INVALID_DATE", `Invalid calendar date "${dateVal}" (expected valid YYYY-MM-DD).`);
        }
        checkEnum(item, "status", itemPath, CALENDAR_DAY_STATUSES, true, errors);
        checkBoolean(item, "marker", itemPath, false, errors);
        checkLocalizedText(item, "label", itemPath, false, errors);
        checkNonEmptyString(item, "actionId", itemPath, false, errors);
    }, errors);
}
function validateTableCellValue(value, path, field, errors) {
    if (typeof value === "string") {
        validateLocalizedTextValue(value, path, field, errors);
        return;
    }
    if (!isPlainObject(value)) {
        pushError(errors, path, field, "INVALID_TYPE", `Expected table cell "${field}" to be LocalizedText or a { text, badge?, tone? } object.`);
        return;
    }
    const isRichCell = hasOwn(value, "text") || hasOwn(value, "badge") || hasOwn(value, "tone");
    if (!isRichCell) {
        validateLocalizedTextValue(value, path, field, errors);
        return;
    }
    checkUnknownProperties(value, TABLE_CELL_OBJECT_KEYS, path, errors);
    checkLocalizedText(value, "text", path, true, errors);
    if (hasOwn(value, "badge")) {
        validateBadge(value.badge, joinPath(path, "badge"), "badge", errors);
    }
    checkEnum(value, "tone", path, SEMANTIC_VARIANTS, false, errors);
}
function validateTable(obj, errors) {
    const seenColumnKeys = new Set();
    checkArray(obj, "columns", "$", true, 1, (item, itemPath, field) => {
        if (!isPlainObject(item)) {
            pushError(errors, itemPath, field, "INVALID_TYPE", 'Expected "columns" entry to be an object.');
            return;
        }
        checkUnknownProperties(item, TABLE_COLUMN_KEYS, itemPath, errors);
        const colKey = checkNonEmptyString(item, "key", itemPath, true, errors);
        if (colKey !== undefined) {
            if (seenColumnKeys.has(colKey)) {
                pushError(errors, joinPath(itemPath, "key"), "key", "DUPLICATE_COLUMN_KEY", `Duplicate table column key "${colKey}".`);
            }
            else {
                seenColumnKeys.add(colKey);
            }
        }
        checkLocalizedText(item, "label", itemPath, true, errors);
        checkEnum(item, "align", itemPath, TABLE_COLUMN_ALIGNS, false, errors);
        checkBoolean(item, "mono", itemPath, false, errors);
        checkNonEmptyString(item, "width", itemPath, false, errors);
    }, errors);
    const seenRowIds = new Set();
    checkArray(obj, "rows", "$", true, 0, (item, itemPath, field) => {
        if (!isPlainObject(item)) {
            pushError(errors, itemPath, field, "INVALID_TYPE", 'Expected "rows" entry to be an object.');
            return;
        }
        checkUnknownProperties(item, TABLE_ROW_KEYS, itemPath, errors);
        const rowId = checkNonEmptyString(item, "id", itemPath, true, errors);
        if (rowId !== undefined) {
            if (seenRowIds.has(rowId)) {
                pushError(errors, joinPath(itemPath, "id"), "id", "DUPLICATE_ROW_ID", `Duplicate table row id "${rowId}".`);
            }
            else {
                seenRowIds.add(rowId);
            }
        }
        const cellsPath = joinPath(itemPath, "cells");
        if (!hasOwn(item, "cells")) {
            pushError(errors, cellsPath, "cells", "REQUIRED_FIELD", 'Missing required object "cells".');
        }
        else if (!isPlainObject(item.cells)) {
            pushError(errors, cellsPath, "cells", "INVALID_TYPE", 'Expected "cells" to be an object.');
        }
        else {
            const cellKeys = Object.keys(item.cells).sort();
            for (const cellKey of cellKeys) {
                const cellPath = joinPath(cellsPath, cellKey);
                if (cellKey.trim().length === 0) {
                    pushError(errors, cellPath, cellKey, "EMPTY_STRING", "Expected table cell key to be a non-empty string.");
                    continue;
                }
                validateTableCellValue(item.cells[cellKey], cellPath, cellKey, errors);
            }
        }
        checkBoolean(item, "selected", itemPath, false, errors);
        checkLocalizedText(item, "detail", itemPath, false, errors);
        checkBoolean(item, "disabled", itemPath, false, errors);
    }, errors);
    checkBoolean(obj, "selectable", "$", false, errors);
    checkArray(obj, "bulkActions", "$", false, 0, (item, itemPath, field) => validateAction(item, itemPath, field, errors), errors);
    checkBoolean(obj, "stickyHeader", "$", false, errors);
    checkBoolean(obj, "stackedMobile", "$", false, errors);
    checkLocalizedText(obj, "caption", "$", false, errors);
}
function validateMedia(obj, errors) {
    checkEnum(obj, "variant", "$", MEDIA_VARIANTS, false, errors);
    checkEnum(obj, "aspectRatio", "$", MEDIA_ASPECT_RATIOS, false, errors);
    checkNumber(obj, "maxItems", "$", { required: false, integer: true, min: 1 }, errors);
    const seenIds = new Set();
    checkArray(obj, "items", "$", true, 0, (item, path, field) => {
        if (!isPlainObject(item)) {
            pushError(errors, path, field, "INVALID_TYPE", 'Expected "items" entry to be an object.');
            return;
        }
        checkUnknownProperties(item, MEDIA_ITEM_KEYS, path, errors);
        const id = checkNonEmptyString(item, "id", path, true, errors);
        if (id !== undefined) {
            if (seenIds.has(id)) {
                pushError(errors, joinPath(path, "id"), "id", "DUPLICATE_ITEM_ID", `Duplicate media item id "${id}".`);
            }
            seenIds.add(id);
        }
        checkLocalizedText(item, "title", path, true, errors);
        checkLocalizedText(item, "subtitle", path, false, errors);
        checkLocalizedText(item, "meta", path, false, errors);
        checkSafeUrl(item, "coverUrl", path, false, "media", errors);
        checkLocalizedText(item, "coverAlt", path, false, errors);
        if (hasOwn(item, "badge")) {
            validateBadge(item.badge, joinPath(path, "badge"), "badge", errors);
        }
        checkBoolean(item, "playable", path, false, errors);
        checkEnum(item, "playbackState", path, MEDIA_PLAYBACK_STATES, false, errors);
        checkLocalizedText(item, "actionLabel", path, false, errors);
        checkNonEmptyString(item, "actionId", path, false, errors);
        checkSafeUrl(item, "externalUrl", path, false, "link", errors);
    }, errors);
}
function checkStreamId(obj, path, seen, kind, errors) {
    const id = checkNonEmptyString(obj, "id", path, true, errors);
    if (id === undefined)
        return;
    if (seen.has(id)) {
        pushError(errors, joinPath(path, "id"), "id", "DUPLICATE_ITEM_ID", `Duplicate ${kind} id "${id}".`);
    }
    seen.add(id);
}
function validateStream(obj, errors) {
    const seenTurns = new Set();
    checkArray(obj, "turns", "$", true, 0, (turn, path, field) => {
        if (!isPlainObject(turn)) {
            pushError(errors, path, field, "INVALID_TYPE", "Expected a stream turn object.");
            return;
        }
        checkUnknownProperties(turn, STREAM_TURN_KEYS, path, errors);
        checkStreamId(turn, path, seenTurns, "turn", errors);
        checkEnum(turn, "role", path, STREAM_ROLES, true, errors);
        checkLocalizedText(turn, "author", path, false, errors);
        checkNonEmptyString(turn, "timestamp", path, false, errors);
        checkLocalizedText(turn, "content", path, true, errors);
        checkEnum(turn, "status", path, STREAM_TURN_STATUSES, false, errors);
        const seenTools = new Set();
        checkArray(turn, "toolEvents", path, false, 0, (tool, toolPath, toolField) => {
            if (!isPlainObject(tool)) {
                pushError(errors, toolPath, toolField, "INVALID_TYPE", "Expected a tool event object.");
                return;
            }
            checkUnknownProperties(tool, STREAM_TOOL_KEYS, toolPath, errors);
            checkStreamId(tool, toolPath, seenTools, "tool event", errors);
            checkLocalizedText(tool, "label", toolPath, true, errors);
            checkEnum(tool, "status", toolPath, STREAM_TOOL_STATUSES, true, errors);
            checkLocalizedText(tool, "detail", toolPath, false, errors);
        }, errors);
        checkArray(turn, "groundedCards", path, false, 0, (card, cardPath, cardField) => {
            if (isPlainObject(card) && card.type === "stream") {
                pushError(errors, joinPath(cardPath, "type"), "type", "NESTED_STREAM_FORBIDDEN", "Grounded cards cannot be streams.");
                return;
            }
            for (const issue of validateCardSpec(card).errors) {
                errors.push({
                    ...issue,
                    path: cardPath + issue.path.slice(1),
                    field: issue.field === "$" ? cardField : issue.field,
                });
            }
        }, errors);
    }, errors);
    if (hasOwn(obj, "composer")) {
        const composer = obj.composer;
        const path = "$.composer";
        if (!isPlainObject(composer)) {
            pushError(errors, path, "composer", "INVALID_TYPE", "Expected a stream composer object.");
            return;
        }
        checkUnknownProperties(composer, STREAM_COMPOSER_KEYS, path, errors);
        for (const key of ["enabled", "streaming", "disabled"]) {
            checkBoolean(composer, key, path, false, errors);
        }
        for (const key of ["placeholder", "submitLabel", "stopLabel", "hint"]) {
            checkLocalizedText(composer, key, path, false, errors);
        }
    }
}
export function validateCardSpec(input) {
    const errors = [];
    if (!isPlainObject(input)) {
        pushError(errors, "$", "$", "INVALID_TYPE", "Card spec must be a plain JSON object.");
        return { valid: false, errors };
    }
    checkNonEmptyString(input, "$schema", "$", false, errors);
    const id = checkNonEmptyString(input, "id", "$", true, errors);
    if (id !== undefined && !CARD_ID_PATTERN.test(id)) {
        pushError(errors, "$.id", "id", "INVALID_PATTERN", `Invalid card id "${id}" (must match ${CARD_ID_PATTERN.source}).`);
    }
    const archetype = checkEnum(input, "type", "$", CARD_ARCHETYPES, true, errors);
    checkEnum(input, "zone", "$", CARD_ZONES, false, errors);
    checkEnum(input, "tile", "$", CARD_TILES, false, errors);
    checkEnum(input, "density", "$", CARD_DENSITIES, false, errors);
    checkEnum(input, "tone", "$", CARD_TONES, false, errors);
    checkEnum(input, "priority", "$", CARD_PRIORITIES, false, errors);
    checkBoolean(input, "collapsible", "$", false, errors);
    checkBoolean(input, "defaultCollapsed", "$", false, errors);
    checkLocalizedText(input, "collapsedSummary", "$", false, errors);
    checkBoolean(input, "expandable", "$", false, errors);
    checkEnum(input, "state", "$", CARD_STATES, false, errors);
    if (hasOwn(input, "slots")) {
        validateSlots(input.slots, "$.slots", archetype, errors);
    }
    if (!hasOwn(input, "header")) {
        pushError(errors, "$.header", "header", "REQUIRED_FIELD", 'Missing required object "header".');
    }
    else {
        validateHeader(input.header, "$.header", errors);
    }
    checkArray(input, "metaStrip", "$", false, 0, (item, itemPath, field) => validateMetaItem(item, itemPath, field, errors), errors);
    checkArray(input, "callouts", "$", false, 0, (item, itemPath, field) => validateCallout(item, itemPath, field, errors), errors);
    if (hasOwn(input, "note")) {
        validateNote(input.note, "$.note", errors);
    }
    if (hasOwn(input, "emptyState")) {
        validateEmptyState(input.emptyState, "$.emptyState", errors);
    }
    if (hasOwn(input, "footer")) {
        validateFooter(input.footer, "$.footer", errors);
    }
    if (archetype !== undefined) {
        checkUnknownProperties(input, ARCHETYPE_ALLOWED_KEY_SETS[archetype], "$", errors);
        switch (archetype) {
            case "hero":
                validateHero(input, errors);
                break;
            case "telemetry":
                validateTelemetry(input, errors);
                break;
            case "dossier":
                validateDossier(input, errors);
                break;
            case "list":
                validateList(input, errors);
                break;
            case "step":
                validateStep(input, errors);
                break;
            case "gallery":
                validateGallery(input, errors);
                break;
            case "map":
                validateMap(input, errors);
                break;
            case "calendar":
                validateCalendar(input, errors);
                break;
            case "table":
                validateTable(input, errors);
                break;
            case "media":
                validateMedia(input, errors);
                break;
            case "stream":
                validateStream(input, errors);
                break;
        }
    }
    if (errors.length > 0) {
        return { valid: false, errors };
    }
    return {
        valid: true,
        value: input,
        errors: [],
    };
}
export function assertCardSpec(input) {
    const result = validateCardSpec(input);
    if (result.valid) {
        return result.value;
    }
    const lines = result.errors.map((err) => `  - ${err.path} [${err.code}]: ${err.message}`);
    throw new Error(`Invalid C.A.R.D.S. CardSpec (${result.errors.length} issue${result.errors.length === 1 ? "" : "s"}):\n${lines.join("\n")}`);
}
//# sourceMappingURL=validator.js.map