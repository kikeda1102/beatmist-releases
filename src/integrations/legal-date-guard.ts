import type { AstroIntegration } from "astro";
import { LEGAL_PUBLISHED_DATE } from "../data/legal";

// Cloudflare Pages の本番のブランチ。ほかのブランチと手元のビルドは、仮の値でも止めない
const PRODUCTION_BRANCH = "main";
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** 利用規約とプライバシーポリシーの日付を入れ忘れたまま公開しないようにする */
export const legalDateGuard = (): AstroIntegration => ({
  name: "legal-date-guard",
  hooks: {
    "astro:build:start": ({ logger }) => {
      if (LEGAL_PUBLISHED_DATE && ISO_DATE.test(LEGAL_PUBLISHED_DATE)) return;
      const message =
        "利用規約とプライバシーポリシーの公開日がありません。src/data/legal.ts の LEGAL_PUBLISHED_DATE に YYYY-MM-DD で書いてください。";
      if (process.env.CF_PAGES_BRANCH === PRODUCTION_BRANCH) throw new Error(message);
      logger.warn(message);
    },
  },
});
