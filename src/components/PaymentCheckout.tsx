"use client";

import { useState } from "react";
import {
  ACCESS_PRICE_LABEL,
  CHIME_HANDLE,
  VENMO_HANDLE,
  X_MONEY_HANDLE,
  X_MONEY_URL,
  venmoPayUrl,
} from "@/lib/payments";

export function PaymentCheckout({ referenceCode }: { referenceCode?: string }) {
  const [copied, setCopied] = useState("");

  async function copy(label: string, value: string) {
    await navigator.clipboard.writeText(value);
    setCopied(label);
  }

  return (
    <section className="pay-panel" aria-label="Pay $3.99">
      <p className="eyebrow">Studio access</p>
      <h3>Pay {ACCESS_PRICE_LABEL}</h3>
      <p>
        Send {ACCESS_PRICE_LABEL} with Venmo, Chime, or X Money.
        {referenceCode ? ` Include ${referenceCode} with the payment.` : " After you request a project, include the KS reference with the payment."}
      </p>

      <article className="pay-method">
        <div>
          <strong>Venmo</strong>
          <span>{VENMO_HANDLE}</span>
        </div>
        <div className="pay-actions">
          <a className="gold-btn" href={venmoPayUrl(referenceCode)} target="_blank" rel="noopener noreferrer">
            Pay on Venmo
          </a>
          <button className="ghost-btn" type="button" onClick={() => copy("venmo", VENMO_HANDLE)}>
            {copied === "venmo" ? "Copied @KatieSchley" : "Copy @KatieSchley"}
          </button>
        </div>
      </article>

      <article className="pay-method">
        <div>
          <strong>Chime</strong>
          <span>{CHIME_HANDLE}</span>
        </div>
        <p>Send {ACCESS_PRICE_LABEL} in Chime Pay Anyone to {CHIME_HANDLE}{referenceCode ? ` with ${referenceCode}` : " with your order reference"}.</p>
        <div className="pay-actions">
          <button className="gold-btn" type="button" onClick={() => copy("chime", CHIME_HANDLE)}>
            {copied === "chime" ? "Copied $KaliSnow69" : "Copy $KaliSnow69"}
          </button>
        </div>
      </article>

      <article className="pay-method">
        <div>
          <strong>X Money</strong>
          <span>{X_MONEY_HANDLE}</span>
        </div>
        <p>Send {ACCESS_PRICE_LABEL} to {X_MONEY_HANDLE}{referenceCode ? ` with ${referenceCode}` : " with your order reference"}.</p>
        <div className="pay-actions">
          <a className="gold-btn" href={X_MONEY_URL} target="_blank" rel="noopener noreferrer">
            Open X Money
          </a>
          <button className="ghost-btn" type="button" onClick={() => copy("xmoney", X_MONEY_HANDLE)}>
            {copied === "xmoney" ? "Copied @KaliSnow24" : "Copy @KaliSnow24"}
          </button>
        </div>
      </article>
    </section>
  );
}
