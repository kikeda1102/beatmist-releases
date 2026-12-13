// KV は書き込みの同時実行で数え漏らすことがあるが、メールの連続送信を抑える目的には十分なため、厳密さより単純さを取る
const KV_MIN_TTL_SECONDS = 60;

export const sha256Hex = async (value: string): Promise<string> => {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
};

// 期間内の回数が limit を超えたら false を返す。数えるのは許可した回数ではなく、受け付けた要求の回数
export const consumeRateLimit = async (
  kv: KVNamespace,
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<boolean> => {
  const current = Number(await kv.get(key)) || 0;
  if (current >= limit) return false;
  // 要求のたびに期限が延びるので、上限に達したあとも続けて送る相手は閉め出されたままになる
  await kv.put(key, String(current + 1), {
    expirationTtl: Math.max(windowSeconds, KV_MIN_TTL_SECONDS),
  });
  return true;
};
