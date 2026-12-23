export const STUDIOS = [
  {
    id: "music",
    name: "Music Release",
    fullName: "Music Release & Smartlink Drop Hub",
    blurb: "Build a live drop page for a single, EP, or album, then send the brief.",
  },
  {
    id: "web",
    name: "Website Makeover",
    fullName: "48-Hour Website & Brand Makeover Studio",
    blurb: "Share the current site or social link, pick a sprint, and book the 48-hour window.",
  },
  {
    id: "show",
    name: "Show Kit",
    fullName: "Podcast & YouTube Show Kit Studio",
    blurb: "Set the show title, preview cover, thumbnail, and lower third, then choose deliverables.",
  },
  {
    id: "merch",
    name: "Custom Merch",
    fullName: "Custom Merch & Streetwear Mockup Studio",
    blurb: "Place a monogram or logo on a garment, review the mockup, and submit the order.",
  },
] as const;

export type StudioId = (typeof STUDIOS)[number]["id"];

export const TEMPLATES: Record<
  StudioId,
  readonly [{ id: string; name: string; mood: string }, { id: string; name: string; mood: string }]
> = {
  music: [
    { id: "obsidian-press", name: "Obsidian Press", mood: "Editorial drop page" },
    { id: "champagne-signal", name: "Champagne Signal", mood: "Cinematic stage" },
  ],
  web: [
    { id: "gallery-atelier", name: "Gallery Atelier", mood: "Quiet brand gallery" },
    { id: "sprint-ledger", name: "Sprint Ledger", mood: "48-hour operations desk" },
  ],
  show: [
    { id: "salon-cover", name: "Salon Cover", mood: "Square art salon" },
    { id: "broadcast-frame", name: "Broadcast Frame", mood: "Channel-first frame" },
  ],
  merch: [
    { id: "maison-lookbook", name: "Maison Lookbook", mood: "Boutique rack" },
    { id: "night-drop", name: "Night Drop", mood: "Streetwear floor" },
  ],
};

export type ArtPreset = {
  id: string;
  name: string;
  bg: string;
  ink: string;
  accent: string;
};

export const ART_PRESETS: ArtPreset[] = [
  { id: "obsidian-foil", name: "Obsidian Foil", bg: "#0c0c0d", ink: "#e8d7b0", accent: "#c6a15b" },
  { id: "champagne-plate", name: "Champagne Plate", bg: "#1a1612", ink: "#f3e6cf", accent: "#d4bc8a" },
  { id: "velvet-field", name: "Velvet Field", bg: "#2a1016", ink: "#f0d5d8", accent: "#b4233a" },
  { id: "platinum-rule", name: "Platinum Rule", bg: "#14171c", ink: "#e7edf4", accent: "#c5ced8" },
  { id: "emerald-night", name: "Emerald Night", bg: "#0c1612", ink: "#d7eadf", accent: "#3f8f6b" },
  { id: "matte-block", name: "Matte Block", bg: "#111111", ink: "#f2f2f2", accent: "#8a8a8a" },
  { id: "chrome-type", name: "Chrome Type", bg: "#0e1114", ink: "#f4f7fa", accent: "#9eb0c0" },
  { id: "bronze-grain", name: "Bronze Grain", bg: "#1a120c", ink: "#f0e0cc", accent: "#a97845" },
];

export const RELEASE_TYPES = ["Single", "EP", "Album"] as const;
export type ReleaseType = (typeof RELEASE_TYPES)[number];

export const STREAMING_PLATFORMS = [
  { id: "spotify", name: "Spotify" },
  { id: "apple", name: "Apple Music" },
  { id: "soundcloud", name: "SoundCloud" },
  { id: "youtube", name: "YouTube" },
  { id: "tidal", name: "Tidal" },
] as const;

export const MUSIC_BASE_CENTS = 22000;
export const MUSIC_ADDONS = [
  { id: "customCover", name: "Custom cover art", cents: 14000 },
  { id: "animatedTeaser", name: "Animated teaser", cents: 11000 },
  { id: "promoKit", name: "Full promo kit", cents: 18000 },
] as const;

export const WEB_SCOPES = [
  {
    id: "landing",
    name: "Landing Page Refresh",
    detail: "One page, rewritten hierarchy, and a sharper first screen.",
    cents: 48000,
  },
  {
    id: "full-site",
    name: "Full Site Overhaul",
    detail: "Core pages restyled and rebuilt for the 48-hour sprint.",
    cents: 98000,
  },
  {
    id: "brand-web",
    name: "Brand + Web Identity",
    detail: "Type, palette, and site system delivered together.",
    cents: 148000,
  },
  {
    id: "storefront",
    name: "Storefront Upgrade",
    detail: "Product pages, collection flow, and checkout presentation.",
    cents: 118000,
  },
] as const;

export const SHOW_DELIVERABLES = [
  { id: "coverArt", name: "Cover Art", cents: 12000 },
  { id: "introAudio", name: "Intro Audio", cents: 16000 },
  { id: "thumbnailSystem", name: "Thumbnail System", cents: 13000 },
  { id: "channelBanner", name: "Channel Banner", cents: 9000 },
  { id: "fullIdentity", name: "Full Show Identity", cents: 42000 },
] as const;

export const GARMENTS = [
  { id: "hoodie", name: "Heavyweight Hoodie", cents: 7200 },
  { id: "tee", name: "Boxy Tee", cents: 4200 },
  { id: "cap", name: "Structured Cap", cents: 3600 },
  { id: "tote", name: "Luxury Tote", cents: 3200 },
  { id: "crewneck", name: "Crewneck", cents: 5600 },
] as const;

export const COLORWAYS = [
  { id: "obsidian", name: "Obsidian", fill: "#161616", ink: "#f3ead7" },
  { id: "champagne", name: "Champagne", fill: "#cbb892", ink: "#1a140c" },
  { id: "bone", name: "Bone", fill: "#e7e0d4", ink: "#1c1a17" },
  { id: "crimson", name: "Crimson", fill: "#5c1824", ink: "#f6e4e6" },
  { id: "forest", name: "Forest", fill: "#1b3328", ink: "#e5f0e8" },
  { id: "slate", name: "Slate", fill: "#3a424c", ink: "#eef2f6" },
] as const;

export const PLACEMENTS = [
  { id: "front-chest", name: "Front Chest" },
  { id: "full-back", name: "Full Back" },
  { id: "sleeve", name: "Sleeve" },
  { id: "embroidered-crest", name: "Embroidered Crest" },
] as const;

export const MERCH_LAYOUTS = [
  { id: "crest-monogram", name: "Crest Monogram" },
  { id: "editorial-stack", name: "Editorial Stack" },
  { id: "wide-wordmark", name: "Wide Wordmark" },
  { id: "vertical-spine", name: "Vertical Spine" },
  { id: "small-chest", name: "Small Chest Mark" },
  { id: "arc-stamp", name: "Arc Stamp" },
  { id: "split-line", name: "Split Line" },
  { id: "house-script", name: "House Script" },
] as const;

export const CONTACT_PLATFORMS = [
  "X",
  "Instagram",
  "Facebook",
  "Snapchat",
  "Telegram",
  "Email",
] as const;

export const PAYMENT_METHODS = ["Venmo", "Chime", "X Money"] as const;

export function formatUsd(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function artPresetById(id: string): ArtPreset {
  return ART_PRESETS.find((preset) => preset.id === id) ?? ART_PRESETS[0];
}

export function templateName(studio: StudioId, templateId: string): string {
  return TEMPLATES[studio].find((template) => template.id === templateId)?.name ?? templateId;
}
