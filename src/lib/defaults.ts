import type { MerchConfig, MusicConfig, ShowConfig, WebConfig } from "./types";

export const defaultMusic: MusicConfig = {
  artistName: "",
  releaseTitle: "",
  releaseType: "Single",
  coverPreset: "obsidian-foil",
  coverImage: null,
  links: { spotify: "", apple: "", soundcloud: "", youtube: "", tidal: "" },
  addons: { customCover: false, animatedTeaser: false, promoKit: false },
};

export const defaultWeb: WebConfig = {
  currentUrl: "",
  aesthetic: "obsidian-foil",
  scope: "landing",
};

export const defaultShow: ShowConfig = {
  showTitle: "",
  hostName: "",
  tagline: "",
  artPreset: "champagne-plate",
  deliverables: {
    coverArt: true,
    introAudio: false,
    thumbnailSystem: true,
    channelBanner: false,
    fullIdentity: false,
  },
};

export const defaultMerch: MerchConfig = {
  text: "",
  logoImage: null,
  garment: "hoodie",
  colorway: "obsidian",
  placement: "front-chest",
  layout: "crest-monogram",
};
