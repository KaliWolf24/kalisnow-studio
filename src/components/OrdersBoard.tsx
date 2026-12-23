"use client";

import { useMemo, useState } from "react";
import { STUDIOS, formatUsd, templateName, type StudioId } from "@/lib/catalog";
import { downloadText } from "@/lib/exportTools";
import type { StoredOrder } from "@/lib/types";

export function OrdersBoard({ orders }: { orders: StoredOrder[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | StudioId>("all");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [copied, setCopied] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toUpperCase();
    return orders
      .filter((order) => filter === "all" || order.studio === filter)
      .filter((order) => !needle || order.reference_code.includes(needle) || order.client_name.toUpperCase().includes(needle))
      .sort((a, b) => {
        const delta = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        return sort === "newest" ? -delta : delta;
      });
  }, [orders, query, filter, sort]);

  function exportCsv() {
    const rows = [
      "reference,studio,template,name,contact,payment,estimate,created",
      ...visible.map((order) =>
        [
          order.reference_code,
          order.studio,
          order.template,
          csv(order.client_name),
          csv(`${order.contact_platform} ${order.contact_handle}`),
          order.payment_method,
          String(order.estimate_cents / 100),
          order.created_at,
        ].join(","),
      ),
    ];
    downloadText("kalisnow-orders.csv", rows.join("\n"));
  }

  if (orders.length === 0) {
    return (
      <section className="orders-empty">
        <h2>No project requests yet</h2>
        <p>When a client sends a studio brief, it appears here with its reference code.</p>
      </section>
    );
  }

  return (
    <section>
      <div className="orders-tools">
        <div className="field">
          <label htmlFor="order-search">Look up a reference</label>
          <input id="order-search" value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="orders-filter">Filter orders by studio</label>
          <select id="orders-filter" value={filter} onChange={(event) => setFilter(event.target.value as "all" | StudioId)}>
            <option value="all">All studios</option>
            {STUDIOS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="orders-sort">Sort orders by date</label>
          <select id="orders-sort" value={sort} onChange={(event) => setSort(event.target.value as "newest" | "oldest")}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
        <button className="ghost-btn" type="button" onClick={exportCsv}>
          Download orders CSV
        </button>
      </div>

      {visible.length === 0 ? (
        <section className="orders-empty">
          <h2>No matching requests</h2>
          <p>Try another reference, name, or studio filter.</p>
        </section>
      ) : (
        <ol className="orders-list">
          {visible.map((order) => {
            const studio = STUDIOS.find((item) => item.id === order.studio);
            return (
              <li key={order.id} className="order-card">
                <div className="order-card-top">
                  <strong>{order.reference_code}</strong>
                  <span>{formatUsd(order.estimate_cents)}</span>
                </div>
                <p className="order-meta">
                  {studio?.fullName ?? order.studio} · {templateName(order.studio as StudioId, order.template)}
                </p>
                <p>
                  {order.client_name} · {order.contact_platform} {order.contact_handle}
                </p>
                <p>Payment: {order.payment_method}</p>
                {order.notes ? <p className="order-notes">{order.notes}</p> : null}
                <pre>{order.brief}</pre>
                <div className="drawer-actions">
                  <button
                    className="ghost-btn"
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(order.reference_code);
                      setCopied(order.reference_code);
                    }}
                  >
                    {copied === order.reference_code ? "Reference copied" : "Copy reference"}
                  </button>
                  <button
                    className="ghost-btn"
                    type="button"
                    onClick={() => navigator.clipboard.writeText(order.brief)}
                  >
                    Copy brief
                  </button>
                </div>
                <time dateTime={new Date(order.created_at).toISOString()}>
                  {new Date(order.created_at).toLocaleString("en-US", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </time>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

function csv(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}
