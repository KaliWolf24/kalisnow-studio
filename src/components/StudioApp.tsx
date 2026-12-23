"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { PaymentCheckout } from "@/components/PaymentCheckout";
import { saveLocalOrder } from "@/lib/localOrders";
import { PowerPack } from "@/components/PowerPack";
import {
  ART_PRESETS,
  COLORWAYS,
  CONTACT_PLATFORMS,
  GARMENTS,
  MERCH_LAYOUTS,
  MUSIC_ADDONS,
  PAYMENT_METHODS,
  PLACEMENTS,
  RELEASE_TYPES,
  SHOW_DELIVERABLES,
  STREAMING_PLATFORMS,
  STUDIOS,
  TEMPLATES,
  WEB_SCOPES,
  artPresetById,
  formatUsd,
  type StudioId,
} from "@/lib/catalog";
import { buildBrief } from "@/lib/brief";
import { defaultMerch, defaultMusic, defaultShow, defaultWeb } from "@/lib/defaults";
import {
  applyTitleCase,
  defaultPower,
  parsePower,
  quoteFromPower,
  type PowerState,
} from "@/lib/power";
import type { MerchConfig, MusicConfig, ShowConfig, StudioConfig, WebConfig } from "@/lib/types";

const DRAFT_KEY = "kalisnow-studio-draft";

type Templates = Record<StudioId, string>;

const initialTemplates: Templates = {
  music: TEMPLATES.music[0].id,
  web: TEMPLATES.web[0].id,
  show: TEMPLATES.show[0].id,
  merch: TEMPLATES.merch[0].id,
};

export function StudioApp() {
  const [studio, setStudio] = useState<StudioId>("music");
  const [templates, setTemplates] = useState<Templates>(initialTemplates);
  const [music, setMusic] = useState<MusicConfig>(defaultMusic);
  const [web, setWeb] = useState<WebConfig>(defaultWeb);
  const [show, setShow] = useState<ShowConfig>(defaultShow);
  const [merch, setMerch] = useState<MerchConfig>(defaultMerch);
  const [power, setPower] = useState<PowerState>(defaultPower);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [powerOpen, setPowerOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [status, setStatus] = useState("");
  const [undo, setUndo] = useState<null | {
    music: MusicConfig;
    web: WebConfig;
    show: ShowConfig;
    merch: MerchConfig;
    power: PowerState;
  }>(null);

  const template = templates[studio];
  const config = studio === "music" ? music : studio === "web" ? web : studio === "show" ? show : merch;
  const quote = quoteFromPower(studio, config, power);
  const estimate = quote.total;
  const activeStudio = STUDIOS.find((item) => item.id === studio)!;
  const brief = buildBrief({
    studio,
    template,
    config,
    power,
    name: "—",
    contactPlatform: "Instagram",
    contactHandle: "—",
    paymentMethod: "Venmo",
    notes: "",
  });

  function remember() {
    setUndo({ music, web, show, merch, power });
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (event.key === "1") setStudio("music");
      if (event.key === "2") setStudio("web");
      if (event.key === "3") setStudio("show");
      if (event.key === "4") setStudio("merch");
      if (event.key === "t" || event.key === "T") {
        const options = TEMPLATES[studio];
        setTemplates((current) => ({
          ...current,
          [studio]: current[studio] === options[0].id ? options[1].id : options[0].id,
        }));
      }
      if (event.key === "p" || event.key === "P") setPowerOpen(true);
      if (event.key === "r" || event.key === "R") setDrawerOpen(true);
      if (event.key === "?") setShortcutsOpen(true);
      if (event.key === "Escape") {
        setDrawerOpen(false);
        setPayOpen(false);
        setPowerOpen(false);
        setShortcutsOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [studio]);

  return (
    <div
      className="studio-shell"
      data-template={template}
      data-contrast={power.highContrast ? "high" : "normal"}
      data-type={power.largeType ? "large" : "normal"}
      data-density={power.compact ? "compact" : "normal"}
      data-motion={power.reducedMotion ? "reduced" : "full"}
    >
      <header className="topbar">
        <a className="brand" href="#top">
          <strong>KaliSnow</strong>
          <span>Studio</span>
        </a>
        <div className="top-actions">
          <Link className="ghost-link" href="/orders">
            Orders
          </Link>
          <button className="ghost-btn" type="button" onClick={() => setPowerOpen(true)}>
            Power Pack
          </button>
          <button className="gold-btn" type="button" onClick={() => setPayOpen(true)}>
            Pay $3.99
          </button>
          <button className="ghost-btn" type="button" onClick={() => setDrawerOpen(true)}>
            Request
          </button>
        </div>
      </header>

      <section className="hero" id="top">
        <p className="eyebrow">Katie Schley · custom production</p>
        <h1>Four studios. Two designs each.</h1>
        <p>
          Configure a music drop page, a 48-hour website sprint, a show kit, or a merch mockup.
          Switch the studio template, review the live preview, and send a project request with a
          reference code.
        </p>
        <div className="pay-hero">
          <div>
            <p className="eyebrow">Studio access</p>
            <strong>$3.99</strong>
            <p>Pay $3.99 for KaliSnow Studio with Venmo, Chime, or X Money.</p>
          </div>
          <button className="gold-btn" type="button" onClick={() => setPayOpen(true)}>
            Pay Now · $3.99
          </button>
        </div>
      </section>

      <nav className="studio-nav" aria-label="Studios">
        {STUDIOS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`studio-chip ${studio === item.id ? "active" : ""}`}
            onClick={() => setStudio(item.id)}
          >
            <strong>{item.name}</strong>
            <span>{item.blurb}</span>
          </button>
        ))}
      </nav>

      <section className="workspace">
        <div className="workspace-head">
          <div>
            <p className="eyebrow">{activeStudio.fullName}</p>
            <h2>{activeStudio.name}</h2>
            <p>Toggle the two studio designs. Each one changes layout, type, and mood.</p>
          </div>
          <div className="template-toggle" role="tablist" aria-label="Studio templates">
            {TEMPLATES[studio].map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={template === item.id}
                className={template === item.id ? "active" : ""}
                onClick={() => setTemplates((current) => ({ ...current, [studio]: item.id }))}
              >
                <strong>{item.name}</strong>
                <span>{item.mood}</span>
              </button>
            ))}
          </div>
        </div>

        {studio === "music" ? (
          <MusicStudio
            template={template}
            config={music}
            power={power}
            onChange={(next) => {
              remember();
              setMusic(next);
            }}
          />
        ) : null}
        {studio === "web" ? (
          <WebStudio
            template={template}
            config={web}
            power={power}
            onChange={(next) => {
              remember();
              setWeb(next);
            }}
          />
        ) : null}
        {studio === "show" ? (
          <ShowStudio
            template={template}
            config={show}
            power={power}
            onChange={(next) => {
              remember();
              setShow(next);
            }}
          />
        ) : null}
        {studio === "merch" ? (
          <MerchStudio
            template={template}
            config={merch}
            power={power}
            onChange={(next) => {
              remember();
              setMerch(next);
            }}
          />
        ) : null}
      </section>

      <div className="estimate-bar">
        <div>
          <p className="eyebrow">Estimate</p>
          <strong>{formatUsd(estimate)}</strong>
          {power.showDeposit ? <p>Deposit {formatUsd(quote.deposit)}</p> : null}
        </div>
        <div className="estimate-actions">
          <button className="gold-btn" type="button" onClick={() => setPayOpen(true)}>
            Pay $3.99
          </button>
          <button className="ghost-btn" type="button" onClick={() => setDrawerOpen(true)}>
            Send project request
          </button>
        </div>
      </div>

      <footer className="site-foot">
        <span>KaliSnow Studio</span>
        <Link href="/orders">Studio orders</Link>
      </footer>

      {payOpen ? (
        <div className="drawer-backdrop" onClick={() => setPayOpen(false)}>
          <aside className="drawer" onClick={(event) => event.stopPropagation()}>
            <PaymentCheckout />
            <div className="drawer-actions">
              <button className="ghost-btn" type="button" onClick={() => setPayOpen(false)}>
                Close
              </button>
            </div>
          </aside>
        </div>
      ) : null}

      {drawerOpen ? (
        <OrderDrawer
          studio={studio}
          template={template}
          config={config}
          power={power}
          estimate={estimate}
          onClose={() => setDrawerOpen(false)}
        />
      ) : null}

      <PowerPack
        open={powerOpen}
        studio={studio}
        config={config}
        power={power}
        brief={brief}
        status={status}
        onClose={() => setPowerOpen(false)}
        onPower={(next) => {
          remember();
          setPower(next);
        }}
        onSaveDraft={() => {
          localStorage.setItem(
            DRAFT_KEY,
            JSON.stringify({ studio, templates, music, web, show, merch, power }),
          );
          setStatus("Draft saved on this device.");
        }}
        onRestoreDraft={() => {
          const raw = localStorage.getItem(DRAFT_KEY);
          if (!raw) {
            setStatus("No saved draft on this device.");
            return;
          }
          const draft = JSON.parse(raw) as {
            studio?: StudioId;
            templates?: Templates;
            music?: MusicConfig;
            web?: WebConfig;
            show?: ShowConfig;
            merch?: MerchConfig;
            power?: PowerState;
          };
          if (draft.studio) setStudio(draft.studio);
          if (draft.templates) setTemplates(draft.templates);
          if (draft.music) setMusic(draft.music);
          if (draft.web) setWeb(draft.web);
          if (draft.show) setShow(draft.show);
          if (draft.merch) setMerch(draft.merch);
          if (draft.power) setPower(parsePower(draft.power));
          setStatus("Draft restored.");
        }}
        onClearDraft={() => {
          localStorage.removeItem(DRAFT_KEY);
          setStatus("Draft cleared.");
        }}
        onUndo={() => {
          if (!undo) {
            setStatus("Nothing to undo yet.");
            return;
          }
          setMusic(undo.music);
          setWeb(undo.web);
          setShow(undo.show);
          setMerch(undo.merch);
          setPower(undo.power);
          setUndo(null);
          setStatus("Last edit undone.");
        }}
        onShowShortcuts={() => setShortcutsOpen(true)}
      />

      {shortcutsOpen ? (
        <div className="drawer-backdrop" onClick={() => setShortcutsOpen(false)}>
          <aside className="drawer" onClick={(event) => event.stopPropagation()}>
            <p className="eyebrow">Keyboard</p>
            <h2>Shortcuts</h2>
            <ul className="shortcut-list">
              <li>1–4 switch studios</li>
              <li>T toggles the studio template</li>
              <li>P opens the Power Pack</li>
              <li>R opens the project request</li>
              <li>? opens this guide</li>
              <li>Esc closes drawers</li>
            </ul>
            <button className="ghost-btn" type="button" onClick={() => setShortcutsOpen(false)}>
              Close
            </button>
          </aside>
        </div>
      ) : null}
    </div>
  );
}

function MusicStudio({
  template,
  config,
  power,
  onChange,
}: {
  template: string;
  config: MusicConfig;
  power: PowerState;
  onChange: (config: MusicConfig) => void;
}) {
  const preset = artPresetById(config.coverPreset);
  const title = applyTitleCase(config.releaseTitle || "Release title", power.titleCase);
  const artist = config.artistName || "Artist name";
  const platforms = STREAMING_PLATFORMS.filter(
    (platform) => !power.hideEmptyLinks || config.links[platform.id].trim(),
  );

  return (
    <div className="stage">
      <div className="panel">
        <h3>Release details</h3>
        <div className="field">
          <label htmlFor="artist">Artist name</label>
          <input
            id="artist"
            value={config.artistName}
            onChange={(event) => onChange({ ...config, artistName: event.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="release">Release title</label>
          <input
            id="release"
            value={config.releaseTitle}
            onChange={(event) => onChange({ ...config, releaseTitle: event.target.value })}
          />
        </div>
        <p className="choice-label">Release type</p>
        <div className="choice-row">
          {RELEASE_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              className={`choice ${config.releaseType === type ? "active" : ""}`}
              onClick={() => onChange({ ...config, releaseType: type })}
            >
              {type}
            </button>
          ))}
        </div>
        <p className="choice-label">Cover and page design</p>
        <div className="preset-grid">
          {ART_PRESETS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`preset ${config.coverPreset === item.id ? "active" : ""}`}
              onClick={() => onChange({ ...config, coverPreset: item.id })}
            >
              <span className="swatch" style={{ background: item.bg, boxShadow: `inset 0 -3px 0 ${item.accent}` }} />
              {item.name}
            </button>
          ))}
        </div>
        <div className="field" style={{ marginTop: 12 }}>
          <label className="file-btn">
            Upload cover image
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                onChange({ ...config, coverImage: await compressImage(file) });
              }}
            />
          </label>
        </div>
        {STREAMING_PLATFORMS.map((platform) => (
          <div className="field" key={platform.id}>
            <label htmlFor={platform.id}>{platform.name}</label>
            <input
              id={platform.id}
              inputMode="url"
              value={config.links[platform.id]}
              onChange={(event) =>
                onChange({ ...config, links: { ...config.links, [platform.id]: event.target.value } })
              }
            />
          </div>
        ))}
        <p className="choice-label">Paid add-ons</p>
        <div className="addon-list">
          {MUSIC_ADDONS.map((addon) => (
            <button
              key={addon.id}
              type="button"
              className={`addon ${config.addons[addon.id] ? "active" : ""}`}
              onClick={() =>
                onChange({ ...config, addons: { ...config.addons, [addon.id]: !config.addons[addon.id] } })
              }
            >
              <span>{addon.name}</span>
              <small>{formatUsd(addon.cents)}</small>
            </button>
          ))}
        </div>
      </div>

      <div
        className={`preview-panel ${template === "obsidian-press" ? "preview-music-press" : "preview-music-signal"}`}
        style={{ ["--smart-accent" as string]: power.smartlinkAccent, transform: `scale(${power.previewScale / 100})`, transformOrigin: "top center" }}
      >
        <h3>Live smartlink preview</h3>
        {template === "obsidian-press" ? (
          <div className="phone">
            <div className="phone-notch" />
            <div
              className={`cover-art ${power.grain ? "grain" : ""}`}
              style={{
                background: preset.bg,
                color: preset.ink,
                boxShadow: `inset 0 0 ${power.foil}px ${power.smartlinkAccent}`,
              }}
            >
              {config.coverImage ? <img src={config.coverImage} alt="" /> : null}
              <div className="cover-copy">
                <h4>{title}</h4>
                <p>{artist}</p>
                {power.explicit ? <p>Explicit</p> : null}
              </div>
            </div>
            <div className="stream-list">
              <strong style={{ fontFamily: "var(--font-cormorant), serif", fontSize: 22 }}>{title}</strong>
              <span>{config.releaseType}</span>
              {power.releaseDate ? <span>{power.releaseDate}</span> : null}
              {power.catalogNumber ? <span>{power.catalogNumber}</span> : null}
              {platforms.map((platform) => (
                <span key={platform.id} style={{ borderColor: power.smartlinkAccent }}>
                  {platform.name}
                  <em>{config.links[platform.id] ? power.ctaLabel || "Listen" : "Link pending"}</em>
                </span>
              ))}
              {power.linerNote ? <span>{power.linerNote}</span> : null}
              {power.creditLine ? <span>{power.creditLine}</span> : null}
            </div>
          </div>
        ) : (
          <div className="signal-stage">
            <div
              className={`signal-cover ${power.grain ? "grain" : ""}`}
              style={{
                background: preset.bg,
                color: preset.ink,
                boxShadow: `inset 0 0 ${power.foil}px ${power.smartlinkAccent}`,
              }}
            >
              {config.coverImage ? <img src={config.coverImage} alt="" /> : null}
              <div className="cover-copy">
                <p>{config.releaseType}</p>
                <h4>{title}</h4>
                <p>{artist}</p>
                {power.explicit ? <p>Explicit</p> : null}
                {power.releaseDate ? <p>{power.releaseDate}</p> : null}
              </div>
            </div>
            <div className="signal-pills">
              {platforms.map((platform) => (
                <span key={platform.id} style={{ borderColor: power.smartlinkAccent }}>
                  {platform.name}
                </span>
              ))}
            </div>
            {power.catalogNumber ? <p>{power.catalogNumber}</p> : null}
            {power.linerNote ? <p>{power.linerNote}</p> : null}
            {power.creditLine ? <p>{power.creditLine}</p> : null}
          </div>
        )}
      </div>
    </div>
  );
}

function WebStudio({
  template,
  config,
  power,
  onChange,
}: {
  template: string;
  config: WebConfig;
  power: PowerState;
  onChange: (config: WebConfig) => void;
}) {
  const preset = artPresetById(config.aesthetic);
  const scope = WEB_SCOPES.find((item) => item.id === config.scope) ?? WEB_SCOPES[0];

  return (
    <div className="stage">
      <div className="panel">
        <h3>Sprint brief</h3>
        <div className="field">
          <label htmlFor="current-url">Current website or social link</label>
          <input
            id="current-url"
            value={config.currentUrl}
            onChange={(event) => onChange({ ...config, currentUrl: event.target.value })}
          />
        </div>
        <p className="choice-label">Redesign aesthetic</p>
        <div className="preset-grid">
          {ART_PRESETS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`preset ${config.aesthetic === item.id ? "active" : ""}`}
              onClick={() => onChange({ ...config, aesthetic: item.id })}
            >
              <span className="swatch" style={{ background: `linear-gradient(90deg, ${item.bg}, ${item.accent})` }} />
              {item.name}
            </button>
          ))}
        </div>
        <p className="choice-label" style={{ marginTop: 12 }}>
          Sprint scope
        </p>
        <div className="scope-list">
          {WEB_SCOPES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`scope ${config.scope === item.id ? "active" : ""}`}
              onClick={() => onChange({ ...config, scope: item.id })}
            >
              <strong>{item.name}</strong>
              <small>{item.detail}</small>
              <span>{formatUsd(item.cents)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className={`preview-panel ${template === "gallery-atelier" ? "preview-web-atelier" : "preview-web-ledger"}`}>
        <h3>Live style preview</h3>
        <div className={`site-frame ${power.webFrame}`}>
          <div className={`site-nav ${power.navStyle}`}>
            <span>Studio</span>
            <span>{power.navStyle === "editorial" ? "Work  ·  Notes  ·  Contact" : "Menu"}</span>
          </div>
        {template === "gallery-atelier" ? (
          <div
            className="style-card"
            style={{
              background: preset.bg,
              color: preset.ink,
              borderRadius: power.cornerRadius,
              fontSize: `${power.typeScale}%`,
              textAlign: power.heroAlign,
            }}
          >
            <p style={{ letterSpacing: "0.16em", textTransform: "uppercase", fontSize: 11 }}>{preset.name}</p>
            <h4 style={{ fontFamily: "var(--font-italiana), serif" }}>A quieter first screen</h4>
            <p>{config.currentUrl || "Current site or social link"}</p>
            <p style={{ marginTop: 12 }}>{scope.name}</p>
            {power.pageCount ? <p>{power.pageCount} pages</p> : null}
            <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
              {[preset.bg, preset.accent, preset.ink].map((color) => (
                <span key={color} style={{ width: 28, height: 28, borderRadius: 99, background: color, border: "1px solid rgba(255,255,255,0.2)" }} />
              ))}
            </div>
          </div>
        ) : (
          <div className="ledger-board">
            <div className="ledger-row">
              <span>Window</span>
              <strong>48 hours</strong>
            </div>
            <div className="ledger-row">
              <span>Scope</span>
              <strong>{scope.name}</strong>
            </div>
            <div className="ledger-row">
              <span>Aesthetic</span>
              <strong>{preset.name}</strong>
            </div>
            <div className="ledger-row">
              <span>Estimate</span>
              <strong>{formatUsd(scope.cents)}</strong>
            </div>
            <div
              className="style-card"
              style={{
                background: preset.bg,
                color: preset.ink,
                marginTop: 8,
                borderRadius: power.cornerRadius,
                fontSize: `${power.typeScale}%`,
                textAlign: power.heroAlign,
              }}
            >
              <p>Typography, palette, and layout mood</p>
              <h4 style={{ fontFamily: "var(--font-syne), sans-serif" }}>{scope.name}</h4>
              <p>{config.currentUrl || "Current site or social link"}</p>
              {power.pageCount ? <p>{power.pageCount} pages</p> : null}
            </div>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}

function ShowStudio({
  template,
  config,
  power,
  onChange,
}: {
  template: string;
  config: ShowConfig;
  power: PowerState;
  onChange: (config: ShowConfig) => void;
}) {
  const preset = artPresetById(config.artPreset);
  const title = config.showTitle || "Show title";
  const host = config.hostName || "Host name";
  const tagline = config.tagline || "Show tagline";

  function toggle(id: keyof ShowConfig["deliverables"]) {
    if (id === "fullIdentity") {
      const next = !config.deliverables.fullIdentity;
      onChange({
        ...config,
        deliverables: {
          coverArt: next,
          introAudio: next,
          thumbnailSystem: next,
          channelBanner: next,
          fullIdentity: next,
        },
      });
      return;
    }
    onChange({
      ...config,
      deliverables: { ...config.deliverables, [id]: !config.deliverables[id], fullIdentity: false },
    });
  }

  return (
    <div className="stage">
      <div className="panel">
        <h3>Show details</h3>
        <div className="field">
          <label htmlFor="show-title">Show title</label>
          <input
            id="show-title"
            value={config.showTitle}
            onChange={(event) => onChange({ ...config, showTitle: event.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="host">Host name</label>
          <input
            id="host"
            value={config.hostName}
            onChange={(event) => onChange({ ...config, hostName: event.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="tagline">Tagline</label>
          <input
            id="tagline"
            value={config.tagline}
            onChange={(event) => onChange({ ...config, tagline: event.target.value })}
          />
        </div>
        <p className="choice-label">Show-art and thumbnail design</p>
        <div className="preset-grid">
          {ART_PRESETS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`preset ${config.artPreset === item.id ? "active" : ""}`}
              onClick={() => onChange({ ...config, artPreset: item.id })}
            >
              <span className="swatch" style={{ background: item.bg, boxShadow: `inset 0 -3px 0 ${item.accent}` }} />
              {item.name}
            </button>
          ))}
        </div>
        <p className="choice-label" style={{ marginTop: 12 }}>
          Package deliverables
        </p>
        <div className="addon-list">
          {SHOW_DELIVERABLES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`addon ${config.deliverables[item.id] ? "active" : ""}`}
              onClick={() => toggle(item.id)}
            >
              <span>{item.name}</span>
              <small>{formatUsd(item.cents)}</small>
            </button>
          ))}
        </div>
      </div>

      <div className={`preview-panel ${template === "salon-cover" ? "preview-show-salon" : "preview-show-frame"}`}>
        <h3>Live show mockups</h3>
        <div className="show-grid">
          <div
            className="cover-art"
            style={{
              background: preset.bg,
              color: preset.ink,
              filter: power.coverFinish === "gloss" ? "contrast(1.08) saturate(1.1)" : "none",
            }}
          >
            <div className="cover-copy">
              <h4>{title}</h4>
              <p>{host}</p>
            </div>
          </div>
          <div
            className={`thumb-frame ${power.safeGuides ? "safe-guides" : ""} ${power.captionSafe ? "caption-safe" : ""}`}
            style={{
              background: preset.bg,
              color: preset.ink,
              borderColor: power.thumbBorder ? preset.accent : undefined,
              borderWidth: power.thumbBorder ? 3 : 1,
            }}
          >
            <strong>{title}</strong>
            <span>{tagline}</span>
            {power.episodeNumber ? <span>Episode {power.episodeNumber}</span> : null}
          </div>
          <div
            className="lower-third"
            style={{
              background: "#0b0b0c",
              color: preset.ink,
              borderColor: preset.accent,
              justifyContent: power.lowerThirdPos === "center" ? "center" : "flex-start",
              textAlign: power.lowerThirdPos === "center" ? "center" : "left",
            }}
          >
            <span style={{ width: 8, alignSelf: "stretch", background: preset.accent }} />
            <div>
              <strong>{host}</strong>
              {power.hostRole ? <div>{power.hostRole}</div> : null}
              <div>{title}</div>
            </div>
          </div>
          <p>Intro sting: {power.stingLength}</p>
          {power.showNotes ? <p>Show notes: {title} with {host}. {tagline}</p> : null}
          {template === "broadcast-frame" ? (
            <div className="banner-strip" style={{ background: preset.bg, color: preset.ink }}>
              {title} · {host}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function MerchStudio({
  template,
  config,
  power,
  onChange,
}: {
  template: string;
  config: MerchConfig;
  power: PowerState;
  onChange: (config: MerchConfig) => void;
}) {
  return (
    <div className="stage">
      <div className="panel">
        <h3>Merch details</h3>
        <div className="field">
          <label htmlFor="merch-text">Custom text or monogram</label>
          <input
            id="merch-text"
            value={config.text}
            onChange={(event) => onChange({ ...config, text: event.target.value })}
          />
        </div>
        <div className="field">
          <label className="file-btn">
            Upload logo
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                onChange({ ...config, logoImage: await compressImage(file) });
              }}
            />
          </label>
        </div>
        <p className="choice-label">Garment</p>
        <div className="preset-grid">
          {GARMENTS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`preset ${config.garment === item.id ? "active" : ""}`}
              onClick={() => onChange({ ...config, garment: item.id })}
            >
              {item.name}
              <small style={{ display: "block", color: "var(--muted)" }}>{formatUsd(item.cents)}</small>
            </button>
          ))}
        </div>
        <p className="choice-label" style={{ marginTop: 12 }}>
          Colorway
        </p>
        <div className="color-row">
          {COLORWAYS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`color-dot ${config.colorway === item.id ? "active" : ""}`}
              style={{ background: item.fill }}
              aria-label={item.name}
              onClick={() => onChange({ ...config, colorway: item.id })}
            />
          ))}
        </div>
        <p className="choice-label">Print placement</p>
        <div className="preset-grid">
          {PLACEMENTS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`preset ${config.placement === item.id ? "active" : ""}`}
              onClick={() => onChange({ ...config, placement: item.id })}
            >
              {item.name}
            </button>
          ))}
        </div>
        <p className="choice-label" style={{ marginTop: 12 }}>
          Typography and graphic layout
        </p>
        <div className="preset-grid">
          {MERCH_LAYOUTS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`preset ${config.layout === item.id ? "active" : ""}`}
              onClick={() => onChange({ ...config, layout: item.id })}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>

      <div className={`preview-panel ${template === "maison-lookbook" ? "preview-merch-maison" : "preview-merch-drop"}`}>
        <h3>Live apparel mockup</h3>
        {template === "maison-lookbook" ? (
          <div className={`merch-stage ${power.mockupBg}`}>
            <p className="maison-kicker">Lookbook</p>
            <MerchMockup config={config} power={power} luxury />
            <p className="maison-caption">
              {power.quantity} × {power.sizeRun} · {power.printFinish} finish
              {power.hemTag ? " · hem tag" : ""}
            </p>
          </div>
        ) : (
          <div className={`merch-drop ${power.mockupBg}`}>
            <p className="drop-word">{(config.text || "KS").toUpperCase()}</p>
            <MerchMockup config={config} power={power} luxury={false} />
            <p>
              {power.quantity} × {power.sizeRun} · {power.printFinish} finish
              {power.hemTag ? " · hem tag" : ""}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function MerchMockup({ config, power, luxury }: { config: MerchConfig; power: PowerState; luxury: boolean }) {
  const color = COLORWAYS.find((item) => item.id === config.colorway) ?? COLORWAYS[0];
  const rawMark = config.text || "KS";
  const mark = power.monogramCase === "upper" ? rawMark.toUpperCase() : rawMark;
  const ink = power.inkColor || color.ink;
  const placement = placementBox(config.garment, config.placement);
  const font = layoutFont(config.layout);

  return (
    <svg viewBox="0 0 320 380" role="img" aria-label="Apparel mockup">
      <rect width="320" height="380" fill="transparent" />
      {garmentShape(config.garment, color.fill, luxury)}
      {config.logoImage ? (
        <image href={config.logoImage} x={placement.x} y={placement.y} width={placement.w} height={placement.h} />
      ) : (
        <text
          x={placement.x + placement.w / 2}
          y={placement.y + placement.h / 2}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={ink}
          opacity={power.printFinish === "matte" ? 0.92 : 1}
          stroke={power.printFinish === "foil" ? "#e8d7b0" : "none"}
          strokeWidth={power.printFinish === "foil" ? 0.6 : 0}
          fontFamily={font}
          fontSize={config.layout === "small-chest" ? 12 : config.layout === "wide-wordmark" ? 16 : 18}
          letterSpacing={config.layout === "wide-wordmark" ? 3 : 1}
          transform={
            config.layout === "vertical-spine"
              ? `rotate(-90 ${placement.x + placement.w / 2} ${placement.y + placement.h / 2})`
              : undefined
          }
        >
          {config.layout === "split-line" ? mark.split(" ").slice(0, 2).join(" · ") : mark}
        </text>
      )}
    </svg>
  );
}

function garmentShape(garment: string, fill: string, luxury: boolean) {
  const stroke = luxury ? "#e8d7b0" : "#8d8d8d";
  if (garment === "tee") {
    return (
      <g>
        <path
          d="M78 92 L118 70 H202 L242 92 L268 128 L236 146 L236 330 H84 V146 L52 128 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
        />
        <path d="M132 70 C132 92 188 92 188 70" fill="none" stroke={stroke} strokeWidth="2" />
      </g>
    );
  }
  if (garment === "cap") {
    return (
      <g>
        <path d="M70 190 C70 110 250 110 250 190 Z" fill={fill} stroke={stroke} strokeWidth="2" />
        <path d="M58 190 H262 C250 214 70 214 58 190 Z" fill={fill} stroke={stroke} strokeWidth="2" />
      </g>
    );
  }
  if (garment === "tote") {
    return (
      <g>
        <path d="M118 92 C118 58 202 58 202 92" fill="none" stroke={stroke} strokeWidth="6" />
        <rect x="78" y="92" width="164" height="220" rx="8" fill={fill} stroke={stroke} strokeWidth="2" />
      </g>
    );
  }
  if (garment === "crewneck") {
    return (
      <path
        d="M74 86 L116 62 H204 L246 86 L274 128 L240 146 V332 H80 V146 L46 128 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="2"
      />
    );
  }
  return (
    <g>
      <path
        d="M118 78 C118 36 202 36 202 78 L214 96 H250 L286 146 L246 166 V340 H74 V166 L34 146 L70 96 H106 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="2"
      />
      <path d="M124 92 C132 128 188 128 196 92" fill="none" stroke={stroke} strokeWidth="2" />
      <path d="M146 250 H174 V292 H146 Z" fill="none" stroke={stroke} strokeWidth="2" />
    </g>
  );
}

function placementBox(garment: string, placement: string) {
  if (garment === "cap") return { x: 118, y: 138, w: 84, h: 36 };
  if (placement === "full-back") return { x: 108, y: 150, w: 104, h: 120 };
  if (placement === "sleeve") return { x: 46, y: 150, w: 40, h: 70 };
  if (placement === "embroidered-crest") return { x: 132, y: 128, w: 56, h: 56 };
  return { x: 118, y: 138, w: 84, h: 48 };
}

function layoutFont(layout: string) {
  if (layout === "house-script") return "Georgia, serif";
  if (layout === "wide-wordmark" || layout === "arc-stamp") return "Arial, sans-serif";
  if (layout === "editorial-stack") return "Times New Roman, serif";
  return "Helvetica, sans-serif";
}

function OrderDrawer({
  studio,
  template,
  config,
  power,
  estimate,
  onClose,
}: {
  studio: StudioId;
  template: string;
  config: StudioConfig;
  power: PowerState;
  estimate: number;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [contactPlatform, setContactPlatform] = useState<(typeof CONTACT_PLATFORMS)[number]>("Instagram");
  const [contactHandle, setContactHandle] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<(typeof PAYMENT_METHODS)[number]>("Venmo");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ referenceCode: string; brief: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (result) drawerRef.current?.scrollTo({ top: 0 });
  }, [result]);

  const previewBrief = useMemo(
    () =>
      buildBrief({
        studio,
        template,
        config,
        power,
        name: name || "—",
        contactPlatform,
        contactHandle: contactHandle || "—",
        paymentMethod,
        notes,
      }),
    [studio, template, config, power, name, contactPlatform, contactHandle, paymentMethod, notes],
  );

  async function submit() {
    setBusy(true);
    setError("");
    if (name.trim().length < 2 || contactHandle.trim().length < 2) {
      setError("Enter your name and handle or email.");
      setBusy(false);
      return;
    }
    try {
      const data = saveLocalOrder({
        studio,
        template,
        config,
        name,
        contactPlatform,
        contactHandle,
        paymentMethod,
        notes,
        upgrades: power,
      });
      if (!data.ok) {
        setError(data.error || "The request could not be saved.");
        return;
      }
      setResult({ referenceCode: data.referenceCode, brief: data.brief });
    } catch {
      setError("The request could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  async function copyBrief() {
    if (!result) return;
    await navigator.clipboard.writeText(result.brief);
    setCopied(true);
  }

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer" ref={drawerRef} onClick={(event) => event.stopPropagation()}>
        {result ? (
          <>
            <p className="eyebrow">Request saved</p>
            <h2>Project received</h2>
            <p className="confirm-code">{result.referenceCode}</p>
            <p>Keep this reference. Pay $3.99 below, then copy the brief if you want to send it in a DM.</p>
            <PaymentCheckout referenceCode={result.referenceCode} />
            <pre className="summary">{result.brief}</pre>
            <div className="drawer-actions">
              <button className="gold-btn" type="button" onClick={copyBrief}>
                {copied ? "Brief copied" : "Copy Project Brief"}
              </button>
              <button
                className="ghost-btn"
                type="button"
                onClick={() => navigator.clipboard.writeText(result.referenceCode)}
              >
                Copy reference
              </button>
              <button className="ghost-btn" type="button" onClick={onClose}>
                Close
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="eyebrow">Project request</p>
            <h2>Send the brief</h2>
            <p>The active studio, template, and estimate travel with this request.</p>
            <div className="summary">{previewBrief}</div>
            <div className="field">
              <label htmlFor="client-name">Name</label>
              <input id="client-name" value={name} onChange={(event) => setName(event.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="platform">Contact platform</label>
              <select
                id="platform"
                value={contactPlatform}
                onChange={(event) => setContactPlatform(event.target.value as (typeof CONTACT_PLATFORMS)[number])}
              >
                {CONTACT_PLATFORMS.map((platform) => (
                  <option key={platform} value={platform}>
                    {platform}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="handle">Handle or email</label>
              <input id="handle" value={contactHandle} onChange={(event) => setContactHandle(event.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="payment">Preferred payment</label>
              <select
                id="payment"
                value={paymentMethod}
                onChange={(event) => setPaymentMethod(event.target.value as (typeof PAYMENT_METHODS)[number])}
              >
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="notes">Project notes</label>
              <textarea id="notes" value={notes} onChange={(event) => setNotes(event.target.value)} />
            </div>
            <p>Estimate {formatUsd(estimate)}</p>
            {error ? <p className="form-error">{error}</p> : null}
            <div className="drawer-actions">
              <button className="gold-btn" type="button" disabled={busy} onClick={submit}>
                {busy ? "Saving" : "Submit request"}
              </button>
              <button className="ghost-btn" type="button" onClick={onClose}>
                Cancel
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

async function compressImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 720 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not read image");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82);
}
