import type { StripeSession } from "./license";

const DASHBOARD_URL = "https://dashboard.stripe.com";

const INTERVAL_LABELS: Record<string, string> = { month: "月額", year: "年額" };

const planLabel = (session: StripeSession): string => {
  if (session.mode !== "subscription") return "買い切り";
  const interval = session.line_items?.data[0]?.price?.recurring?.interval;
  const label = INTERVAL_LABELS[interval ?? ""] ?? "サブスクリプション";
  // 試用期間つきの購読は、申し込みの時点の支払いがないため no_payment_required になる
  return session.payment_status === "no_payment_required"
    ? `${label}・試用期間つき`
    : label;
};

// 月額・年額には PaymentIntent がないので、購読のページを優先する
const dashboardUrl = (session: StripeSession): string | null => {
  const target = session.subscription
    ? `subscriptions/${session.subscription}`
    : session.payment_intent
      ? `payments/${session.payment_intent}`
      : session.customer
        ? `customers/${session.customer}`
        : null;
  return target && `${DASHBOARD_URL}/${session.livemode ? "" : "test/"}${target}`;
};

/** 管理者に送る購入の通知。購入者の情報はメールに書かず、Stripe のページで確かめる */
export const buildPurchaseNotification = (
  session: StripeSession,
): { subject: string; text: string } => ({
  subject: `【BeatMist】新規購入（${planLabel(session)}）`,
  text: [`プラン: ${planLabel(session)}`, dashboardUrl(session) && `Stripe: ${dashboardUrl(session)}`]
    .filter(Boolean)
    .join("\n"),
});
