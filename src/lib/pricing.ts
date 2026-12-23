import {
  GARMENTS,
  MUSIC_ADDONS,
  MUSIC_BASE_CENTS,
  PLACEMENTS,
  SHOW_DELIVERABLES,
  WEB_SCOPES,
  type StudioId,
} from "./catalog";
import type { MerchConfig, MusicConfig, ShowConfig, StudioConfig, WebConfig } from "./types";

export function estimateCents(studio: StudioId, config: StudioConfig): number {
  if (studio === "music") return musicCents(config as MusicConfig);
  if (studio === "web") return webCents(config as WebConfig);
  if (studio === "show") return showCents(config as ShowConfig);
  return merchCents(config as MerchConfig);
}

function musicCents(config: MusicConfig): number {
  let total = MUSIC_BASE_CENTS;
  for (const addon of MUSIC_ADDONS) {
    if (config.addons[addon.id]) total += addon.cents;
  }
  return total;
}

function webCents(config: WebConfig): number {
  return WEB_SCOPES.find((scope) => scope.id === config.scope)?.cents ?? WEB_SCOPES[0].cents;
}

function showCents(config: ShowConfig): number {
  if (config.deliverables.fullIdentity) {
    return SHOW_DELIVERABLES.find((item) => item.id === "fullIdentity")?.cents ?? 42000;
  }
  let total = 0;
  for (const item of SHOW_DELIVERABLES) {
    if (item.id === "fullIdentity") continue;
    if (config.deliverables[item.id]) total += item.cents;
  }
  return total;
}

function merchCents(config: MerchConfig): number {
  const garment = GARMENTS.find((item) => item.id === config.garment)?.cents ?? GARMENTS[0].cents;
  let extra = 0;
  if (config.placement === "full-back") extra += 1000;
  if (config.placement === "sleeve") extra += 800;
  if (config.placement === "embroidered-crest") extra += 1400;
  if (!PLACEMENTS.some((item) => item.id === config.placement)) extra = 0;
  return garment + extra;
}
