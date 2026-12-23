import type { ReleaseType, StudioId } from "./catalog";

export type MusicConfig = {
  artistName: string;
  releaseTitle: string;
  releaseType: ReleaseType;
  coverPreset: string;
  coverImage: string | null;
  links: {
    spotify: string;
    apple: string;
    soundcloud: string;
    youtube: string;
    tidal: string;
  };
  addons: {
    customCover: boolean;
    animatedTeaser: boolean;
    promoKit: boolean;
  };
};

export type WebConfig = {
  currentUrl: string;
  aesthetic: string;
  scope: string;
};

export type ShowConfig = {
  showTitle: string;
  hostName: string;
  tagline: string;
  artPreset: string;
  deliverables: {
    coverArt: boolean;
    introAudio: boolean;
    thumbnailSystem: boolean;
    channelBanner: boolean;
    fullIdentity: boolean;
  };
};

export type MerchConfig = {
  text: string;
  logoImage: string | null;
  garment: string;
  colorway: string;
  placement: string;
  layout: string;
};

export type StudioConfig = MusicConfig | WebConfig | ShowConfig | MerchConfig;

export type OrderDraft = {
  studio: StudioId;
  template: string;
  config: StudioConfig;
};

export type StoredOrder = {
  id: string;
  reference_code: string;
  created_at: string;
  studio: StudioId;
  template: string;
  client_name: string;
  contact_platform: string;
  contact_handle: string;
  payment_method: string;
  notes: string;
  estimate_cents: number;
  config: StudioConfig;
  brief: string;
};
