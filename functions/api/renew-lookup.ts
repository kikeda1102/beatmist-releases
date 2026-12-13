import type { Env } from "../lib/env";
import { z } from "zod";
import { validateKey } from "../lib/keygen";

const bodySchema = z.object({ key: z.string().trim().min(1) });

// 更新ページで入力されたライセンスキーを確かめ、更新の支払いページの URL を返す
export async function onRequestPost({
  request,
  env,
}: {
  request: Request;
  env: Env;
}): Promise<Response> {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "key is required" }, { status: 400 });
  }
  const { key } = parsed.data;

  const result = await validateKey(env, key);
  if (!result.found) {
    return Response.json({ error: "not_found" }, { status: 404 });
  }

  const { license } = result;
  if (!license.attributes.expiry) {
    return Response.json({ error: "perpetual" }, { status: 409 });
  }

  const checkoutUrl = new URL(env.STRIPE_RENEWAL_PAYMENT_LINK_URL);
  checkoutUrl.searchParams.set("client_reference_id", license.id);
  return Response.json({
    expiry: license.attributes.expiry,
    checkoutUrl: checkoutUrl.toString(),
  });
}
