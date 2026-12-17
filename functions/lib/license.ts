import { sendEmail } from "./sendEmail";
import { expiryFromPeriodEnd, fetchPaidPeriodEnd } from "./subscription";

export interface LicenseEnv {
  STRIPE_SECRET_KEY: string;
  KEYGEN_ACCOUNT_ID: string;
  // 買い切り（これまでの購入）のポリシー。期限なし
  KEYGEN_POLICY_ID: string;
  // 月額・年額のポリシー。ライセンスの期限を、支払いのたびに Webhook で延ばす
  KEYGEN_SUBSCRIPTION_POLICY_ID: string;
  KEYGEN_API_TOKEN: string;
  RESEND_API_KEY: string;
  CONTACT_TO_EMAIL: string;
  // 買い切りの商品。購入済みの人のキーの再送のために、いまも判定に使う
  STRIPE_PRODUCT_ID?: string;
  // 月額・年額の商品
  STRIPE_SUBSCRIPTION_PRODUCT_ID?: string;
}

export interface StripeSession {
  id: string;
  livemode: boolean;
  mode?: string;
  payment_status: string;
  subscription?: string | null;
  customer: string | null;
  payment_intent: string | null;
  customer_details?: {
    email?: string;
  };
  line_items?: {
    data: Array<{ price?: { product?: string } | null }>;
  };
}

export interface StripeErrorBody {
  error?: { type?: string; code?: string };
}

export interface KeygenLicense {
  id: string;
  attributes: {
    key: string;
    created?: string;
    expiry?: string | null;
  };
}

interface KeygenListResponse {
  data?: KeygenLicense[];
}

interface KeygenCreateResponse {
  data?: KeygenLicense;
  errors?: Array<{ title: string; detail: string }>;
}

const LICENSE_RESEND_URL = "https://beatmist.com/license-resend";

export const FROM_EMAIL = "BeatMist <noreply@beatmist.com>";

export const errorName = (err: unknown): string =>
  err instanceof Error ? err.name : "UnknownError";

// 365 日の試用期間つきの購読は、最初の請求が 0 円のため paid ではなく no_payment_required になる
const isPaidSession = (session: StripeSession): boolean =>
  session.payment_status === "paid" ||
  (session.mode === "subscription" &&
    session.payment_status === "no_payment_required");

// 購入した商品が BeatMist Pro かどうか。将来商品を足しても、ほかの商品でキーが出ないようにする
export const isProPurchase = (
  session: StripeSession,
  productIds: readonly string[],
): boolean =>
  isPaidSession(session) &&
  (session.line_items?.data.some(
    (item) => item.price?.product && productIds.includes(item.price.product),
  ) ??
    false);

export const proProductIds = (env: LicenseEnv): string[] =>
  [env.STRIPE_PRODUCT_ID, env.STRIPE_SUBSCRIPTION_PRODUCT_ID].filter(
    (id): id is string => typeof id === "string" && id !== "",
  );

// 購入者のメールアドレスは Stripe に残るので、管理者は Stripe の管理画面で誰が買ったかを確かめる
export const stripePaymentUrl = (session: StripeSession): string | null =>
  session.payment_intent
    ? `https://dashboard.stripe.com/${session.livemode ? "" : "test/"}payments/${session.payment_intent}`
    : null;

const keygenHeaders = (env: LicenseEnv): Record<string, string> => ({
  Authorization: `Bearer ${env.KEYGEN_API_TOKEN}`,
  Accept: "application/vnd.api+json",
});

const keygenLicensesUrl = (env: LicenseEnv): string =>
  `https://api.keygen.sh/v1/accounts/${env.KEYGEN_ACCOUNT_ID}/licenses`;

export const findLicenseBySession = async (
  env: LicenseEnv,
  sessionId: string,
): Promise<KeygenLicense | undefined> => {
  const res = await fetch(
    `${keygenLicensesUrl(env)}?metadata[stripeSessionId]=${encodeURIComponent(sessionId)}`,
    { headers: keygenHeaders(env) },
  );
  const body: KeygenListResponse = await res.json();
  return body.data?.[0];
};

export const findLicenseBySubscription = async (
  env: LicenseEnv,
  subscriptionId: string,
): Promise<KeygenLicense | undefined> => {
  const res = await fetch(
    `${keygenLicensesUrl(env)}?metadata[stripeSubscriptionId]=${encodeURIComponent(subscriptionId)}`,
    { headers: keygenHeaders(env) },
  );
  const body: KeygenListResponse = await res.json();
  return body.data?.[0];
};

/** 期限を延ばす。いまの期限より短くなる書き込みはしない（同じイベントが 2 回届いても結果が同じになる） */
export const extendLicenseExpiry = async (
  env: LicenseEnv,
  license: KeygenLicense,
  expiry: Date,
): Promise<"extended" | "unchanged" | "failed"> => {
  const current = license.attributes.expiry
    ? Date.parse(license.attributes.expiry)
    : null;
  if (current !== null && current >= expiry.getTime()) return "unchanged";
  const res = await fetch(`${keygenLicensesUrl(env)}/${encodeURIComponent(license.id)}`, {
    method: "PATCH",
    headers: {
      ...keygenHeaders(env),
      "Content-Type": "application/vnd.api+json",
    },
    body: JSON.stringify({
      data: { type: "licenses", attributes: { expiry: expiry.toISOString() } },
    }),
  });
  return res.ok ? "extended" : "failed";
};

export const createLicense = async (
  env: LicenseEnv,
  session: StripeSession,
): Promise<{ key: string } | { error: string }> => {
  const subscription =
    session.mode === "subscription" && session.subscription
      ? session.subscription
      : null;
  let expiry: Date | null = null;
  if (subscription) {
    const periodEnd = await fetchPaidPeriodEnd(env, subscription);
    if (!periodEnd) return { error: "Subscription has no paid invoice" };
    expiry = expiryFromPeriodEnd(periodEnd);
  }
  const res = await fetch(keygenLicensesUrl(env), {
    method: "POST",
    headers: {
      ...keygenHeaders(env),
      "Content-Type": "application/vnd.api+json",
    },
    body: JSON.stringify({
      data: {
        type: "licenses",
        attributes: {
          ...(expiry ? { expiry: expiry.toISOString() } : {}),
          // メールアドレスは Keygen に残さず、Stripe の ID で購入と結びつける
          metadata: {
            stripeSessionId: session.id,
            ...(subscription ? { stripeSubscriptionId: subscription } : {}),
            ...(session.customer ? { stripeCustomerId: session.customer } : {}),
            ...(session.payment_intent
              ? { stripePaymentIntentId: session.payment_intent }
              : {}),
          },
        },
        relationships: {
          policy: {
            data: {
              type: "policies",
              id: subscription
                ? env.KEYGEN_SUBSCRIPTION_POLICY_ID
                : env.KEYGEN_POLICY_ID,
            },
          },
        },
      },
    }),
  });
  const body: KeygenCreateResponse = await res.json();
  const key = body.data?.attributes?.key;
  return key ? { key } : { error: body.errors?.[0]?.detail ?? "Unknown error" };
};

const licenseEmailBody = (email: string, licenseKeys: string[]): string =>
  [
    `${email} 様`,
    "",
    "BeatMist Pro をご購入いただき誠にありがとうございます。",
    licenseKeys.length === 1 ? "ライセンスキーをお届けします。" : "ライセンスキーをお届けします（複数回ご購入されています）。",
    "",
    "以下があなたのライセンスキーです：",
    "",
    ...licenseKeys.map((key) => `  ${key}`),
    "",
    "--- アクティベーション手順 ---",
    "",
    "1. BeatMist をダウンロードしてインストール",
    "2. 設定 → ライセンス を開く",
    "3. 上記のキーを貼り付けて「アクティベート」をクリック",
    "",
    "1つのライセンスキーで最大3台のPCにアクティベートできます。",
    "",
    "--- キーをなくしたとき ---",
    "",
    "次のページで購入時のメールアドレスを入力すると、キーをこのアドレスへ再送します。",
    LICENSE_RESEND_URL,
    "",
    "ご不明な点がございましたら、お気軽にお問い合わせください。",
    "https://beatmist.com/#contact",
    "",
    "BeatMist",
  ].join("\n");

export const sendLicenseEmail = (
  env: LicenseEnv,
  email: string,
  licenseKeys: string[],
): Promise<boolean> =>
  sendEmail(
    env.RESEND_API_KEY,
    FROM_EMAIL,
    email,
    "【BeatMist】Pro ライセンスキーのお届け",
    licenseEmailBody(email, licenseKeys),
  );
