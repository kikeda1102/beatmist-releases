import type { LicenseEnv } from "./license";

// 更新の支払いのセッションは、購入の商品（STRIPE_PRODUCT_ID）とは別の商品なので、/api/license を通らない
export interface Env extends LicenseEnv {
  // 更新の Payment Link の ID（支払い済みセッションの照合用）と URL（更新ページからの遷移先）
  STRIPE_RENEWAL_PAYMENT_LINK_ID: string;
  STRIPE_RENEWAL_PAYMENT_LINK_URL: string;
}
