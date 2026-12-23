import { buildBrief } from "./brief";
import { quoteFromPower } from "./power";
import type { StoredOrder } from "./types";
import { parseOrderInput } from "./validate";

// GitHub Pages serves static files only, so project requests are kept in this browser's localStorage.
const STORE_KEY = "kalisnow-studio-orders";

function readAll(): StoredOrder[] {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    const list = raw ? (JSON.parse(raw) as StoredOrder[]) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function writeAll(orders: StoredOrder[]) {
  window.localStorage.setItem(STORE_KEY, JSON.stringify(orders));
}

export function listLocalOrders(): StoredOrder[] {
  return readAll()
    .slice()
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 200);
}

export function findLocalOrder(ref: string): StoredOrder | undefined {
  const code = ref.trim().toUpperCase();
  return readAll().find((order) => order.reference_code === code);
}

function newId(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function newReference(existing: StoredOrder[]): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const bytes = new Uint8Array(4);
    crypto.getRandomValues(bytes);
    let code = "KS-";
    for (const byte of bytes) code += alphabet[byte % alphabet.length];
    if (!existing.some((order) => order.reference_code === code)) return code;
  }
  return "KS-" + newId().slice(0, 6).toUpperCase();
}

export type SaveResult =
  | { ok: true; referenceCode: string; brief: string }
  | { ok: false; error: string };

export function saveLocalOrder(body: unknown): SaveResult {
  const parsed = parseOrderInput(body);
  if (!parsed.ok) return { ok: false, error: parsed.error };
  const value = parsed.value;

  const estimate = quoteFromPower(value.studio, value.config, value.upgrades).total;
  if (estimate <= 0) return { ok: false, error: "Choose a package with a listed estimate." };

  const existing = readAll();
  const reference = newReference(existing);
  const brief = buildBrief({
    referenceCode: reference,
    studio: value.studio,
    template: value.template,
    config: value.config,
    power: value.upgrades,
    name: value.name,
    contactPlatform: value.contactPlatform,
    contactHandle: value.contactHandle,
    paymentMethod: value.paymentMethod,
    notes: value.notes,
  });

  const order: StoredOrder = {
    id: newId(),
    reference_code: reference,
    created_at: new Date().toISOString(),
    studio: value.studio,
    template: value.template,
    client_name: value.name,
    contact_platform: value.contactPlatform,
    contact_handle: value.contactHandle,
    payment_method: value.paymentMethod,
    notes: value.notes,
    estimate_cents: estimate,
    config: value.config,
    brief,
  };

  try {
    writeAll([order, ...existing]);
  } catch {
    // Storage may be full or blocked; the reference and brief are still returned so the client can copy them.
  }
  return { ok: true, referenceCode: reference, brief };
}
