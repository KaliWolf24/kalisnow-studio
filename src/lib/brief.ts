import {
  ART_PRESETS,
  COLORWAYS,
  GARMENTS,
  MERCH_LAYOUTS,
  MUSIC_ADDONS,
  PLACEMENTS,
  SHOW_DELIVERABLES,
  STUDIOS,
  WEB_SCOPES,
  formatUsd,
  templateName,
  type StudioId,
} from "./catalog";
import { paymentBriefLines } from "./payments";
import { powerBriefLines, quoteFromPower, type PowerState } from "./power";
import type { MerchConfig, MusicConfig, ShowConfig, StudioConfig, WebConfig } from "./types";

export function buildBrief(input: {
  referenceCode?: string;
  studio: StudioId;
  template: string;
  config: StudioConfig;
  power: PowerState;
  name: string;
  contactPlatform: string;
  contactHandle: string;
  paymentMethod: string;
  notes: string;
}): string {
  const studio = STUDIOS.find((item) => item.id === input.studio);
  const estimate = quoteFromPower(input.studio, input.config, input.power).total;
  const lines = [
    "KaliSnow Studio project brief",
    input.referenceCode ? `Reference: ${input.referenceCode}` : null,
    `Studio: ${studio?.fullName ?? input.studio}`,
    `Template: ${templateName(input.studio, input.template)}`,
    `Estimate: ${formatUsd(estimate)}`,
    "",
    ...studioLines(input.studio, input.config),
    ...powerBriefLines(input.studio, input.config, input.power),
    "",
    `Name: ${input.name}`,
    `Contact: ${input.contactPlatform} · ${input.contactHandle}`,
    `Payment: ${input.paymentMethod}`,
    ...paymentBriefLines(input.referenceCode),
    input.notes.trim() ? `Notes: ${input.notes.trim()}` : "Notes: none",
  ];
  return lines.filter((line) => line !== null).join("\n");
}

function studioLines(studio: StudioId, config: StudioConfig): string[] {
  if (studio === "music") return musicLines(config as MusicConfig);
  if (studio === "web") return webLines(config as WebConfig);
  if (studio === "show") return showLines(config as ShowConfig);
  return merchLines(config as MerchConfig);
}

function musicLines(config: MusicConfig): string[] {
  const preset = ART_PRESETS.find((item) => item.id === config.coverPreset)?.name ?? config.coverPreset;
  const addons = MUSIC_ADDONS.filter((addon) => config.addons[addon.id]).map((addon) => addon.name);
  const links = Object.entries(config.links)
    .filter(([, value]) => value.trim())
    .map(([key, value]) => `${key}: ${value.trim()}`);
  return [
    `Artist: ${config.artistName || "—"}`,
    `Release: ${config.releaseTitle || "—"}`,
    `Type: ${config.releaseType}`,
    `Cover: ${config.coverImage ? "Uploaded artwork" : preset}`,
    `Add-ons: ${addons.length ? addons.join(", ") : "none"}`,
    ...(links.length ? ["Streaming links:", ...links] : ["Streaming links: none yet"]),
  ];
}

function webLines(config: WebConfig): string[] {
  const aesthetic = ART_PRESETS.find((item) => item.id === config.aesthetic)?.name ?? config.aesthetic;
  const scope = WEB_SCOPES.find((item) => item.id === config.scope);
  return [
    `Current link: ${config.currentUrl || "—"}`,
    `Aesthetic: ${aesthetic}`,
    `Sprint: ${scope?.name ?? config.scope}`,
    scope ? `Sprint detail: ${scope.detail}` : "",
  ].filter(Boolean);
}

function showLines(config: ShowConfig): string[] {
  const preset = ART_PRESETS.find((item) => item.id === config.artPreset)?.name ?? config.artPreset;
  const chosen = SHOW_DELIVERABLES.filter((item) => config.deliverables[item.id]).map((item) => item.name);
  return [
    `Show: ${config.showTitle || "—"}`,
    `Host: ${config.hostName || "—"}`,
    `Tagline: ${config.tagline || "—"}`,
    `Show art: ${preset}`,
    `Deliverables: ${chosen.length ? chosen.join(", ") : "none selected"}`,
  ];
}

function merchLines(config: MerchConfig): string[] {
  const garment = GARMENTS.find((item) => item.id === config.garment)?.name ?? config.garment;
  const colorway = COLORWAYS.find((item) => item.id === config.colorway)?.name ?? config.colorway;
  const placement = PLACEMENTS.find((item) => item.id === config.placement)?.name ?? config.placement;
  const layout = MERCH_LAYOUTS.find((item) => item.id === config.layout)?.name ?? config.layout;
  return [
    `Garment: ${garment}`,
    `Colorway: ${colorway}`,
    `Placement: ${placement}`,
    `Layout: ${layout}`,
    `Mark: ${config.logoImage ? "Uploaded logo" : config.text || "—"}`,
  ];
}
