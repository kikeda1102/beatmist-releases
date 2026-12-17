import { z } from "zod";
import {
  type LicenseEnv,
  type StripeSession,
  createLicense,
  errorName,
  findLicenseBySession,
  isProPurchase,
  proProductIds,
  sendLicenseEmail,
} from "../lib/license";
import { consumeRateLimit, sha256Hex } from "../lib/rateLimit";

interface Env extends LicenseEnv {
  // 再送の回数制限の記録先（Cloudflare KV）
  LICENSE_RATE_LIMIT?: KVNamespace;
}

const EMAIL_LIMIT = 1;
const EMAIL_WINDOW_SECONDS = 10 * 60;
const IP_LIMIT = 5;
const IP_WINDOW_SECONDS = 60 * 60;
const STRIPE_SESSION_PAGE_SIZE = 100;

const bodySchema = z.object({ email: z.string().trim().email().max(320) });

interface StripeSessionList {
  data: StripeSession[];
}

const fetchSessionsByEmail = async (
  env: Env,
  email: string,
): Promise<StripeSession[]> => {
  const params = new URLSearchParams({
    "customer_details[email]": email,
    limit: String(STRIPE_SESSION_PAGE_SIZE),
  });
  params.append("expand[]", "data.line_items");
  const res = await fetch(
    `https://api.stripe.com/v1/checkout/sessions?${params}`,
    { headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` } },
  );
  if (!res.ok) {
    console.error("[LicenseResend] Stripe API error:", res.status);
    return [];
  }
  const list: StripeSessionList = await res.json();
  return list.data;
};

// 同じアドレスで複数回買っていても、再送するのは買った分のキーすべて。
// Stripe の検索は大文字と小文字を区別するかわからないため、入力のままと小文字の両方で探す
const collectLicenseKeys = async (
  env: Env,
  productIds: readonly string[],
  email: string,
): Promise<string[]> => {
  const sessions = new Map<string, StripeSession>();
  for (const candidate of new Set([email, email.toLowerCase()])) {
    for (const session of await fetchSessionsByEmail(env, candidate)) {
      sessions.set(session.id, session);
    }
  }

  const keys: string[] = [];
  for (const session of sessions.values()) {
    if (!isProPurchase(session, productIds)) continue;
    const license = await findLicenseBySession(env, session.id);
    if (license) {
      keys.push(license.attributes.key);
      continue;
    }
    // 購入後に成功ページを開かなかった人のキーは、ここで初めて発行する
    const created = await createLicense(env, session);
    if ("key" in created) keys.push(created.key);
  }
  return keys;
};

const resendLicense = async (env: Env, productIds: readonly string[], email: string) => {
  try {
    const keys = await collectLicenseKeys(env, productIds, email);
    if (keys.length > 0) await sendLicenseEmail(env, email, keys);
  } catch (err) {
    console.error("[LicenseResend] Failed:", errorName(err));
  }
};

export async function onRequestPost({
  request,
  env,
  waitUntil,
}: {
  request: Request;
  env: Env;
  waitUntil: (promise: Promise<unknown>) => void;
}): Promise<Response> {
  const productIds = proProductIds(env);
  if (productIds.length === 0 || !env.LICENSE_RATE_LIMIT) {
    console.error("[LicenseResend] Stripe product IDs or LICENSE_RATE_LIMIT is not configured");
    return Response.json({ error: "Server misconfigured" }, { status: 500 });
  }

  const parsed = bodySchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return Response.json({ error: "Invalid email" }, { status: 400 });
  }
  const email = parsed.data.email;

  const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
  const allowed =
    (await consumeRateLimit(
      env.LICENSE_RATE_LIMIT,
      `ip:${ip}`,
      IP_LIMIT,
      IP_WINDOW_SECONDS,
    )) &&
    (await consumeRateLimit(
      env.LICENSE_RATE_LIMIT,
      `email:${await sha256Hex(email.toLowerCase())}`,
      EMAIL_LIMIT,
      EMAIL_WINDOW_SECONDS,
    ));
  if (!allowed) {
    return Response.json({ error: "Too many requests" }, { status: 429 });
  }

  // 購入の有無が応答の速さに出ないよう、検索と送信は応答のあとで行う
  waitUntil(resendLicense(env, productIds, email));
  return Response.json({ ok: true });
}
