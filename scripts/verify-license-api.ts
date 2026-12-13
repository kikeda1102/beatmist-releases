// ライセンス発行 API と再送 API を、Stripe・Keygen・Resend の応答をモックして確かめる。
// 実行: pnpm verify:license
import assert from "node:assert/strict";
import { onRequestGet } from "../functions/api/license";
import { onRequestPost } from "../functions/api/license-resend";

const PRO = "prod_pro";
const BUYER = "buyer@example.com";
const MINUTE_MS = 60 * 1000;

const kvStore = new Map<string, string>();
const kv = {
  get: async (key: string) => kvStore.get(key) ?? null,
  put: async (key: string, value: string) => {
    kvStore.set(key, value);
  },
} as unknown as KVNamespace;

const makeEnv = () => ({
  STRIPE_SECRET_KEY: "sk",
  KEYGEN_ACCOUNT_ID: "acc",
  KEYGEN_POLICY_ID: "pol",
  KEYGEN_API_TOKEN: "tok",
  RESEND_API_KEY: "re",
  CONTACT_TO_EMAIL: "admin@example.com",
  STRIPE_PRODUCT_ID: PRO as string | undefined,
  LICENSE_RATE_LIMIT: kv as KVNamespace | undefined,
});

const state = {
  product: PRO,
  stripeFails: false,
  license: null as { key: string; created: string } | null,
  createdBody: undefined as any,
  mails: [] as Array<{ to: string; text: string }>,
  listQueries: [] as string[],
};

const session = () => ({
  id: "cs_1",
  livemode: false,
  payment_status: "paid",
  customer: "cus_1",
  payment_intent: "pi_1",
  customer_details: { email: BUYER },
  line_items: { data: [{ price: { product: state.product } }] },
});

globalThis.fetch = (async (input: any, init?: any) => {
  const url = String(input);
  if (url.includes("api.stripe.com/v1/checkout/sessions?")) {
    state.listQueries.push(decodeURIComponent(url));
    return Response.json({ data: [session()] });
  }
  if (url.includes("api.stripe.com")) {
    assert.ok(url.includes("expand[]=line_items"));
    if (state.stripeFails) {
      return Response.json(
        { error: { type: "invalid_request_error", code: "resource_missing", message: `No such session ${BUYER}` } },
        { status: 404 },
      );
    }
    return Response.json(session());
  }
  if (url.includes("keygen.sh") && !init?.method) {
    return Response.json({
      data: state.license ? [{ attributes: state.license }] : [],
    });
  }
  if (url.includes("keygen.sh")) {
    state.createdBody = JSON.parse(init.body);
    state.license = { key: "KEY-1", created: new Date().toISOString() };
    return Response.json({ data: { attributes: state.license } });
  }
  if (url.includes("api.resend.com")) {
    state.mails.push(JSON.parse(init.body));
    return new Response(JSON.stringify({ name: "validation_error", message: `bad ${BUYER}` }), { status: 422 });
  }
  throw new Error(`unexpected fetch: ${url}`);
}) as typeof fetch;

const logs: string[] = [];
console.error = (...args: unknown[]) => {
  logs.push(args.map(String).join(" "));
};

const run = async (
  handler: (ctx: any) => Promise<Response>,
  request: Request,
  env = makeEnv(),
) => {
  const pending: Promise<unknown>[] = [];
  const res = await handler({ request, env, waitUntil: (p: Promise<unknown>) => pending.push(p) });
  await Promise.all(pending);
  return { status: res.status, body: (await res.json()) as any };
};

const getLicense = (env = makeEnv()) =>
  run(onRequestGet, new Request("https://x/api/license?session_id=cs_1"), env);

const resend = (email: string, ip = "1.1.1.1") =>
  run(
    onRequestPost,
    new Request("https://x/api/license-resend", {
      method: "POST",
      body: JSON.stringify({ email }),
      headers: { "CF-Connecting-IP": ip },
    }),
  );

const reset = () => {
  state.product = PRO;
  state.stripeFails = false;
  state.license = null;
  state.createdBody = undefined;
  state.mails = [];
  state.listQueries = [];
  kvStore.clear();
  logs.length = 0;
};

// 新規発行: メールアドレスを Keygen に残さず、管理者通知に個人情報を入れない
let r = await getLicense();
assert.equal(r.status, 200);
assert.equal(r.body.licenseKey, "KEY-1");
assert.deepEqual(state.createdBody.data.attributes.metadata, {
  stripeSessionId: "cs_1",
  stripeCustomerId: "cus_1",
  stripePaymentIntentId: "pi_1",
});
const admin = state.mails.find((m) => m.to === "admin@example.com");
assert.ok(admin);
assert.ok(admin.text.includes("https://dashboard.stripe.com/test/payments/pi_1"));
for (const secret of [BUYER, "KEY-1", "cs_1"]) assert.ok(!admin.text.includes(secret));
assert.ok(!logs.join("\n").includes(BUYER), "ログに購入者のメールアドレスが出ている");
assert.ok(state.mails.find((m) => m.to === BUYER)?.text.includes("https://beatmist.com/license-resend"));
console.log("ok: 新規発行");

// 60 分以内は再取得でき、超えると 410
r = await getLicense();
assert.equal(r.status, 200);
state.license = { key: "KEY-1", created: new Date(Date.now() - 59 * MINUTE_MS).toISOString() };
assert.equal((await getLicense()).status, 200);
state.license = { key: "KEY-1", created: new Date(Date.now() - 61 * MINUTE_MS).toISOString() };
assert.equal((await getLicense()).status, 410);
console.log("ok: 60 分の期限");

// 別の商品・設定漏れ・Stripe 失敗
reset();
state.product = "prod_other";
assert.equal((await getLicense()).status, 400);
reset();
assert.equal((await getLicense({ ...makeEnv(), STRIPE_PRODUCT_ID: undefined })).status, 500);
reset();
state.stripeFails = true;
assert.equal((await getLicense()).status, 400);
assert.ok(logs.some((l) => l.includes("404") && l.includes("resource_missing")));
assert.ok(!logs.join("\n").includes(BUYER), "Stripe のエラー本文がログに出ている");
console.log("ok: 別商品・設定漏れ・Stripe 失敗");

// 再送: 購入があればメールで送り、画面には出さない。購入がなくても同じ応答
reset();
state.license = { key: "KEY-1", created: new Date(Date.now() - 999 * MINUTE_MS).toISOString() };
r = await resend(BUYER);
assert.deepEqual(r, { status: 200, body: { ok: true } });
const sent = state.mails.find((m) => m.to === BUYER);
assert.ok(sent?.text.includes("KEY-1"));
assert.ok(sent?.text.includes("https://beatmist.com/license-resend"));
assert.ok(state.listQueries[0].includes(`customer_details[email]=${BUYER}`));
const unknown = await resend("nobody@example.com", "2.2.2.2");
assert.deepEqual(unknown, { status: 200, body: { ok: true } });
console.log("ok: 再送（購入あり・なしで同じ応答）");

// 回数制限: 同じアドレスは 2 回目から 429、同じ IP は 6 回目から 429
reset();
assert.equal((await resend(BUYER, "3.3.3.3")).status, 200);
assert.equal((await resend(BUYER, "4.4.4.4")).status, 429);
for (let i = 0; i < 5; i += 1) assert.equal((await resend(`u${i}@example.com`, "5.5.5.5")).status, 200);
assert.equal((await resend("u9@example.com", "5.5.5.5")).status, 429);
assert.equal((await resend("not-an-email")).status, 400);
console.log("ok: 回数制限");

// 設定漏れ（KV 未設定）は 500
assert.equal(
  (await run(onRequestPost, new Request("https://x", { method: "POST", body: JSON.stringify({ email: BUYER }) }), { ...makeEnv(), LICENSE_RATE_LIMIT: undefined })).status,
  500,
);
console.log("ok: 設定漏れ");
console.log("すべて通りました");
