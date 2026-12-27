/**
 * Typed references to the CSS custom properties defined in `tokens.css`.
 *
 * Components never write a raw colour, radius or spacing value: they read it
 * from here, so light/dark mode and the phone overrides keep working with no
 * JavaScript theme. Each value is a `var(--name)` string; a test
 * (test/ui/tokens.test.ts) fails if one of them is missing from tokens.css.
 */

const v = (name: string) => `var(--${name})` as const;

export const color = {
  background: v("background"),
  foreground: v("foreground"),
  primary: v("primary"),
  primaryForeground: v("primary-foreground"),
  /** The primary blue as text (links, tonal buttons). Darker than `primary` on phones. */
  primaryText: v("primary-text"),
  secondary: v("secondary"),
  secondaryForeground: v("secondary-foreground"),
  muted: v("muted"),
  mutedForeground: v("muted-foreground"),
  placeholderForeground: v("placeholder-foreground"),
  accent: v("accent"),
  accentForeground: v("accent-foreground"),
  card: v("card"),
  cardForeground: v("card-foreground"),
  popover: v("popover"),
  popoverForeground: v("popover-foreground"),
  brand: v("brand"),
  brandForeground: v("brand-foreground"),
  border: v("border"),
  input: v("input"),
  ring: v("ring"),
  overlay: v("overlay-background"),
  skeleton: v("skeleton"),
  skeletonShine: v("skeleton-shine"),
  popupBorder: v("popup-border"),
  // Meaning colours. `subtle` is the soft background + readable text pair.
  destructive: v("destructive"),
  destructiveForeground: v("destructive-foreground"),
  destructiveSubtle: v("destructive-subtle"),
  destructiveSubtleForeground: v("destructive-subtle-foreground"),
  success: v("success"),
  successForeground: v("success-foreground"),
  successSubtle: v("success-subtle"),
  successSubtleForeground: v("success-subtle-foreground"),
  warning: v("warning"),
  warningForeground: v("warning-foreground"),
  warningSubtle: v("warning-subtle"),
  warningSubtleForeground: v("warning-subtle-foreground"),
  info: v("info"),
  infoForeground: v("info-foreground"),
  infoSubtle: v("info-subtle"),
  infoSubtleForeground: v("info-subtle-foreground"),
  violetSubtle: v("violet-subtle"),
  violetSubtleForeground: v("violet-subtle-foreground"),
  orangeSubtle: v("orange-subtle"),
  orangeSubtleForeground: v("orange-subtle-foreground"),
  tealSubtle: v("teal-subtle"),
  tealSubtleForeground: v("teal-subtle-foreground"),
} as const;

export const space = {
  0: v("space-0"),
  0.5: v("space-0-5"),
  1: v("space-1"),
  1.5: v("space-1-5"),
  2: v("space-2"),
  2.5: v("space-2-5"),
  3: v("space-3"),
  3.5: v("space-3-5"),
  4: v("space-4"),
  5: v("space-5"),
  6: v("space-6"),
  7: v("space-7"),
  8: v("space-8"),
  9: v("space-9"),
  10: v("space-10"),
  11: v("space-11"),
  12: v("space-12"),
  14: v("space-14"),
  16: v("space-16"),
} as const;

export const radius = {
  base: v("radius"),
  card: v("card-radius"),
  modal: v("modal-radius"),
  input: v("input-radius"),
  badge: v("badge-radius"),
  /** Avatars, switches and radio buttons only. Nothing else is a pill. */
  full: "9999px",
  // Smaller steps, derived from the base radius.
  xs: "calc(var(--radius) - 4px)",
  sm: "calc(var(--radius) - 2px)",
  // Phone shapes that mirror the Flutter app.
  phoneCard: v("m-radius-card"),
  phoneTile: v("m-radius-tile"),
  phoneSheet: v("m-radius-sheet"),
  phoneControl: v("m-radius-control"),
} as const;

export const shadow = {
  xs: v("shadow-xs"),
  sm: v("shadow-sm"),
  md: v("shadow-md"),
  lg: v("shadow-lg"),
  xl: v("shadow-xl"),
  card: v("card-shadow"),
  modal: v("modal-shadow"),
  phoneCard: v("m-card-shadow"),
} as const;

export const zIndex = {
  popover: v("z-popover"),
  modalOverlay: v("z-modal-overlay"),
  modalNestedOverlay: v("z-modal-nested-overlay"),
} as const;

export const control = {
  heightSm: v("input-height-sm"),
  height: v("input-height"),
  heightLg: v("input-height-lg"),
} as const;

export const font = {
  sans: "var(--font-sans)",
  heading: "var(--font-heading)",
} as const;

/**
 * Static scales. Unlike colours these never change with the theme, so they are
 * plain values rather than CSS variables. They follow Tailwind's defaults so a
 * component converted from Tailwind keeps its exact size.
 */
export const fontSize = {
  xs: "0.75rem",
  /** 13px: dense table cells and secondary lines. */
  caption: "0.8125rem",
  /** 15px and 17px: the two sizes the Flutter app uses for phone body text and sheet titles. */
  phoneBody: "0.9375rem",
  phoneTitle: "1.0625rem",
  sm: "0.875rem",
  base: "1rem",
  lg: "1.125rem",
  xl: "1.25rem",
  "2xl": "1.5rem",
  "3xl": "1.875rem",
  "4xl": "2.25rem",
} as const;

/**
 * The line height that pairs with each `fontSize` step. These are ratios, not
 * fixed lengths, so they scale when a component overrides the font size (a
 * badge that drops to 11px on phones keeps its 4:3 line height). A rem value
 * here would look identical at the default size and break at every other.
 */
export const lineHeight = {
  xs: "calc(1 / 0.75)",
  caption: "calc(1.25 / 0.8125)",
  phoneBody: "calc(1.375 / 0.9375)",
  phoneTitle: "calc(1.5 / 1.0625)",
  sm: "calc(1.25 / 0.875)",
  base: "calc(1.5 / 1)",
  lg: "calc(1.75 / 1.125)",
  xl: "calc(1.75 / 1.25)",
  "2xl": "calc(2 / 1.5)",
  "3xl": "calc(2.25 / 1.875)",
  "4xl": "calc(2.5 / 2.25)",
} as const;

/** Standalone line heights (Tailwind's `leading-*`), for text with no size step. */
export const leading = {
  tight: 1.25,
  snug: 1.375,
  normal: 1.5,
  relaxed: 1.625,
} as const;

export const tracking = {
  tight: "-0.025em",
  normal: "0em",
  wide: "0.025em",
  wider: "0.05em",
} as const;

/** Three weights. Hierarchy comes from size and colour; nothing is heavier than 600. */
export const fontWeight = {
  normal: 400,
  medium: 500,
  semibold: 600,
} as const;

/**
 * 120ms for feedback (hover, focus, press), 180ms for things that open or
 * close, one ease-out curve. Reduced motion is handled in globals.css.
 */
export const motion = {
  duration: "var(--motion-fast)",
  durationBase: "var(--motion-base)",
  easing: "var(--motion-ease)",
} as const;

/** A theme colour at the given opacity, e.g. `mix(color.success, 20)`. */
export const mix = (token: string, percent: number) =>
  `color-mix(in oklab, ${token} ${percent}%, transparent)`;

/**
 * Stacking order for the library's layers. The modal overlay (50) and the
 * nested overlay sit above these, so a confirm dialog opened from a sheet
 * stacks on top of it.
 */
export const layer = {
  floatingButton: 20,
  sheetBackdrop: 40,
  sheet: 41,
} as const;

/** Fixed colours that are the same in every theme. */
export const palette = {
  white: "#fff",
  black: "#000",
} as const;

/**
 * The phone design (decision 0030), read only by phone-width parts:
 * `src/ui/mobile`, `onPhone` rules and the phone shells. Change a value in
 * tokens.css and every phone screen that shows it changes.
 */
export const phone = {
  gutter: v("m-gutter"),
  gapSm: v("m-gap-sm"),
  gap: v("m-gap"),
  gapLg: v("m-gap-lg"),
  bottomNav: v("m-bottom-nav"),
  radiusCard: v("m-radius-card"),
  radiusHeroCard: v("m-radius-hero-card"),
  radiusTile: v("m-radius-tile"),
  radiusIcon: v("m-radius-icon"),
  radiusAction: v("m-radius-action"),
  radiusSheet: v("m-radius-sheet"),
  radiusControl: v("m-radius-control"),
  radiusPill: v("m-radius-pill"),
  cardShadow: v("m-card-shadow"),
  raisedShadow: v("m-raised-shadow"),
  tap: v("m-tap"),
  rowMin: v("m-row-min"),
  iconTile: v("m-icon-tile"),
  actionTile: v("m-action-tile"),
  menuTile: v("m-menu-tile"),
  count: v("m-count"),
  btnMain: v("m-btn-main"),
  btn: v("m-btn"),
  btnSm: v("m-btn-sm"),
  field: v("m-field"),
  chip: v("m-chip"),
  search: v("m-search"),
  segHeight: v("m-seg-height"),
  segTrack: v("m-seg-track"),
  segThumb: v("m-seg-thumb"),
  segThumbEdge: v("m-seg-thumb-edge"),
  segThumbShadow: v("m-seg-thumb-shadow"),
  segSlide: v("m-seg-slide"),
  navy: v("m-navy"),
  navyRaised: v("m-navy-raised"),
  onNavy: v("m-on-navy"),
  onNavyMuted: v("m-on-navy-muted"),
  summaryBg: v("m-summary-bg"),
  heroBg: v("m-hero-bg"),
  textTertiary: v("m-text-tertiary"),
  tileSoft: v("m-tile-soft"),
  unread: v("m-unread"),
  navBg: v("m-nav-bg"),
  navFg: v("m-nav-fg"),
  navFgActive: v("m-nav-fg-active"),
  navActive: v("m-nav-active"),
  navHeight: v("m-nav-height"),
  navTabHeight: v("m-nav-tab-height"),
  navTabRadius: v("m-nav-tab-radius"),
  navInset: v("m-nav-inset"),
  navInsetNarrow: v("m-nav-inset-narrow"),
  navBottom: v("m-nav-bottom"),
  navRadius: v("m-nav-radius"),
  navShadow: v("m-nav-shadow"),
  navBorder: v("m-nav-border"),
  fabSize: v("m-fab-size"),
  fabRadius: v("m-fab-radius"),
  fabRing: v("m-fab-ring"),
  fabLift: v("m-fab-lift"),
  fabBg: v("m-fab-bg"),
  fabFg: v("m-fab-fg"),
  fabShadow: v("m-fab-shadow"),
} as const;

/** One step of the phone type ramp: size, line height and weight. */
export interface PhoneTypeStep {
  size: string;
  leading: string;
  weight: number;
}

const step = (name: string, weight: number, leadingName = name): PhoneTypeStep => ({
  size: v(`m-text-${name}`),
  leading: v(`m-leading-${leadingName}`),
  weight,
});

/** The phone type ramp. Inputs are always 16px so iPhones don't zoom in. */
export const phoneType = {
  title: step("title", 700),
  hero: step("hero", 700),
  stat: step("stat", 700),
  sheetTitle: step("sheet-title", 700),
  barTitle: step("bar-title", 600),
  section: step("section", 600),
  row: step("row", 600),
  body: step("body", 400),
  input: { size: v("m-text-input"), leading: v("m-leading-body"), weight: 400 },
  secondary: step("secondary", 400),
  small: step("small", 500),
  /** A quiet group heading inside a card ("Operations", "Money"). */
  group: { size: v("m-text-small"), leading: v("m-leading-group"), weight: 600 },
  caption: step("caption", 500),
  label: step("label", 600),
  nav: { size: v("m-text-nav"), leading: v("m-leading-label"), weight: 600 },
  navNarrow: { size: v("m-text-nav-narrow"), leading: v("m-leading-label"), weight: 600 },
} as const satisfies Record<string, PhoneTypeStep>;

/**
 * The desktop design (768px and up), read only by `onDesktop` rules and parts
 * a phone never shows. Change a value in tokens.css and every desktop screen
 * that shows it changes.
 */
export const desktop = {
  radiusControl: v("d-radius-control"),
  radiusBox: v("d-radius-box"),
  radiusCard: v("d-radius-card"),
  radiusTick: v("d-radius-tick"),
  gutter: v("d-gutter"),
  gap: v("d-gap"),
  pageMax: v("d-page-max"),
  chip: v("d-chip"),
  label: v("d-label"),
  tick: v("d-tick"),
  tab: v("d-tab"),
  menuItem: v("d-menu-item"),
  field: v("d-field"),
  raised: v("d-raised"),
  lineStrong: v("d-line-strong"),
  lineSoft: v("d-line-soft"),
  linkLine: v("d-link-line"),
  tableHead: v("d-table-head"),
  foot: v("d-foot"),
  neutral: v("d-neutral"),
  neutralForeground: v("d-neutral-foreground"),
  selected: v("d-selected"),
  selectedForeground: v("d-selected-foreground"),
  selectedRing: v("d-selected-ring"),
  locked: v("d-locked"),
  count: v("d-count"),
  countForeground: v("d-count-foreground"),
  menuShadow: v("d-menu-shadow"),
  popupShadow: v("d-popup-shadow"),
  /** The menu's navy, for a bar that floats over a page. */
  navy: v("sidebar-background"),
  navyLine: v("sidebar-border"),
  navyText: v("sidebar-text"),
} as const;

/** One step of the desktop type ramp. */
export interface DesktopTypeStep extends PhoneTypeStep {
  /** Letter spacing, for the larger steps. */
  tracking?: string;
}

const deskStep = (name: string, weight: number, trackingValue?: string): DesktopTypeStep => ({
  size: v(`d-text-${name}`),
  leading: v(`d-leading-${name}`),
  weight,
  tracking: trackingValue,
});

/** The desktop type ramp. */
export const desktopType = {
  title: deskStep("title", 600, "-0.5px"),
  stat: deskStep("stat", 600, "-0.4px"),
  dialog: deskStep("dialog", 600),
  section: deskStep("section", 600),
  body: deskStep("body", 400),
  /** A button's or field's label. */
  strong: deskStep("body", 600),
  small: deskStep("small", 400),
  /** A table heading or a status label. */
  smallStrong: deskStep("small", 600),
} as const satisfies Record<string, DesktopTypeStep>;

/** Every token above as its bare custom-property name, for the tokens test. */
export const tokenNames: string[] = [
  color,
  space,
  radius,
  shadow,
  zIndex,
  control,
  phone,
  desktop,
  ...[...Object.values(phoneType), ...Object.values(desktopType)].map((t) => ({ size: t.size, leading: t.leading })),
].flatMap((group) =>
  Object.values(group)
    .filter((ref): ref is string => typeof ref === "string" && ref.startsWith("var(--"))
    .map((ref) => ref.slice("var(--".length, -1)),
);
