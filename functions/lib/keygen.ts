import type { Env } from "./env";

export interface KeygenLicense {
  id: string;
  attributes: {
    key: string;
    expiry: string | null;
    metadata: Record<string, unknown>;
  };
}

interface KeygenError {
  title: string;
  detail: string;
}

const RENEWAL_YEARS = 1;

const baseUrl = (env: Env): string =>
  `https://api.keygen.sh/v1/accounts/${env.KEYGEN_ACCOUNT_ID}`;

const headers = (env: Env): Record<string, string> => ({
  Authorization: `Bearer ${env.KEYGEN_API_TOKEN}`,
  Accept: "application/vnd.api+json",
  "Content-Type": "application/vnd.api+json",
});

export type ValidateKeyResult =
  | { found: true; license: KeygenLicense; valid: boolean; code: string }
  | { found: false };

export const validateKey = async (
  env: Env,
  key: string,
): Promise<ValidateKeyResult> => {
  const res = await fetch(`${baseUrl(env)}/licenses/actions/validate-key`, {
    method: "POST",
    headers: headers(env),
    body: JSON.stringify({ meta: { key } }),
  });
  const body: {
    data?: KeygenLicense;
    meta?: { valid: boolean; code: string };
  } = await res.json();
  if (!body.data || !body.meta) return { found: false };
  return {
    found: true,
    license: body.data,
    valid: body.meta.valid,
    code: body.meta.code,
  };
};

export const getLicense = async (
  env: Env,
  id: string,
): Promise<KeygenLicense | null> => {
  const res = await fetch(
    `${baseUrl(env)}/licenses/${encodeURIComponent(id)}`,
    { headers: headers(env) },
  );
  if (!res.ok) return null;
  const body: { data?: KeygenLicense } = await res.json();
  return body.data ?? null;
};

export type UpdateResult =
  | { ok: true; license: KeygenLicense }
  | { ok: false; detail: string };

// metadata は PATCH で全体が置き換わるため、呼び出し側が既存の値を含めた全体を渡す
export const updateExpiryAndMetadata = async (
  env: Env,
  id: string,
  expiry: Date,
  metadata: Record<string, unknown>,
): Promise<UpdateResult> => {
  const res = await fetch(
    `${baseUrl(env)}/licenses/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: headers(env),
      body: JSON.stringify({
        data: {
          type: "licenses",
          attributes: { expiry: expiry.toISOString(), metadata },
        },
      }),
    },
  );
  const body: { data?: KeygenLicense; errors?: KeygenError[] } =
    await res.json();
  if (!res.ok || !body.data) {
    return { ok: false, detail: body.errors?.[0]?.detail ?? "Unknown error" };
  }
  return { ok: true, license: body.data };
};

// 期限内なら今の期限に、期限切れなら今日に、1 年を足す（Keygen の FROM_NOW_IF_EXPIRED と同じ）
export const computeRenewedExpiry = (
  current: Date | null,
  now: Date,
): Date => {
  const base = current && current > now ? current : now;
  const next = new Date(base);
  next.setUTCFullYear(next.getUTCFullYear() + RENEWAL_YEARS);
  return next;
};
