export const ACCESS_PRICE_LABEL = "$3.99";

export const VENMO_HANDLE = "@KatieSchley";
export const CHIME_HANDLE = "$KaliSnow69";
export const X_MONEY_HANDLE = "@KaliSnow24";
export const X_MONEY_URL = "https://x.com/i/money";

export function venmoPayUrl(referenceCode?: string) {
  const note = referenceCode ? `KaliSnow Studio ${referenceCode}` : "KaliSnow Studio";
  return `https://venmo.com/KatieSchley?txn=pay&amount=3.99&note=${encodeURIComponent(note)}`;
}

export function paymentBriefLines(referenceCode?: string) {
  return [
    `Studio access: ${ACCESS_PRICE_LABEL}`,
    `Venmo: ${VENMO_HANDLE}`,
    `Chime: ${CHIME_HANDLE}`,
    `X Money: ${X_MONEY_HANDLE}`,
    referenceCode ? `Order reference: ${referenceCode}` : "Include your order reference with the payment.",
  ];
}
