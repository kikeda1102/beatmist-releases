import styled from "styled-components";
import { colors, fonts, media } from "../styles/theme";
import { TranslationProvider, useTranslation, type Locale } from "../i18n";
import Header from "./Header";
import Footer from "./Footer";
import { ArticleShell } from "./shared/Article";
import LegalDate from "./shared/LegalDate";

const Body = styled.div`
  font-size: 0.9375rem;
  color: ${colors.textSecondary};
  line-height: 1.8;
  margin-bottom: 3rem;

  h2 {
    font-family: ${fonts.heading};
    font-size: 1.25rem;
    color: ${colors.textPrimary};
    margin: 2rem 0 0.75rem;

    ${media.md} {
      font-size: 1.375rem;
    }
  }

  p,
  ul,
  ol {
    margin-bottom: 1rem;
  }

  ul,
  ol {
    padding-left: 1.5rem;
  }

  strong {
    color: ${colors.textPrimary};
  }

  a {
    color: ${colors.accent};
  }

  hr {
    border: 0;
    border-top: 1px solid ${colors.border};
    margin: 2rem 0;
  }
`;

type TermsHtml = Readonly<Record<Locale, string>>;

function TermsContent({ html }: { html: TermsHtml }) {
  const { t, locale } = useTranslation();

  return (
    <ArticleShell
      breadcrumb={[{ label: "BeatMist", href: "/" }, { label: t("利用規約") }]}
      title="BeatMist 利用規約"
      back={{ label: "トップページに戻る", href: "/" }}
    >
      <LegalDate label="最終更新日" />
      {/* HTML はリポジトリの Markdown をビルド時に変換したもので、外部の入力は混ざらない */}
      <Body dangerouslySetInnerHTML={{ __html: html[locale] }} />
    </ArticleShell>
  );
}

export default function Terms({ html }: { html: TermsHtml }) {
  return (
    <TranslationProvider>
      <Header />
      <TermsContent html={html} />
      <Footer />
    </TranslationProvider>
  );
}
