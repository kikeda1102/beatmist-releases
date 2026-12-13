import {
  type LicenseEnv,
  type StripeErrorBody,
  type StripeSession,
  FROM_EMAIL,
  createLicense,
  errorName,
  findLicenseBySession,
  isProPurchase,
  sendLicenseEmail,
  stripePaymentUrl,
} from "../lib/license";
import { sendEmail } from "../lib/sendEmail";

// 成功ページへ遷移した直後の取得を想定した期限。URL が履歴やログに残っても、あとからキーを引けないようにする
const LICENSE_REVEAL_WINDOW_MS = 60 * 60 * 1000;

export async function onRequestGet({
  request,
  env,
  waitUntil,
}: {
  request: Request;
  env: LicenseEnv;
  waitUntil: (promise: Promise<unknown>) => void;
}): Promise<Response> {
  const url = new URL(request.url);
  const sessionId = url.searchParams.get("session_id");

  if (!sessionId) {
    return Response.json({ error: "session_id is required" }, { status: 400 });
  }

  const stripeRes = await fetch(
    `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}?expand[]=line_items`,
    { headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` } },
  );

  if (!stripeRes.ok) {
    // エラー本文には購入者の情報が入りうるため、ステータスと種類だけを残す
    const stripeError: StripeErrorBody = await stripeRes
      .json<StripeErrorBody>()
      .catch(() => ({}));
    console.error(
      "Stripe API error:",
      stripeRes.status,
      stripeError.error?.type,
      stripeError.error?.code,
    );
    return Response.json(
      { error: "Invalid session", detail: `Stripe returned ${stripeRes.status}` },
      { status: 400 },
    );
  }

  const session: StripeSession = await stripeRes.json();

  if (session.payment_status !== "paid") {
    return Response.json({ error: "Invalid or unpaid session" }, { status: 400 });
  }

  if (!env.STRIPE_PRODUCT_ID) {
    console.error("[License] STRIPE_PRODUCT_ID is not configured");
    return Response.json({ error: "Server misconfigured" }, { status: 500 });
  }
  if (!isProPurchase(session, env.STRIPE_PRODUCT_ID)) {
    return Response.json({ error: "Not a BeatMist Pro purchase" }, { status: 400 });
  }

  const email = session.customer_details?.email;
  if (!email) {
    return Response.json({ error: "No customer email found" }, { status: 400 });
  }

  const existing = await findLicenseBySession(env, sessionId);
  if (existing) {
    const issuedAt = Date.parse(existing.attributes.created ?? "");
    if (
      Number.isNaN(issuedAt) ||
      Date.now() - issuedAt > LICENSE_REVEAL_WINDOW_MS
    ) {
      return Response.json({ error: "License reveal window expired" }, { status: 410 });
    }
    return Response.json({ licenseKey: existing.attributes.key });
  }

  const created = await createLicense(env, session);
  if ("error" in created) {
    return Response.json(
      { error: `Failed to create license: ${created.error}` },
      { status: 500 },
    );
  }

  waitUntil(
    (async () => {
      try {
        await sendLicenseEmail(env, email, [created.key]);
      } catch (err) {
        console.error("[License] Failed to send customer email:", errorName(err));
      }

      try {
        await sendEmail(
          env.RESEND_API_KEY,
          FROM_EMAIL,
          env.CONTACT_TO_EMAIL,
          "【BeatMist】新規ライセンス購入",
          [
            "新しい BeatMist Pro ライセンスが購入されました。",
            "誰が購入したかは、Stripe の管理画面の支払いのページで確かめてください。",
            "",
            `Stripe の支払いのページ: ${stripePaymentUrl(session) ?? "なし（PaymentIntent がありません）"}`,
          ].join("\n"),
        );
      } catch (err) {
        console.error("[License] Failed to send admin notification:", errorName(err));
      }
    })(),
  );

  return Response.json({ licenseKey: created.key });
}
