export interface Env {
  STRIPE_SECRET_KEY: string;
  // 新規購入の Payment Link。更新の支払いからライセンスを作れないように、/api/license はこの ID のセッションだけを通す
  STRIPE_PURCHASE_PAYMENT_LINK_ID: string;
  // 更新の Payment Link の ID（支払い済みセッションの照合用）と URL（更新ページからの遷移先）
  STRIPE_RENEWAL_PAYMENT_LINK_ID: string;
  STRIPE_RENEWAL_PAYMENT_LINK_URL: string;
  KEYGEN_ACCOUNT_ID: string;
  KEYGEN_POLICY_ID: string;
  KEYGEN_API_TOKEN: string;
  RESEND_API_KEY: string;
  CONTACT_TO_EMAIL: string;
}
