import { z } from "zod";
import {
  type LicenseEnv,
  errorName,
  extendLicenseExpiry,
  findLicenseBySubscription,
} from "../lib/license";
import { verifyStripeSignature } from "../lib/stripeSignature";
import { expiryFromPeriodEnd, fetchPaidPeriodEnd } from "../lib/subscription";

interface Env extends LicenseEnv {
  STRIPE_WEBHOOK_SECRET?: string;
}

// 受け取るイベントのうち、この処理で読む項目だけを検証する。請求書から購読の ID をたどる場所は API バージョン 2026-04-22.dahlia で確認した
const eventSchema = z.object({
  type: z.string(),
  data: z.object({
    object: z.object({
      parent: z
        .object({
          subscription_details: z
            .object({ subscription: z.string().nullable() })
            .nullable(),
        })
        .nullable()
        .optional(),
    }),
  }),
});

export async function onRequestPost({
  request,
  env,
}: {
  request: Request;
  env: Env;
}): Promise<Response> {
  if (!env.STRIPE_WEBHOOK_SECRET) {
    console.error("[Webhook] STRIPE_WEBHOOK_SECRET is not configured");
    return Response.json({ error: "Server misconfigured" }, { status: 500 });
  }

  const payload = await request.text();
  const valid = await verifyStripeSignature(
    payload,
    request.headers.get("Stripe-Signature"),
    env.STRIPE_WEBHOOK_SECRET,
  );
  if (!valid) return Response.json({ error: "Invalid signature" }, { status: 400 });

  const parsed = eventSchema.safeParse(JSON.parse(payload));
  if (!parsed.success) return Response.json({ ok: true, ignored: "unsupported" });
  const event = parsed.data;
  if (event.type !== "invoice.paid") return Response.json({ ok: true, ignored: event.type });

  const subscriptionId = event.data.object.parent?.subscription_details?.subscription;
  if (!subscriptionId) return Response.json({ ok: true, ignored: "no subscription" });

  try {
    const license = await findLicenseBySubscription(env, subscriptionId);
    // 購入の直後は、成功ページがライセンスを作るより先に届くことがある。
    // ライセンスの作成のときに、支払い済みの請求書から期限を決めるため、ここでは何もしなくてよい
    if (!license) return Response.json({ ok: true, ignored: "license not issued yet" });

    const periodEnd = await fetchPaidPeriodEnd(env, subscriptionId);
    if (!periodEnd) return Response.json({ error: "No paid invoice" }, { status: 500 });
    const result = await extendLicenseExpiry(env, license, expiryFromPeriodEnd(periodEnd));
    if (result === "failed") return Response.json({ error: "Keygen update failed" }, { status: 500 });
    return Response.json({ ok: true, result });
  } catch (err) {
    console.error("[Webhook] Failed:", errorName(err));
    // 5xx を返して、Stripe に再送させる
    return Response.json({ error: "Internal error" }, { status: 500 });
  }
}
