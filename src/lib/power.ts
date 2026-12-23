import { formatUsd, type StudioId } from "./catalog";
import { estimateCents } from "./pricing";
import type { StudioConfig } from "./types";

export const UPGRADE_CATEGORIES = [
  { id: "tools", name: "Studio tools" },
  { id: "quote", name: "Quote & timing" },
  { id: "music", name: "Music preview" },
  { id: "web", name: "Website preview" },
  { id: "show", name: "Show preview" },
  { id: "merch", name: "Merch preview" },
  { id: "orders", name: "Order tracking" },
] as const;

export type UpgradeCategory = (typeof UPGRADE_CATEGORIES)[number]["id"];

export const UPGRADE_ITEMS = [
  { id: "save-draft", category: "tools", name: "Save local draft" },
  { id: "restore-draft", category: "tools", name: "Restore local draft" },
  { id: "clear-draft", category: "tools", name: "Clear local draft" },
  { id: "copy-brief", category: "tools", name: "Copy project brief" },
  { id: "download-brief", category: "tools", name: "Download brief text" },
  { id: "download-spec", category: "tools", name: "Download spec sheet PNG" },
  { id: "share-brief", category: "tools", name: "Share brief" },
  { id: "print-spec", category: "tools", name: "Print spec sheet" },
  { id: "shortcut-guide", category: "tools", name: "Keyboard shortcut guide" },
  { id: "reduced-motion", category: "tools", name: "Reduced motion" },
  { id: "high-contrast", category: "tools", name: "High contrast" },
  { id: "large-type", category: "tools", name: "Larger type" },
  { id: "compact-layout", category: "tools", name: "Compact layout" },
  { id: "undo-edit", category: "tools", name: "Undo last studio edit" },
  { id: "timing-standard", category: "quote", name: "Standard timing" },
  { id: "timing-48", category: "quote", name: "48-hour rush" },
  { id: "timing-24", category: "quote", name: "24-hour rush" },
  { id: "deposit-50", category: "quote", name: "50% deposit calculator" },
  { id: "split-pay", category: "quote", name: "Two-payment split" },
  { id: "line-items", category: "quote", name: "Line-item quote" },
  { id: "compare-addons", category: "quote", name: "Compare base and add-ons" },
  { id: "hold-note", category: "quote", name: "Estimate hold note" },
  { id: "rush-line", category: "quote", name: "Show rush fee in the quote" },
  { id: "copy-quote", category: "quote", name: "Copy quote summary" },
  { id: "foil-sheen", category: "music", name: "Cover foil sheen" },
  { id: "grain-overlay", category: "music", name: "Cover grain overlay" },
  { id: "title-case", category: "music", name: "Release title case" },
  { id: "release-date", category: "music", name: "Release date on the drop page" },
  { id: "explicit-mark", category: "music", name: "Explicit mark" },
  { id: "cta-label", category: "music", name: "Listen button label" },
  { id: "hide-empty-links", category: "music", name: "Hide empty streaming rows" },
  { id: "smartlink-accent", category: "music", name: "Smartlink accent color" },
  { id: "preview-scale", category: "music", name: "Smartlink preview scale" },
  { id: "catalog-number", category: "music", name: "Catalog number" },
  { id: "liner-note", category: "music", name: "Liner note" },
  { id: "credit-line", category: "music", name: "Credit line" },
  { id: "type-scale", category: "web", name: "Preview type scale" },
  { id: "corner-radius", category: "web", name: "Preview corner radius" },
  { id: "nav-style", category: "web", name: "Preview navigation style" },
  { id: "hero-align", category: "web", name: "Preview hero alignment" },
  { id: "copy-rewrite", category: "web", name: "Copy rewrite add-on" },
  { id: "seo-pass", category: "web", name: "SEO pass add-on" },
  { id: "web-frame-mobile", category: "web", name: "Mobile site frame" },
  { id: "web-frame-desktop", category: "web", name: "Desktop site frame" },
  { id: "brand-guide", category: "web", name: "Brand guide add-on" },
  { id: "page-count", category: "web", name: "Page count note" },
  { id: "episode-number", category: "show", name: "Episode number" },
  { id: "safe-guides", category: "show", name: "Thumbnail safe-area guides" },
  { id: "lower-third-pos", category: "show", name: "Lower-third position" },
  { id: "cover-finish", category: "show", name: "Cover finish" },
  { id: "sting-length", category: "show", name: "Intro sting length" },
  { id: "caption-safe", category: "show", name: "Caption-safe thumbnail crop" },
  { id: "chapter-cards", category: "show", name: "Chapter cards add-on" },
  { id: "show-notes", category: "show", name: "Show notes template" },
  { id: "thumb-border", category: "show", name: "Thumbnail border" },
  { id: "host-role", category: "show", name: "Host role line" },
  { id: "print-finish", category: "merch", name: "Print finish" },
  { id: "ink-color", category: "merch", name: "Ink color" },
  { id: "size-run", category: "merch", name: "Size run" },
  { id: "quantity", category: "merch", name: "Quantity" },
  { id: "neck-label", category: "merch", name: "Neck label" },
  { id: "mockup-bg", category: "merch", name: "Mockup background" },
  { id: "monogram-case", category: "merch", name: "Monogram case" },
  { id: "hem-tag", category: "merch", name: "Hem tag" },
  { id: "unit-times-qty", category: "merch", name: "Unit price times quantity" },
  { id: "lookup-order", category: "orders", name: "Look up a reference" },
  { id: "copy-reference", category: "orders", name: "Copy a reference code" },
  { id: "filter-orders", category: "orders", name: "Filter orders by studio" },
  { id: "sort-orders", category: "orders", name: "Sort orders by date" },
] as const;

export type PowerState = {
  reducedMotion: boolean;
  highContrast: boolean;
  largeType: boolean;
  compact: boolean;
  rush: "standard" | "48" | "24";
  showDeposit: boolean;
  showSplit: boolean;
  showLineItems: boolean;
  compareAddons: boolean;
  holdNote: boolean;
  showRushLine: boolean;
  foil: number;
  grain: boolean;
  titleCase: "as-typed" | "upper" | "title";
  releaseDate: string;
  explicit: boolean;
  ctaLabel: string;
  hideEmptyLinks: boolean;
  smartlinkAccent: string;
  previewScale: number;
  catalogNumber: string;
  linerNote: string;
  creditLine: string;
  typeScale: number;
  cornerRadius: number;
  navStyle: "minimal" | "editorial";
  heroAlign: "left" | "center";
  copyRewrite: boolean;
  seoPass: boolean;
  webFrame: "mobile" | "desktop";
  brandGuide: boolean;
  pageCount: string;
  episodeNumber: string;
  safeGuides: boolean;
  lowerThirdPos: "left" | "center";
  coverFinish: "matte" | "gloss";
  stingLength: string;
  captionSafe: boolean;
  chapterCards: boolean;
  showNotes: boolean;
  thumbBorder: boolean;
  hostRole: string;
  printFinish: "matte" | "puff" | "foil";
  inkColor: string;
  sizeRun: string;
  quantity: number;
  neckLabel: boolean;
  mockupBg: "studio" | "street";
  monogramCase: "as-typed" | "upper";
  hemTag: boolean;
  unitTimesQty: boolean;
};

export const defaultPower: PowerState = {
  reducedMotion: false,
  highContrast: false,
  largeType: false,
  compact: false,
  rush: "standard",
  showDeposit: false,
  showSplit: false,
  showLineItems: true,
  compareAddons: false,
  holdNote: false,
  showRushLine: true,
  foil: 35,
  grain: false,
  titleCase: "as-typed",
  releaseDate: "",
  explicit: false,
  ctaLabel: "Listen",
  hideEmptyLinks: false,
  smartlinkAccent: "#c6a15b",
  previewScale: 100,
  catalogNumber: "",
  linerNote: "",
  creditLine: "",
  typeScale: 100,
  cornerRadius: 14,
  navStyle: "minimal",
  heroAlign: "left",
  copyRewrite: false,
  seoPass: false,
  webFrame: "mobile",
  brandGuide: false,
  pageCount: "",
  episodeNumber: "",
  safeGuides: false,
  lowerThirdPos: "left",
  coverFinish: "matte",
  stingLength: "8 seconds",
  captionSafe: false,
  chapterCards: false,
  showNotes: false,
  thumbBorder: false,
  hostRole: "",
  printFinish: "matte",
  inkColor: "",
  sizeRun: "S–XL",
  quantity: 1,
  neckLabel: false,
  mockupBg: "studio",
  monogramCase: "as-typed",
  hemTag: false,
  unitTimesQty: true,
};

export type QuoteUpgradeInput = Pick<
  PowerState,
  | "rush"
  | "copyRewrite"
  | "seoPass"
  | "brandGuide"
  | "chapterCards"
  | "printFinish"
  | "quantity"
  | "neckLabel"
  | "unitTimesQty"
>;

export function quoteFromPower(studio: StudioId, config: StudioConfig, power: QuoteUpgradeInput) {
  const base = estimateCents(studio, config);
  const lines: { label: string; cents: number }[] = [{ label: "Studio package", cents: base }];
  let subtotal = base;

  if (studio === "web") {
    if (power.copyRewrite) {
      lines.push({ label: "Copy rewrite", cents: 18000 });
      subtotal += 18000;
    }
    if (power.seoPass) {
      lines.push({ label: "SEO pass", cents: 12000 });
      subtotal += 12000;
    }
    if (power.brandGuide) {
      lines.push({ label: "Brand guide", cents: 22000 });
      subtotal += 22000;
    }
  }

  if (studio === "show" && power.chapterCards) {
    lines.push({ label: "Chapter cards", cents: 9000 });
    subtotal += 9000;
  }

  if (studio === "merch") {
    let unitExtra = 0;
    if (power.printFinish === "puff") unitExtra += 600;
    if (power.printFinish === "foil") unitExtra += 800;
    if (power.neckLabel) unitExtra += 400;
    if (unitExtra) {
      lines.push({ label: "Finish and label, per piece", cents: unitExtra });
      subtotal += unitExtra;
    }
    const qty = power.unitTimesQty ? clampQty(power.quantity) : 1;
    if (qty > 1) {
      const multiplied = subtotal * qty;
      lines.push({ label: `Quantity × ${qty}`, cents: multiplied - subtotal });
      subtotal = multiplied;
    }
  }

  let rush = 0;
  if (power.rush === "48") rush = Math.round(subtotal * 0.15);
  if (power.rush === "24") rush = Math.round(subtotal * 0.3);
  if (rush) lines.push({ label: power.rush === "24" ? "24-hour rush" : "48-hour rush", cents: rush });

  return { base, lines, total: subtotal + rush, deposit: Math.round((subtotal + rush) / 2) };
}

export function powerBriefLines(studio: StudioId, config: StudioConfig, power: PowerState): string[] {
  const quote = quoteFromPower(studio, config, power);
  const lines = [
    `Timing: ${power.rush === "standard" ? "Standard" : power.rush === "48" ? "48-hour rush" : "24-hour rush"}`,
  ];
  if (studio === "music") {
    if (power.releaseDate) lines.push(`Release date: ${power.releaseDate}`);
    if (power.catalogNumber) lines.push(`Catalog number: ${power.catalogNumber}`);
    if (power.linerNote) lines.push(`Liner note: ${power.linerNote}`);
    if (power.creditLine) lines.push(`Credit: ${power.creditLine}`);
    if (power.explicit) lines.push("Explicit mark: yes");
    lines.push(`Listen label: ${power.ctaLabel || "Listen"}`);
  }
  if (studio === "web") {
    if (power.copyRewrite) lines.push("Add-on: copy rewrite");
    if (power.seoPass) lines.push("Add-on: SEO pass");
    if (power.brandGuide) lines.push("Add-on: brand guide");
    if (power.pageCount) lines.push(`Page count: ${power.pageCount}`);
  }
  if (studio === "show") {
    if (power.episodeNumber) lines.push(`Episode: ${power.episodeNumber}`);
    if (power.hostRole) lines.push(`Host role: ${power.hostRole}`);
    lines.push(`Cover finish: ${power.coverFinish}`);
    lines.push(`Intro sting: ${power.stingLength}`);
    if (power.chapterCards) lines.push("Add-on: chapter cards");
    if (power.showNotes) lines.push("Show notes template: included in the brief");
  }
  if (studio === "merch") {
    lines.push(`Print finish: ${power.printFinish}`);
    lines.push(`Quantity: ${clampQty(power.quantity)}`);
    lines.push(`Size run: ${power.sizeRun || "S–XL"}`);
    if (power.inkColor) lines.push(`Ink: ${power.inkColor}`);
    if (power.neckLabel) lines.push("Neck label: yes");
    if (power.hemTag) lines.push("Hem tag: yes");
  }
  if (power.holdNote) lines.push("Estimate is for planning and is confirmed after the brief is reviewed.");
  lines.push(`Quoted total: ${formatUsd(quote.total)}`);
  return lines;
}

export function parsePower(value: unknown): PowerState {
  const raw = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const next = { ...defaultPower };
  next.reducedMotion = Boolean(raw.reducedMotion);
  next.highContrast = Boolean(raw.highContrast);
  next.largeType = Boolean(raw.largeType);
  next.compact = Boolean(raw.compact);
  next.rush = raw.rush === "48" || raw.rush === "24" ? raw.rush : "standard";
  next.showDeposit = Boolean(raw.showDeposit);
  next.showSplit = Boolean(raw.showSplit);
  next.showLineItems = raw.showLineItems !== false;
  next.compareAddons = Boolean(raw.compareAddons);
  next.holdNote = Boolean(raw.holdNote);
  next.showRushLine = raw.showRushLine !== false;
  next.foil = clampNumber(raw.foil, 0, 100, defaultPower.foil);
  next.grain = Boolean(raw.grain);
  next.titleCase = raw.titleCase === "upper" || raw.titleCase === "title" ? raw.titleCase : "as-typed";
  next.releaseDate = text(raw.releaseDate, 40);
  next.explicit = Boolean(raw.explicit);
  next.ctaLabel = text(raw.ctaLabel, 24) || "Listen";
  next.hideEmptyLinks = Boolean(raw.hideEmptyLinks);
  next.smartlinkAccent = color(raw.smartlinkAccent, defaultPower.smartlinkAccent);
  next.previewScale = clampNumber(raw.previewScale, 80, 120, 100);
  next.catalogNumber = text(raw.catalogNumber, 24);
  next.linerNote = text(raw.linerNote, 140);
  next.creditLine = text(raw.creditLine, 80);
  next.typeScale = clampNumber(raw.typeScale, 85, 125, 100);
  next.cornerRadius = clampNumber(raw.cornerRadius, 0, 28, 14);
  next.navStyle = raw.navStyle === "editorial" ? "editorial" : "minimal";
  next.heroAlign = raw.heroAlign === "center" ? "center" : "left";
  next.copyRewrite = Boolean(raw.copyRewrite);
  next.seoPass = Boolean(raw.seoPass);
  next.webFrame = raw.webFrame === "desktop" ? "desktop" : "mobile";
  next.brandGuide = Boolean(raw.brandGuide);
  next.pageCount = text(raw.pageCount, 20);
  next.episodeNumber = text(raw.episodeNumber, 20);
  next.safeGuides = Boolean(raw.safeGuides);
  next.lowerThirdPos = raw.lowerThirdPos === "center" ? "center" : "left";
  next.coverFinish = raw.coverFinish === "gloss" ? "gloss" : "matte";
  next.stingLength = text(raw.stingLength, 24) || defaultPower.stingLength;
  next.captionSafe = Boolean(raw.captionSafe);
  next.chapterCards = Boolean(raw.chapterCards);
  next.showNotes = Boolean(raw.showNotes);
  next.thumbBorder = Boolean(raw.thumbBorder);
  next.hostRole = text(raw.hostRole, 40);
  next.printFinish = raw.printFinish === "puff" || raw.printFinish === "foil" ? raw.printFinish : "matte";
  next.inkColor = raw.inkColor ? color(raw.inkColor, "") : "";
  next.sizeRun = text(raw.sizeRun, 40) || defaultPower.sizeRun;
  next.quantity = clampQty(typeof raw.quantity === "number" ? raw.quantity : Number(raw.quantity));
  next.neckLabel = Boolean(raw.neckLabel);
  next.mockupBg = raw.mockupBg === "street" ? "street" : "studio";
  next.monogramCase = raw.monogramCase === "upper" ? "upper" : "as-typed";
  next.hemTag = Boolean(raw.hemTag);
  next.unitTimesQty = raw.unitTimesQty !== false;
  return next;
}

export function applyTitleCase(value: string, mode: PowerState["titleCase"]) {
  if (mode === "upper") return value.toUpperCase();
  if (mode === "title") return value.replace(/\w\S*/g, (word) => word[0].toUpperCase() + word.slice(1).toLowerCase());
  return value;
}

function clampQty(value: number) {
  if (!Number.isFinite(value)) return 1;
  return Math.min(200, Math.max(1, Math.round(value)));
}

function clampNumber(value: unknown, min: number, max: number, fallback: number) {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

function color(value: unknown, fallback: string) {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value) ? value : fallback;
}
