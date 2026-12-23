import {
  ART_PRESETS,
  COLORWAYS,
  CONTACT_PLATFORMS,
  GARMENTS,
  MERCH_LAYOUTS,
  PAYMENT_METHODS,
  PLACEMENTS,
  RELEASE_TYPES,
  STUDIOS,
  TEMPLATES,
  WEB_SCOPES,
  type StudioId,
} from "./catalog";
import { parsePower, type PowerState } from "./power";
import type { MerchConfig, MusicConfig, ShowConfig, StudioConfig, WebConfig } from "./types";

const MAX_IMAGE = 380_000;
const BLOCKED = /tiktok/i;

export type OrderInput = {
  studio: StudioId;
  template: string;
  config: StudioConfig;
  name: string;
  contactPlatform: string;
  contactHandle: string;
  paymentMethod: string;
  notes: string;
  upgrades: PowerState;
};

export function parseOrderInput(body: unknown): { ok: true; value: OrderInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Send a project request." };
  const raw = body as Record<string, unknown>;
  const studio = raw.studio;
  if (!STUDIOS.some((item) => item.id === studio)) return { ok: false, error: "Choose a studio." };
  const studioId = studio as StudioId;
  const template = asText(raw.template, 40);
  if (!TEMPLATES[studioId].some((item) => item.id === template)) {
    return { ok: false, error: "Choose a studio template." };
  }
  const config = parseConfig(studioId, raw.config);
  if (!config.ok) return config;
  const name = asText(raw.name, 80);
  if (name.length < 2) return { ok: false, error: "Enter your name." };
  const contactPlatform = asText(raw.contactPlatform, 20);
  if (!CONTACT_PLATFORMS.includes(contactPlatform as (typeof CONTACT_PLATFORMS)[number])) {
    return { ok: false, error: "Choose a contact platform." };
  }
  const contactHandle = asText(raw.contactHandle, 120);
  if (contactHandle.length < 2) return { ok: false, error: "Enter your handle or email." };
  if (BLOCKED.test(contactHandle) || BLOCKED.test(contactPlatform)) {
    return { ok: false, error: "Use X, Instagram, Facebook, Snapchat, Telegram, or email." };
  }
  if (contactPlatform === "Email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactHandle)) {
    return { ok: false, error: "Enter a valid email address." };
  }
  const paymentMethod = asText(raw.paymentMethod, 20);
  if (!PAYMENT_METHODS.includes(paymentMethod as (typeof PAYMENT_METHODS)[number])) {
    return { ok: false, error: "Choose a payment method." };
  }
  const notes = asText(raw.notes, 2000);
  const upgrades = parsePower(raw.upgrades);
  if (BLOCKED.test(notes) || BLOCKED.test(JSON.stringify(config.value)) || BLOCKED.test(JSON.stringify(upgrades))) {
    return { ok: false, error: "Remove unsupported platform references from the request." };
  }
  return {
    ok: true,
    value: {
      studio: studioId,
      template,
      config: config.value,
      name,
      contactPlatform,
      contactHandle,
      paymentMethod,
      notes,
      upgrades,
    },
  };
}

function parseConfig(
  studio: StudioId,
  value: unknown,
): { ok: true; value: StudioConfig } | { ok: false; error: string } {
  if (!value || typeof value !== "object") return { ok: false, error: "Complete the studio details." };
  if (studio === "music") return parseMusic(value as Record<string, unknown>);
  if (studio === "web") return parseWeb(value as Record<string, unknown>);
  if (studio === "show") return parseShow(value as Record<string, unknown>);
  return parseMerch(value as Record<string, unknown>);
}

function parseMusic(raw: Record<string, unknown>): { ok: true; value: MusicConfig } | { ok: false; error: string } {
  const artistName = asText(raw.artistName, 80);
  const releaseTitle = asText(raw.releaseTitle, 100);
  if (artistName.length < 1 || releaseTitle.length < 1) {
    return { ok: false, error: "Add the artist name and release title." };
  }
  const releaseType = asText(raw.releaseType, 12);
  if (!RELEASE_TYPES.includes(releaseType as (typeof RELEASE_TYPES)[number])) {
    return { ok: false, error: "Choose Single, EP, or Album." };
  }
  const coverPreset = asText(raw.coverPreset, 40);
  if (!ART_PRESETS.some((item) => item.id === coverPreset)) {
    return { ok: false, error: "Choose a cover design." };
  }
  const coverImage = parseImage(raw.coverImage);
  if (coverImage === "invalid") return { ok: false, error: "Upload a smaller cover image." };
  const linksRaw = raw.links && typeof raw.links === "object" ? (raw.links as Record<string, unknown>) : {};
  const links = {
    spotify: parseLink(linksRaw.spotify),
    apple: parseLink(linksRaw.apple),
    soundcloud: parseLink(linksRaw.soundcloud),
    youtube: parseLink(linksRaw.youtube),
    tidal: parseLink(linksRaw.tidal),
  };
  if (Object.values(links).includes("invalid")) {
    return { ok: false, error: "Streaming links must be http or https addresses." };
  }
  const addonsRaw = raw.addons && typeof raw.addons === "object" ? (raw.addons as Record<string, unknown>) : {};
  return {
    ok: true,
    value: {
      artistName,
      releaseTitle,
      releaseType: releaseType as MusicConfig["releaseType"],
      coverPreset,
      coverImage,
      links: {
        spotify: links.spotify === "invalid" ? "" : links.spotify,
        apple: links.apple === "invalid" ? "" : links.apple,
        soundcloud: links.soundcloud === "invalid" ? "" : links.soundcloud,
        youtube: links.youtube === "invalid" ? "" : links.youtube,
        tidal: links.tidal === "invalid" ? "" : links.tidal,
      },
      addons: {
        customCover: Boolean(addonsRaw.customCover),
        animatedTeaser: Boolean(addonsRaw.animatedTeaser),
        promoKit: Boolean(addonsRaw.promoKit),
      },
    },
  };
}

function parseWeb(raw: Record<string, unknown>): { ok: true; value: WebConfig } | { ok: false; error: string } {
  const currentUrl = asText(raw.currentUrl, 300);
  if (currentUrl.length < 3) return { ok: false, error: "Add the current website or social link." };
  if (BLOCKED.test(currentUrl)) return { ok: false, error: "Use a website, X, Instagram, Facebook, Snapchat, Telegram, or YouTube link." };
  const aesthetic = asText(raw.aesthetic, 40);
  if (!ART_PRESETS.some((item) => item.id === aesthetic)) {
    return { ok: false, error: "Choose a redesign aesthetic." };
  }
  const scope = asText(raw.scope, 40);
  if (!WEB_SCOPES.some((item) => item.id === scope)) return { ok: false, error: "Choose a sprint scope." };
  return { ok: true, value: { currentUrl, aesthetic, scope } };
}

function parseShow(raw: Record<string, unknown>): { ok: true; value: ShowConfig } | { ok: false; error: string } {
  const showTitle = asText(raw.showTitle, 80);
  const hostName = asText(raw.hostName, 80);
  const tagline = asText(raw.tagline, 140);
  if (showTitle.length < 1 || hostName.length < 1) {
    return { ok: false, error: "Add the show title and host name." };
  }
  const artPreset = asText(raw.artPreset, 40);
  if (!ART_PRESETS.some((item) => item.id === artPreset)) {
    return { ok: false, error: "Choose a show-art design." };
  }
  const deliverablesRaw =
    raw.deliverables && typeof raw.deliverables === "object"
      ? (raw.deliverables as Record<string, unknown>)
      : {};
  const deliverables = {
    coverArt: Boolean(deliverablesRaw.coverArt),
    introAudio: Boolean(deliverablesRaw.introAudio),
    thumbnailSystem: Boolean(deliverablesRaw.thumbnailSystem),
    channelBanner: Boolean(deliverablesRaw.channelBanner),
    fullIdentity: Boolean(deliverablesRaw.fullIdentity),
  };
  if (!Object.values(deliverables).some(Boolean)) {
    return { ok: false, error: "Choose at least one show-kit deliverable." };
  }
  return { ok: true, value: { showTitle, hostName, tagline, artPreset, deliverables } };
}

function parseMerch(raw: Record<string, unknown>): { ok: true; value: MerchConfig } | { ok: false; error: string } {
  const text = asText(raw.text, 40);
  const logoImage = parseImage(raw.logoImage);
  if (logoImage === "invalid") return { ok: false, error: "Upload a smaller logo." };
  if (!text && !logoImage) return { ok: false, error: "Add custom text, a monogram, or a logo." };
  const garment = asText(raw.garment, 20);
  const colorway = asText(raw.colorway, 20);
  const placement = asText(raw.placement, 30);
  const layout = asText(raw.layout, 30);
  if (!GARMENTS.some((item) => item.id === garment)) return { ok: false, error: "Choose a garment." };
  if (!COLORWAYS.some((item) => item.id === colorway)) return { ok: false, error: "Choose a colorway." };
  if (!PLACEMENTS.some((item) => item.id === placement)) return { ok: false, error: "Choose a print placement." };
  if (!MERCH_LAYOUTS.some((item) => item.id === layout)) return { ok: false, error: "Choose a layout." };
  return { ok: true, value: { text, logoImage, garment, colorway, placement, layout } };
}

function asText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

function parseImage(value: unknown): string | null | "invalid" {
  if (value == null || value === "") return null;
  if (typeof value !== "string") return "invalid";
  if (!/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(value)) return "invalid";
  if (value.length > MAX_IMAGE) return "invalid";
  return value;
}

function parseLink(value: unknown): string | "invalid" {
  const text = asText(value, 300);
  if (!text) return "";
  try {
    const url = new URL(text);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "invalid";
    if (BLOCKED.test(url.hostname) || BLOCKED.test(text)) return "invalid";
    return url.toString();
  } catch {
    return "invalid";
  }
}
