export async function sendEmail(
  apiKey: string,
  from: string,
  to: string,
  subject: string,
  text: string,
  options: { replyTo?: string; idempotencyKey?: string; html?: string } = {},
): Promise<boolean> {
  const body: Record<string, unknown> = { from, to, subject, text };
  if (options.html) {
    body.html = options.html;
  }
  if (options.replyTo) {
    body.reply_to = options.replyTo;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...(options.idempotencyKey
        ? { "Idempotency-Key": options.idempotencyKey }
        : {}),
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    // エラー本文には宛先のメールアドレスが入りうるため、ステータスと種類だけを残す
    const errorBody: { name?: string } = await res
      .json<{ name?: string }>()
      .catch(() => ({}));
    console.error("[Email] Resend API error:", res.status, errorBody.name);
  }

  return res.ok;
}
