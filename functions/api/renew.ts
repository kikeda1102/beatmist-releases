import { z } from "zod";
import type { Env } from "../lib/env";
import {
  computeRenewedExpiry,
  getLicense,
  updateExpiryAndMetadata,
  validateKey,
} from "../lib/keygen";
import type { KeygenLicense } from "../lib/keygen";
import { sendEmail } from "../lib/sendEmail";
import { fetchStripeSession } from "../lib/stripe";

const bodySchema = z.object({
  sessionId: z.string().min(1),
  key: z.string().trim().optional(),
});

const RENEWALS_KEY = "renewalSessionIds";
const FROM_EMAIL = "BeatMist <noreply@beatmist.com>";

const readRenewals = (license: KeygenLicense): string[] => {
  const value = license.attributes.metadata[RENEWALS_KEY];
  return Array.isArray(value)
    ? value.filter((v): v is string => typeof v === "string")
    : [];
};

const parseExpiry = (license: KeygenLicense): Date | null =>
  license.attributes.expiry ? new Date(license.attributes.expiry) : null;

const renewedResponse = (license: KeygenLicense): Response =>
  Response.json({ expiry: license.attributes.expiry });

// 支払い済みの更新セッションを受け取り、ライセンスの期限を 1 年延ばす。同じセッションで二重に延ばさない
export async function onRequestPost({
  request,
  env,
  waitUntil,
}: {
  request: Request;
  env: Env;
  waitUntil: (promise: Promise<unknown>) => void;
}): Promise<Response> {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "sessionId is required" }, { status: 400 });
  }
  const { sessionId, key } = parsed.data;

  const stripe = await fetchStripeSession(env, sessionId);
  if (!stripe.ok) {
    return Response.json({ error: "invalid_session" }, { status: 400 });
  }
  const { session } = stripe;
  if (
    session.payment_status !== "paid" ||
    session.payment_link !== env.STRIPE_RENEWAL_PAYMENT_LINK_ID
  ) {
    return Response.json({ error: "invalid_session" }, { status: 400 });
  }

  let license: KeygenLicense | null = null;
  if (session.client_reference_id) {
    license = await getLicense(env, session.client_reference_id);
  } else if (key) {
    const result = await validateKey(env, key);
    license = result.found ? result.license : null;
  } else {
    // 更新ページを通らずに支払われた場合。画面でライセンスキーを入力してもらう
    return Response.json({ error: "key_required" }, { status: 422 });
  }
  if (!license) {
    return Response.json({ error: "license_not_found" }, { status: 404 });
  }

  const renewals = readRenewals(license);
  if (renewals.includes(sessionId)) {
    return renewedResponse(license);
  }

  const currentExpiry = parseExpiry(license);
  if (!currentExpiry) {
    return Response.json({ error: "perpetual" }, { status: 409 });
  }

  const newExpiry = computeRenewedExpiry(currentExpiry, new Date());
  const update = await updateExpiryAndMetadata(
    env,
    license.id,
    newExpiry,
    {
      ...license.attributes.metadata,
      [RENEWALS_KEY]: [...renewals, sessionId],
    },
  );
  if (!update.ok) {
    console.error("[Renew] Failed to update license:", update.detail);
    return Response.json({ error: "update_failed" }, { status: 500 });
  }

  const email = session.customer_details?.email;
  waitUntil(notify(env, email, update.license, sessionId));
  return renewedResponse(update.license);
}

const formatDate = (iso: string | null): string =>
  iso
    ? new Date(iso).toLocaleDateString("ja-JP", {
        timeZone: "Asia/Tokyo",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

const notify = async (
  env: Env,
  email: string | undefined,
  license: KeygenLicense,
  sessionId: string,
): Promise<void> => {
  const expiry = formatDate(license.attributes.expiry);
  if (email) {
    try {
      await sendEmail(
        env.RESEND_API_KEY,
        FROM_EMAIL,
        email,
        "【BeatMist】Pro の更新が完了しました",
        [
          `${email} 様`,
          "",
          "BeatMist Pro の更新をお支払いいただき、ありがとうございます。",
          `Pro の更新期限を ${expiry} までに延長しました。`,
          "",
          "ライセンスキーは今までと同じです。再度のアクティベートは不要です。",
          "",
          "ご不明な点がございましたら、お気軽にお問い合わせください。",
          "https://beatmist.com/#contact",
          "",
          "BeatMist",
        ].join("\n"),
      );
    } catch (err) {
      console.error("[Renew] Failed to send customer email:", err);
    }
  }
  try {
    await sendEmail(
      env.RESEND_API_KEY,
      FROM_EMAIL,
      env.CONTACT_TO_EMAIL,
      "【BeatMist】Pro の更新",
      [
        "BeatMist Pro のライセンスが更新されました。",
        "",
        `メール: ${email ?? "不明"}`,
        `ライセンス ID: ${license.id}`,
        `新しい期限: ${expiry}`,
        `Stripe Session ID: ${sessionId}`,
      ].join("\n"),
      email,
    );
  } catch (err) {
    console.error("[Renew] Failed to send admin notification:", err);
  }
};
