export declare const CARD_SCHEMA_DRAFT: "https://json-schema.org/draft/2020-12/schema";
export declare const CARD_SCHEMA_ID: "https://cards.ronet.site/schemas/v1/card.schema.json";
export declare const DECK_SCHEMA_ID: "https://cards.ronet.site/schemas/v1/deck.schema.json";
export declare const CARD_ID_PATTERN: RegExp;
export declare const CARD_SLOT_ID_PATTERN: RegExp;
export declare const LOCALE_KEY_PATTERN: RegExp;
export declare const DECK_LAYOUTS: readonly ["workspace-65-35", "bento", "stack"];
export declare const DECK_CANVAS_MODES: readonly ["fluid", "viewport", "contained"];
export declare const DECK_THEMES: readonly ["dark", "light"];
export declare const DECK_ACCENTS: readonly ["signal", "transit", "monochrome"];
export declare const DECK_DENSITIES: readonly ["comfortable", "compact"];
export declare const DECK_PACKING_MODES: readonly ["dense", "standard"];
export declare const DECK_COLUMN_HINTS: readonly [1, 2, 3, 12];
export declare const CARD_ARCHETYPES: readonly ["hero", "telemetry", "dossier", "list", "step", "gallery", "map", "calendar", "table", "media", "stream"];
export declare const CARD_STANDARD_SLOT_NAMES: readonly ["header-actions", "body-inject", "footer"];
export declare const CARD_SLOT_NAMES: readonly ["header-actions", "body-inject", "footer", "map-canvas"];
export declare const CARD_ZONES: readonly ["primary", "secondary"];
export declare const CARD_TILES: readonly ["1x1", "2x1", "1x2", "2x2", "wide", "full"];
export declare const CARD_DENSITIES: readonly ["comfortable", "compact"];
export declare const CARD_TONES: readonly ["neutral", "accent", "subtle", "elevated", "inset"];
export declare const CARD_PRIORITIES: readonly ["high", "normal", "low"];
export declare const CARD_STATES: readonly ["ready", "loading", "empty", "disabled"];
export declare const SEMANTIC_VARIANTS: readonly ["neutral", "accent", "info", "success", "warning", "danger"];
export declare const CARD_CALLOUT_VARIANTS: readonly ["info", "warning", "success", "danger"];
export declare const CARD_ACTION_VARIANTS: readonly ["default", "primary", "ghost", "danger"];
export declare const STEP_FIELD_KINDS: readonly ["text", "time", "number"];
export declare const GALLERY_LAYOUTS: readonly ["grid", "strip"];
export declare const GALLERY_ASPECT_RATIOS: readonly ["16:10", "1:1", "4:5"];
export declare const MEDIA_VARIANTS: readonly ["grid-2x2", "list-compact"];
export declare const MEDIA_ASPECT_RATIOS: readonly ["1:1", "2:3", "16:9"];
export declare const MEDIA_PLAYBACK_STATES: readonly ["idle", "loading", "playing"];
export declare const STREAM_ROLES: readonly ["user", "assistant", "system"];
export declare const STREAM_TURN_STATUSES: readonly ["complete", "streaming", "error"];
export declare const STREAM_TOOL_STATUSES: readonly ["running", "done", "error"];
export declare const CALENDAR_WEEK_STARTS: readonly ["monday", "sunday"];
export declare const CALENDAR_LEGEND_VARIANTS: readonly ["active", "rest", "selected", "marker"];
export declare const CALENDAR_DAY_STATUSES: readonly ["default", "active", "rest", "selected", "today", "outside"];
export declare const TABLE_COLUMN_ALIGNS: readonly ["left", "center", "right"];
export type CardArchetype = (typeof CARD_ARCHETYPES)[number];
export type CardStandardSlotName = (typeof CARD_STANDARD_SLOT_NAMES)[number];
export type CardSlotName = (typeof CARD_SLOT_NAMES)[number];
export type CardZone = (typeof CARD_ZONES)[number];
export type CardTile = (typeof CARD_TILES)[number];
export type CardDensity = (typeof CARD_DENSITIES)[number];
export type CardTone = (typeof CARD_TONES)[number];
export type CardPriority = (typeof CARD_PRIORITIES)[number];
export type CardState = (typeof CARD_STATES)[number];
export type SemanticVariant = (typeof SEMANTIC_VARIANTS)[number];
export type CardCalloutVariant = (typeof CARD_CALLOUT_VARIANTS)[number];
export type CardActionVariant = (typeof CARD_ACTION_VARIANTS)[number];
export type StepFieldKind = (typeof STEP_FIELD_KINDS)[number];
export type GalleryLayout = (typeof GALLERY_LAYOUTS)[number];
export type GalleryAspectRatio = (typeof GALLERY_ASPECT_RATIOS)[number];
export type CalendarWeekStart = (typeof CALENDAR_WEEK_STARTS)[number];
export type CalendarLegendVariant = (typeof CALENDAR_LEGEND_VARIANTS)[number];
export type CalendarDayStatus = (typeof CALENDAR_DAY_STATUSES)[number];
export type TableColumnAlign = (typeof TABLE_COLUMN_ALIGNS)[number];
export type LocalizedTextMap = Record<string, string>;
export type LocalizedText = string | LocalizedTextMap;
export type UrlSanitizationContext = "link" | "media" | "embed";
export interface CardSlots {
    "header-actions"?: string;
    "body-inject"?: string;
    footer?: string;
    "map-canvas"?: string;
}
export interface CardBadge {
    label: LocalizedText;
    variant?: SemanticVariant;
}
export interface CardStatus {
    label: LocalizedText;
    variant?: SemanticVariant;
    pulse?: boolean;
}
export interface CardAction {
    id: string;
    label: LocalizedText;
    variant?: CardActionVariant;
    href?: string;
    disabled?: boolean;
}
export interface CardHeader {
    kicker?: LocalizedText;
    title: LocalizedText;
    subtitle?: LocalizedText;
    badge?: CardBadge;
    status?: CardStatus;
}
export interface CardMetaItem {
    label?: LocalizedText;
    value: LocalizedText;
    accent?: boolean;
    href?: string;
    actionId?: string;
}
export interface CardCallout {
    variant: CardCalloutVariant;
    title?: LocalizedText;
    text: LocalizedText;
}
export interface CardNote {
    kicker?: LocalizedText;
    text: LocalizedText;
}
export interface CardEmptyState {
    code?: string;
    message: LocalizedText;
    actionLabel?: LocalizedText;
    actionId?: string;
}
export interface CardFooter {
    left?: LocalizedText;
    right?: LocalizedText;
    actions?: CardAction[];
}
export interface CardBaseSpec {
    $schema?: string;
    id: string;
    type: CardArchetype;
    zone?: CardZone;
    tile?: CardTile;
    density?: CardDensity;
    tone?: CardTone;
    priority?: CardPriority;
    collapsible?: boolean;
    defaultCollapsed?: boolean;
    collapsedSummary?: LocalizedText;
    expandable?: boolean;
    state?: CardState;
    slots?: CardSlots;
    header: CardHeader;
    metaStrip?: CardMetaItem[];
    callouts?: CardCallout[];
    note?: CardNote;
    emptyState?: CardEmptyState;
    footer?: CardFooter;
}
export interface HeroTextEmblem {
    kind: "text";
    value: string;
}
export interface HeroImageEmblem {
    kind: "image";
    src: string;
    alt: LocalizedText;
}
export type HeroEmblem = HeroTextEmblem | HeroImageEmblem;
export interface HeroCardSpec extends CardBaseSpec {
    type: "hero";
    emblem?: HeroEmblem;
    badges?: CardBadge[];
    actions?: CardAction[];
}
export interface TelemetryKpi {
    label: LocalizedText;
    value: LocalizedText;
    delta?: LocalizedText;
    variant?: SemanticVariant;
}
export interface TelemetryMeter {
    label: LocalizedText;
    used: number;
    total: number;
    unit?: LocalizedText;
    variant?: SemanticVariant;
}
export interface TelemetryNode {
    label: LocalizedText;
    value: LocalizedText;
    meta?: LocalizedText;
    variant?: SemanticVariant;
}
export interface TelemetryCardSpec extends CardBaseSpec {
    type: "telemetry";
    kpis?: TelemetryKpi[];
    meters?: TelemetryMeter[];
    nodes?: TelemetryNode[];
}
export interface DossierField {
    key: LocalizedText;
    value: LocalizedText;
    mono?: boolean;
}
export interface DossierCardSpec extends CardBaseSpec {
    type: "dossier";
    fields: DossierField[];
    bio?: LocalizedText;
    chips?: LocalizedText[];
}
export interface ListItem {
    id: string;
    index?: string;
    title: LocalizedText;
    subtitle?: LocalizedText;
    badge?: CardBadge;
    meta?: LocalizedText;
    actionId?: string;
    active?: boolean;
}
export interface ListCardSpec extends CardBaseSpec {
    type: "list";
    items: ListItem[];
    scrollable?: boolean;
    maxVisible?: number;
}
export interface StepSection {
    title: LocalizedText;
    body?: LocalizedText;
    metaStrip?: CardMetaItem[];
    callouts?: CardCallout[];
}
export interface StepChoiceOption {
    value: string;
    title: LocalizedText;
    description?: LocalizedText;
    selected?: boolean;
}
export interface StepChoiceGroup {
    id: string;
    label: LocalizedText;
    options: StepChoiceOption[];
}
export interface StepField {
    id: string;
    label: LocalizedText;
    placeholder?: LocalizedText;
    value?: string;
    kind?: StepFieldKind;
}
export interface StepCardSpec extends CardBaseSpec {
    type: "step";
    stepNumber: string;
    tag?: CardBadge;
    sections?: StepSection[];
    choices?: StepChoiceGroup[];
    fields?: StepField[];
}
export interface GalleryItem {
    id: string;
    src: string;
    alt: LocalizedText;
    title?: LocalizedText;
    caption?: LocalizedText;
    meta?: LocalizedText;
}
export interface GalleryCardSpec extends CardBaseSpec {
    type: "gallery";
    layout?: GalleryLayout;
    aspectRatio?: GalleryAspectRatio;
    lightbox?: boolean;
    items: GalleryItem[];
}
export interface MapWaypoint {
    id: string;
    label: LocalizedText;
    sector?: LocalizedText;
    lat: number;
    lng: number;
    externalUrl?: string;
    embedUrl?: string;
}
export interface MapCardSpec extends CardBaseSpec {
    type: "map";
    place: LocalizedText;
    sector?: LocalizedText;
    lat: number;
    lng: number;
    externalUrl?: string;
    embedUrl?: string;
    adaptiveFilter?: boolean;
    waypoints?: MapWaypoint[];
}
export interface CalendarLegendItem {
    label: LocalizedText;
    variant: CalendarLegendVariant;
}
export interface CalendarDay {
    date: string;
    status: CalendarDayStatus;
    marker?: boolean;
    label?: LocalizedText;
    actionId?: string;
}
export interface CalendarCardSpec extends CardBaseSpec {
    type: "calendar";
    year: number;
    month: number;
    weekStartsOn?: CalendarWeekStart;
    legend?: CalendarLegendItem[];
    days: CalendarDay[];
}
export interface TableColumn {
    key: string;
    label: LocalizedText;
    align?: TableColumnAlign;
    mono?: boolean;
    width?: string;
}
export interface TableCellObject {
    text: LocalizedText;
    badge?: CardBadge;
    tone?: SemanticVariant;
}
export type TableCellValue = LocalizedText | TableCellObject;
export interface TableRow {
    id: string;
    cells: Record<string, TableCellValue>;
    selected?: boolean;
    detail?: LocalizedText;
    disabled?: boolean;
}
export interface TableCardSpec extends CardBaseSpec {
    type: "table";
    columns: TableColumn[];
    rows: TableRow[];
    selectable?: boolean;
    bulkActions?: CardAction[];
    stickyHeader?: boolean;
    stackedMobile?: boolean;
    caption?: LocalizedText;
}
export type MediaVariant = (typeof MEDIA_VARIANTS)[number];
export type MediaAspectRatio = (typeof MEDIA_ASPECT_RATIOS)[number];
export type MediaPlaybackState = (typeof MEDIA_PLAYBACK_STATES)[number];
export interface MediaItem {
    id: string;
    title: LocalizedText;
    subtitle?: LocalizedText;
    meta?: LocalizedText;
    coverUrl?: string;
    coverAlt?: LocalizedText;
    badge?: CardBadge;
    playable?: boolean;
    playbackState?: MediaPlaybackState;
    actionLabel?: LocalizedText;
    actionId?: string;
    externalUrl?: string;
}
export interface MediaCardSpec extends CardBaseSpec {
    type: "media";
    variant?: MediaVariant;
    aspectRatio?: MediaAspectRatio;
    maxItems?: number;
    items: MediaItem[];
}
export interface StreamToolEvent {
    id: string;
    label: LocalizedText;
    status: (typeof STREAM_TOOL_STATUSES)[number];
    detail?: LocalizedText;
}
export interface StreamTurn {
    id: string;
    role: (typeof STREAM_ROLES)[number];
    author?: LocalizedText;
    timestamp?: string;
    content: LocalizedText;
    status?: (typeof STREAM_TURN_STATUSES)[number];
    toolEvents?: StreamToolEvent[];
    groundedCards?: CardSpec[];
}
export interface StreamComposerSpec {
    enabled?: boolean;
    placeholder?: LocalizedText;
    submitLabel?: LocalizedText;
    stopLabel?: LocalizedText;
    hint?: LocalizedText;
    streaming?: boolean;
    disabled?: boolean;
}
export interface StreamCardSpec extends CardBaseSpec {
    type: "stream";
    turns: StreamTurn[];
    composer?: StreamComposerSpec;
}
export type CardSpec = HeroCardSpec | TelemetryCardSpec | DossierCardSpec | ListCardSpec | StepCardSpec | GalleryCardSpec | MapCardSpec | CalendarCardSpec | TableCardSpec | MediaCardSpec | StreamCardSpec;
export type CardValidationErrorCode = "INVALID_TYPE" | "REQUIRED_FIELD" | "UNKNOWN_PROPERTY" | "INVALID_ENUM" | "INVALID_PATTERN" | "EMPTY_STRING" | "EMPTY_ARRAY" | "OUT_OF_RANGE" | "INVALID_NUMBER" | "INVALID_INTEGER" | "INVALID_DATE" | "INVALID_SLOT" | "INVALID_LOCALE" | "EMPTY_LOCALIZED_TEXT" | "UNSAFE_URL" | "DUPLICATE_COLUMN_KEY" | "DUPLICATE_ROW_ID" | "DUPLICATE_ITEM_ID" | "NESTED_STREAM_FORBIDDEN";
export interface CardValidationError {
    path: string;
    field: string;
    code: CardValidationErrorCode;
    message: string;
}
export type CardValidationResult = {
    valid: true;
    value: CardSpec;
    errors: [];
} | {
    valid: false;
    errors: CardValidationError[];
};
export type DeckLayout = (typeof DECK_LAYOUTS)[number];
export type DeckCanvas = (typeof DECK_CANVAS_MODES)[number];
export type DeckTheme = (typeof DECK_THEMES)[number];
export type DeckAccent = (typeof DECK_ACCENTS)[number];
export type DeckDensity = (typeof DECK_DENSITIES)[number];
export type DeckPacking = (typeof DECK_PACKING_MODES)[number];
export type DeckColumns = (typeof DECK_COLUMN_HINTS)[number];
export interface DeckBaseSpec {
    $schema?: string;
    id: string;
    title?: LocalizedText;
    description?: LocalizedText;
    canvas?: DeckCanvas;
    theme?: DeckTheme;
    accent?: DeckAccent;
    density?: DeckDensity;
    locale?: string;
    fallbackLocale?: string;
    packing?: DeckPacking;
    columns?: DeckColumns;
}
export interface DeckZones {
    primary: CardSpec[];
    secondary: CardSpec[];
}
export interface WorkspaceDeckSpec extends DeckBaseSpec {
    layout: "workspace-65-35";
    zones: DeckZones;
}
export interface FlatDeckSpec extends DeckBaseSpec {
    layout: "bento" | "stack";
    cards: CardSpec[];
}
export type DeckSpec = WorkspaceDeckSpec | FlatDeckSpec;
export type DeckValidationErrorCode = CardValidationErrorCode | "DUPLICATE_CARD_ID";
export interface DeckValidationError {
    path: string;
    field: string;
    code: DeckValidationErrorCode;
    message: string;
}
export type DeckValidationResult = {
    valid: true;
    value: DeckSpec;
    errors: [];
} | {
    valid: false;
    errors: DeckValidationError[];
};
//# sourceMappingURL=types.d.ts.map