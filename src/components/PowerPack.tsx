"use client";

import { findLocalOrder, listLocalOrders } from "@/lib/localOrders";
import { useMemo, useState } from "react";
import { STUDIOS, formatUsd, type StudioId } from "@/lib/catalog";
import { downloadSpecPng, downloadText, shareText } from "@/lib/exportTools";
import {
  UPGRADE_CATEGORIES,
  UPGRADE_ITEMS,
  quoteFromPower,
  type PowerState,
  type UpgradeCategory,
} from "@/lib/power";
import type { StoredOrder, StudioConfig } from "@/lib/types";

type Props = {
  open: boolean;
  studio: StudioId;
  config: StudioConfig;
  power: PowerState;
  brief: string;
  status: string;
  onClose: () => void;
  onPower: (power: PowerState) => void;
  onSaveDraft: () => void;
  onRestoreDraft: () => void;
  onClearDraft: () => void;
  onUndo: () => void;
  onShowShortcuts: () => void;
};

export function PowerPack(props: Props) {
  const [tab, setTab] = useState<UpgradeCategory>("tools");
  const [lookup, setLookup] = useState("");
  const [lookupResult, setLookupResult] = useState("");
  const [orders, setOrders] = useState<StoredOrder[]>([]);
  const [filter, setFilter] = useState<"all" | StudioId>("all");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const quote = quoteFromPower(props.studio, props.config, props.power);

  const visibleOrders = useMemo(() => {
    const filtered = orders.filter((order) => filter === "all" || order.studio === filter);
    return filtered.sort((a, b) => {
      const delta = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      return sort === "newest" ? -delta : delta;
    });
  }, [orders, filter, sort]);

  if (!props.open) return null;

  function patch(partial: Partial<PowerState>) {
    props.onPower({ ...props.power, ...partial });
  }

  async function loadOrders() {
    setOrders(listLocalOrders());
  }

  async function lookupOrder() {
    const code = lookup.trim().toUpperCase();
    if (!/^KS-[A-Z0-9]{4,8}$/.test(code)) {
      setLookupResult("Enter a reference like KS-AB12.");
      return;
    }
    const order = findLocalOrder(code);
    setLookupResult(order ? order.brief : "No request matches that reference.");
  }

  return (
    <div className="drawer-backdrop" onClick={props.onClose}>
      <aside className="drawer power-drawer" onClick={(event) => event.stopPropagation()}>
        <div className="power-head">
          <div className="power-head-row">
            <p className="eyebrow">Add-ons & upgrades</p>
            <button className="ghost-btn" type="button" onClick={props.onClose}>
              Close
            </button>
          </div>
          <h2>Studio Power Pack</h2>
          <p>Every control here changes the live preview, the quote, a saved draft, or an order lookup.</p>
        </div>
        <div className="power-tabs" role="tablist" aria-label="Upgrade categories">
          {UPGRADE_CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={tab === category.id}
              className={tab === category.id ? "active" : ""}
              onClick={() => setTab(category.id)}
            >
              {category.name}
            </button>
          ))}
        </div>
        <p className="power-count">
          {UPGRADE_ITEMS.filter((item) => item.category === tab).length} controls in this category
        </p>

        {tab === "tools" ? (
          <div className="power-stack">
            <Action id="save-draft" label="Save local draft" onClick={props.onSaveDraft} />
            <Action id="restore-draft" label="Restore local draft" onClick={props.onRestoreDraft} />
            <Action id="clear-draft" label="Clear local draft" onClick={props.onClearDraft} />
            <Action
              id="copy-brief"
              label="Copy project brief"
              onClick={() => navigator.clipboard.writeText(props.brief)}
            />
            <Action id="download-brief" label="Download brief text" onClick={() => downloadText("kalisnow-brief.txt", props.brief)} />
            <Action
              id="download-spec"
              label="Download spec sheet PNG"
              onClick={() => downloadSpecPng("Project spec sheet", props.brief.split("\n"))}
            />
            <Action
              id="share-brief"
              label="Share brief"
              onClick={() => shareText("KaliSnow Studio brief", props.brief)}
            />
            <Action id="print-spec" label="Print spec sheet" onClick={() => window.print()} />
            <Action id="shortcut-guide" label="Keyboard shortcut guide" onClick={props.onShowShortcuts} />
            <Toggle id="reduced-motion" label="Reduced motion" checked={props.power.reducedMotion} onChange={(reducedMotion) => patch({ reducedMotion })} />
            <Toggle id="high-contrast" label="High contrast" checked={props.power.highContrast} onChange={(highContrast) => patch({ highContrast })} />
            <Toggle id="large-type" label="Larger type" checked={props.power.largeType} onChange={(largeType) => patch({ largeType })} />
            <Toggle id="compact-layout" label="Compact layout" checked={props.power.compact} onChange={(compact) => patch({ compact })} />
            <Action id="undo-edit" label="Undo last studio edit" onClick={props.onUndo} />
          </div>
        ) : null}

        {tab === "quote" ? (
          <div className="power-stack">
            <Choice id="timing-standard" label="Standard timing" active={props.power.rush === "standard"} onClick={() => patch({ rush: "standard" })} />
            <Choice id="timing-48" label="48-hour rush · +15%" active={props.power.rush === "48"} onClick={() => patch({ rush: "48" })} />
            <Choice id="timing-24" label="24-hour rush · +30%" active={props.power.rush === "24"} onClick={() => patch({ rush: "24" })} />
            <Toggle id="deposit-50" label="50% deposit calculator" checked={props.power.showDeposit} onChange={(showDeposit) => patch({ showDeposit })} />
            <Toggle id="split-pay" label="Two-payment split" checked={props.power.showSplit} onChange={(showSplit) => patch({ showSplit })} />
            <Toggle id="line-items" label="Line-item quote" checked={props.power.showLineItems} onChange={(showLineItems) => patch({ showLineItems })} />
            <Toggle id="compare-addons" label="Compare base and add-ons" checked={props.power.compareAddons} onChange={(compareAddons) => patch({ compareAddons })} />
            <Toggle id="hold-note" label="Estimate hold note" checked={props.power.holdNote} onChange={(holdNote) => patch({ holdNote })} />
            <Toggle id="rush-line" label="Show rush fee in the quote" checked={props.power.showRushLine} onChange={(showRushLine) => patch({ showRushLine })} />
            <Action
              id="copy-quote"
              label="Copy quote summary"
              onClick={() =>
                navigator.clipboard.writeText(
                  quote.lines.map((line) => `${line.label}: ${formatUsd(line.cents)}`).join("\n") +
                    `\nTotal: ${formatUsd(quote.total)}`,
                )
              }
            />
            <div className="quote-box">
              {props.power.showLineItems
                ? quote.lines
                    .filter((line) => props.power.showRushLine || !line.label.includes("rush"))
                    .map((line) => (
                      <div key={line.label} className="ledger-row">
                        <span>{line.label}</span>
                        <strong>{formatUsd(line.cents)}</strong>
                      </div>
                    ))
                : null}
              <div className="ledger-row">
                <span>Total</span>
                <strong>{formatUsd(quote.total)}</strong>
              </div>
              {props.power.showDeposit ? <p>Deposit due to start: {formatUsd(quote.deposit)}</p> : null}
              {props.power.showSplit ? (
                <p>
                  Two payments: {formatUsd(quote.deposit)} now, {formatUsd(quote.total - quote.deposit)} on delivery.
                </p>
              ) : null}
              {props.power.compareAddons ? (
                <p>
                  Base package {formatUsd(quote.base)}. Add-ons and timing change the total by{" "}
                  {formatUsd(quote.total - quote.base)}.
                </p>
              ) : null}
              {props.power.holdNote ? <p>This estimate is confirmed after the brief is reviewed.</p> : null}
            </div>
          </div>
        ) : null}

        {tab === "music" ? (
          <div className="power-stack">
            <Range id="foil-sheen" label="Cover foil sheen" value={props.power.foil} min={0} max={100} onChange={(foil) => patch({ foil })} />
            <Toggle id="grain-overlay" label="Cover grain overlay" checked={props.power.grain} onChange={(grain) => patch({ grain })} />
            <Select
              id="title-case"
              label="Release title case"
              value={props.power.titleCase}
              options={[
                ["as-typed", "As typed"],
                ["upper", "Uppercase"],
                ["title", "Title case"],
              ]}
              onChange={(titleCase) => patch({ titleCase: titleCase as PowerState["titleCase"] })}
            />
            <Field id="release-date" label="Release date on the drop page" value={props.power.releaseDate} onChange={(releaseDate) => patch({ releaseDate })} />
            <Toggle id="explicit-mark" label="Explicit mark" checked={props.power.explicit} onChange={(explicit) => patch({ explicit })} />
            <Field id="cta-label" label="Listen button label" value={props.power.ctaLabel} onChange={(ctaLabel) => patch({ ctaLabel })} />
            <Toggle id="hide-empty-links" label="Hide empty streaming rows" checked={props.power.hideEmptyLinks} onChange={(hideEmptyLinks) => patch({ hideEmptyLinks })} />
            <Field id="smartlink-accent" label="Smartlink accent color" type="color" value={props.power.smartlinkAccent} onChange={(smartlinkAccent) => patch({ smartlinkAccent })} />
            <Range id="preview-scale" label="Smartlink preview scale" value={props.power.previewScale} min={80} max={120} onChange={(previewScale) => patch({ previewScale })} />
            <Field id="catalog-number" label="Catalog number" value={props.power.catalogNumber} onChange={(catalogNumber) => patch({ catalogNumber })} />
            <Field id="liner-note" label="Liner note" value={props.power.linerNote} onChange={(linerNote) => patch({ linerNote })} />
            <Field id="credit-line" label="Credit line" value={props.power.creditLine} onChange={(creditLine) => patch({ creditLine })} />
          </div>
        ) : null}

        {tab === "web" ? (
          <div className="power-stack">
            <Range id="type-scale" label="Preview type scale" value={props.power.typeScale} min={85} max={125} onChange={(typeScale) => patch({ typeScale })} />
            <Range id="corner-radius" label="Preview corner radius" value={props.power.cornerRadius} min={0} max={28} onChange={(cornerRadius) => patch({ cornerRadius })} />
            <Select
              id="nav-style"
              label="Preview navigation style"
              value={props.power.navStyle}
              options={[
                ["minimal", "Minimal"],
                ["editorial", "Editorial"],
              ]}
              onChange={(navStyle) => patch({ navStyle: navStyle as PowerState["navStyle"] })}
            />
            <Select
              id="hero-align"
              label="Preview hero alignment"
              value={props.power.heroAlign}
              options={[
                ["left", "Left"],
                ["center", "Center"],
              ]}
              onChange={(heroAlign) => patch({ heroAlign: heroAlign as PowerState["heroAlign"] })}
            />
            <Toggle id="copy-rewrite" label="Copy rewrite add-on · $180" checked={props.power.copyRewrite} onChange={(copyRewrite) => patch({ copyRewrite })} />
            <Toggle id="seo-pass" label="SEO pass add-on · $120" checked={props.power.seoPass} onChange={(seoPass) => patch({ seoPass })} />
            <Choice id="web-frame-mobile" label="Mobile site frame" active={props.power.webFrame === "mobile"} onClick={() => patch({ webFrame: "mobile" })} />
            <Choice id="web-frame-desktop" label="Desktop site frame" active={props.power.webFrame === "desktop"} onClick={() => patch({ webFrame: "desktop" })} />
            <Toggle id="brand-guide" label="Brand guide add-on · $220" checked={props.power.brandGuide} onChange={(brandGuide) => patch({ brandGuide })} />
            <Field id="page-count" label="Page count note" value={props.power.pageCount} onChange={(pageCount) => patch({ pageCount })} />
          </div>
        ) : null}

        {tab === "show" ? (
          <div className="power-stack">
            <Field id="episode-number" label="Episode number" value={props.power.episodeNumber} onChange={(episodeNumber) => patch({ episodeNumber })} />
            <Toggle id="safe-guides" label="Thumbnail safe-area guides" checked={props.power.safeGuides} onChange={(safeGuides) => patch({ safeGuides })} />
            <Select
              id="lower-third-pos"
              label="Lower-third position"
              value={props.power.lowerThirdPos}
              options={[
                ["left", "Left"],
                ["center", "Center"],
              ]}
              onChange={(lowerThirdPos) => patch({ lowerThirdPos: lowerThirdPos as PowerState["lowerThirdPos"] })}
            />
            <Select
              id="cover-finish"
              label="Cover finish"
              value={props.power.coverFinish}
              options={[
                ["matte", "Matte"],
                ["gloss", "Gloss"],
              ]}
              onChange={(coverFinish) => patch({ coverFinish: coverFinish as PowerState["coverFinish"] })}
            />
            <Field id="sting-length" label="Intro sting length" value={props.power.stingLength} onChange={(stingLength) => patch({ stingLength })} />
            <Toggle id="caption-safe" label="Caption-safe thumbnail crop" checked={props.power.captionSafe} onChange={(captionSafe) => patch({ captionSafe })} />
            <Toggle id="chapter-cards" label="Chapter cards add-on · $90" checked={props.power.chapterCards} onChange={(chapterCards) => patch({ chapterCards })} />
            <Toggle id="show-notes" label="Show notes template" checked={props.power.showNotes} onChange={(showNotes) => patch({ showNotes })} />
            <Toggle id="thumb-border" label="Thumbnail border" checked={props.power.thumbBorder} onChange={(thumbBorder) => patch({ thumbBorder })} />
            <Field id="host-role" label="Host role line" value={props.power.hostRole} onChange={(hostRole) => patch({ hostRole })} />
          </div>
        ) : null}

        {tab === "merch" ? (
          <div className="power-stack">
            <Select
              id="print-finish"
              label="Print finish"
              value={props.power.printFinish}
              options={[
                ["matte", "Matte"],
                ["puff", "Puff · +$6"],
                ["foil", "Foil · +$8"],
              ]}
              onChange={(printFinish) => patch({ printFinish: printFinish as PowerState["printFinish"] })}
            />
            <Field id="ink-color" label="Ink color" type="color" value={props.power.inkColor || "#f3ead7"} onChange={(inkColor) => patch({ inkColor })} />
            <Field id="size-run" label="Size run" value={props.power.sizeRun} onChange={(sizeRun) => patch({ sizeRun })} />
            <Range id="quantity" label="Quantity" value={props.power.quantity} min={1} max={48} onChange={(quantity) => patch({ quantity })} />
            <Toggle id="neck-label" label="Neck label · +$4" checked={props.power.neckLabel} onChange={(neckLabel) => patch({ neckLabel })} />
            <Select
              id="mockup-bg"
              label="Mockup background"
              value={props.power.mockupBg}
              options={[
                ["studio", "Studio"],
                ["street", "Street"],
              ]}
              onChange={(mockupBg) => patch({ mockupBg: mockupBg as PowerState["mockupBg"] })}
            />
            <Select
              id="monogram-case"
              label="Monogram case"
              value={props.power.monogramCase}
              options={[
                ["as-typed", "As typed"],
                ["upper", "Uppercase"],
              ]}
              onChange={(monogramCase) => patch({ monogramCase: monogramCase as PowerState["monogramCase"] })}
            />
            <Toggle id="hem-tag" label="Hem tag" checked={props.power.hemTag} onChange={(hemTag) => patch({ hemTag })} />
            <Toggle id="unit-times-qty" label="Unit price times quantity" checked={props.power.unitTimesQty} onChange={(unitTimesQty) => patch({ unitTimesQty })} />
          </div>
        ) : null}

        {tab === "orders" ? (
          <div className="power-stack">
            <div className="field" data-upgrade="lookup-order">
              <label htmlFor="lookup-ref">Look up a reference</label>
              <input id="lookup-ref" value={lookup} onChange={(event) => setLookup(event.target.value)} />
              <button className="ghost-btn" type="button" onClick={lookupOrder}>
                Look up
              </button>
              {lookupResult ? <pre className="summary">{lookupResult}</pre> : null}
            </div>
            <Action
              id="copy-reference"
              label="Copy a reference code"
              onClick={() => navigator.clipboard.writeText(lookup.trim().toUpperCase())}
            />
            <div className="field" data-upgrade="filter-orders">
              <label htmlFor="order-filter">Filter orders by studio</label>
              <select id="order-filter" value={filter} onChange={(event) => setFilter(event.target.value as "all" | StudioId)}>
                <option value="all">All studios</option>
                {STUDIOS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
              <button className="ghost-btn" type="button" onClick={loadOrders}>
                Load orders
              </button>
            </div>
            <div className="field" data-upgrade="sort-orders">
              <label htmlFor="order-sort">Sort orders by date</label>
              <select id="order-sort" value={sort} onChange={(event) => setSort(event.target.value as "newest" | "oldest")}>
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </div>
            <ol className="orders-list">
              {visibleOrders.map((order) => (
                <li key={order.id} className="order-card">
                  <strong>{order.reference_code}</strong>
                  <p>{order.client_name}</p>
                </li>
              ))}
            </ol>
          </div>
        ) : null}

        {props.status ? <p className="form-error">{props.status}</p> : null}
        <div className="drawer-actions">
          <button className="ghost-btn" type="button" onClick={props.onClose}>
            Close
          </button>
        </div>
      </aside>
    </div>
  );
}

function Action({ id, label, onClick }: { id: string; label: string; onClick: () => void }) {
  return (
    <button className="power-row" type="button" data-upgrade={id} onClick={onClick}>
      {label}
    </button>
  );
}

function Toggle({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="power-row" data-upgrade={id}>
      <span>{label}</span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
    </label>
  );
}

function Choice({ id, label, active, onClick }: { id: string; label: string; active: boolean; onClick: () => void }) {
  return (
    <button className={`power-row ${active ? "active" : ""}`} type="button" data-upgrade={id} onClick={onClick}>
      {label}
    </button>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <div className="field" data-upgrade={id}>
      <label htmlFor={id}>{label}</label>
      <input id={id} type={type} value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}

function Range({
  id,
  label,
  value,
  min,
  max,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="field" data-upgrade={id}>
      <label htmlFor={id}>
        {label}: {value}
      </label>
      <input id={id} type="range" min={min} max={max} value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </div>
  );
}

function Select({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: [string, string][];
  onChange: (value: string) => void;
}) {
  return (
    <div className="field" data-upgrade={id}>
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map(([option, name]) => (
          <option key={option} value={option}>
            {name}
          </option>
        ))}
      </select>
    </div>
  );
}
