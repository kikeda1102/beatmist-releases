import type { LicenseEnv } from "./license";

// 支払いに失敗しても、Stripe の再試行のあいだにカードを直せるよう、請求期間の終わりに足す日数
export const EXPIRY_GRACE_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;
const INVOICE_PAGE_SIZE = 100;
const SECONDS_TO_MS = 1000;

interface StripeInvoiceList {
  data: Array<{ lines: { data: Array<{ period: { end: number } }> } }>;
}

/**
 * 購読の支払い済みの請求書について、明細の期間の終わりのうち最も遅いものを返す。
 * 購読の current_period_end は使わない。月額から年額への切り替えの請求が未払いのまま、購読の期間だけが先に進むことがあるため。
 * 試用期間の 0 円の請求書も paid になり、明細の期間は試用の終わりまでになる
 */
export const fetchPaidPeriodEnd = async (
  env: LicenseEnv,
  subscriptionId: string,
): Promise<Date | null> => {
  const params = new URLSearchParams({
    subscription: subscriptionId,
    status: "paid",
    limit: String(INVOICE_PAGE_SIZE),
  });
  const res = await fetch(`https://api.stripe.com/v1/invoices?${params}`, {
    headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` },
  });
  if (!res.ok) {
    console.error("[Subscription] Stripe invoices error:", res.status);
    return null;
  }
  const list: StripeInvoiceList = await res.json();
  const ends = list.data.flatMap((invoice) =>
    invoice.lines.data.map((line) => line.period.end),
  );
  return ends.length > 0 ? new Date(Math.max(...ends) * SECONDS_TO_MS) : null;
};

export const expiryFromPeriodEnd = (periodEnd: Date): Date =>
  new Date(periodEnd.getTime() + EXPIRY_GRACE_DAYS * DAY_MS);
