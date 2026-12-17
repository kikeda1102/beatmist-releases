/**
 * 月額・年額の Payment Link。
 * いまはテストモードのリンクで、本番の Stripe の設定のあとに、本番のリンクへ差し替える
 */
export const PAYMENT_LINKS = {
  monthly: "https://buy.stripe.com/test_dRmbIU1m84V7asMdkgc3m01",
  yearly: "https://buy.stripe.com/test_28E00c5CogDPeJ22FCc3m02",
} as const;
