export const CARD_SCHEMA_DRAFT = "https://json-schema.org/draft/2020-12/schema";
export const CARD_SCHEMA_ID = "https://cards.ronet.site/schemas/v1/card.schema.json";
export const DECK_SCHEMA_ID = "https://cards.ronet.site/schemas/v1/deck.schema.json";
export const CARD_ID_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/;
export const CARD_SLOT_ID_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/;
export const LOCALE_KEY_PATTERN = /^[a-z]{2}(-[A-Z]{2})?$/;
export const DECK_LAYOUTS = ["workspace-65-35", "bento", "stack"];
export const DECK_CANVAS_MODES = ["fluid", "viewport", "contained"];
export const DECK_THEMES = ["dark", "light"];
export const DECK_ACCENTS = ["signal", "transit", "monochrome"];
export const DECK_DENSITIES = ["comfortable", "compact"];
export const DECK_PACKING_MODES = ["dense", "standard"];
export const DECK_COLUMN_HINTS = [1, 2, 3, 12];
export const CARD_ARCHETYPES = [
    "hero",
    "telemetry",
    "dossier",
    "list",
    "step",
    "gallery",
    "map",
    "calendar",
    "table",
    "media",
    "stream",
];
export const CARD_STANDARD_SLOT_NAMES = ["header-actions", "body-inject", "footer"];
export const CARD_SLOT_NAMES = ["header-actions", "body-inject", "footer", "map-canvas"];
export const CARD_ZONES = ["primary", "secondary"];
export const CARD_TILES = ["1x1", "2x1", "1x2", "2x2", "wide", "full"];
export const CARD_DENSITIES = ["comfortable", "compact"];
export const CARD_TONES = ["neutral", "accent", "subtle", "elevated", "inset"];
export const CARD_PRIORITIES = ["high", "normal", "low"];
export const CARD_STATES = ["ready", "loading", "empty", "disabled"];
export const SEMANTIC_VARIANTS = [
    "neutral",
    "accent",
    "info",
    "success",
    "warning",
    "danger",
];
export const CARD_CALLOUT_VARIANTS = ["info", "warning", "success", "danger"];
export const CARD_ACTION_VARIANTS = ["default", "primary", "ghost", "danger"];
export const STEP_FIELD_KINDS = ["text", "time", "number"];
export const GALLERY_LAYOUTS = ["grid", "strip"];
export const GALLERY_ASPECT_RATIOS = ["16:10", "1:1", "4:5"];
export const MEDIA_VARIANTS = ["grid-2x2", "list-compact"];
export const MEDIA_ASPECT_RATIOS = ["1:1", "2:3", "16:9"];
export const MEDIA_PLAYBACK_STATES = ["idle", "loading", "playing"];
export const STREAM_ROLES = ["user", "assistant", "system"];
export const STREAM_TURN_STATUSES = ["complete", "streaming", "error"];
export const STREAM_TOOL_STATUSES = ["running", "done", "error"];
export const CALENDAR_WEEK_STARTS = ["monday", "sunday"];
export const CALENDAR_LEGEND_VARIANTS = ["active", "rest", "selected", "marker"];
export const CALENDAR_DAY_STATUSES = [
    "default",
    "active",
    "rest",
    "selected",
    "today",
    "outside",
];
export const TABLE_COLUMN_ALIGNS = ["left", "center", "right"];
//# sourceMappingURL=types.js.map