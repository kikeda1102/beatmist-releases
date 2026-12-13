import type { Env } from "./env";

export interface StripeSession {
  payment_status: string;
  payment_link?: string | null;
  client_reference_id?: string | null;
  customer_details?: {
    email?: string;
  };
}

export type StripeSessionResult =
  | { ok: true; session: StripeSession }
  | { ok: false; status: number };

export const fetchStripeSession = async (
  env: Env,
  sessionId: string,
): Promise<StripeSessionResult> => {
  const res = await fetch(
    `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`,
    { headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` } },
  );
  if (!res.ok) {
    console.error("Stripe API error:", res.status, await res.text());
    return { ok: false, status: res.status };
  }
  const session: StripeSession = await res.json();
  return { ok: true, session };
};
