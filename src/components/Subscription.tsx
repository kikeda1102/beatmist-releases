import styled from "styled-components";
import { colors, fonts, media, spacing } from "../styles/theme";
import { TranslationProvider, useTranslation } from "../i18n";
import Header from "./Header";
import Footer from "./Footer";
import Breadcrumb from "./shared/Breadcrumb";

const Page = styled.div`
  min-height: 100vh;
  padding: calc(${spacing.headerHeight} + 3rem) 1.5rem 5rem;
  background-color: ${colors.bgPrimary};
`;

const Container = styled.div`
  max-width: 900px;
  margin: 0 auto;
`;

const Title = styled.h1`
  font-family: ${fonts.heading};
  font-size: 1.75rem;
  font-weight: 700;
  color: ${colors.textPrimary};
  margin-bottom: 1rem;

  ${media.md} {
    font-size: 2rem;
  }
`;

const Lead = styled.p`
  font-size: 1rem;
  color: ${colors.textSecondary};
  line-height: 1.8;
  margin-bottom: 3rem;
`;

const Section = styled.section`
  margin-bottom: 3rem;
`;

const SectionTitle = styled.h2`
  font-family: ${fonts.heading};
  font-size: 1.375rem;
  font-weight: 700;
  color: ${colors.textPrimary};
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid ${colors.border};

  ${media.md} {
    font-size: 1.5rem;
  }
`;

const Paragraph = styled.p`
  font-size: 0.9375rem;
  color: ${colors.textSecondary};
  line-height: 1.8;
  margin-bottom: 1rem;
`;

const HomeLink = styled.a`
  display: inline-block;
  font-size: 0.875rem;
  color: ${colors.textMuted};
  text-decoration: none;

  &:hover {
    color: ${colors.textPrimary};
  }
`;

const sections = [
  {
    id: "cancel",
    title: "解約",
    paragraphs: [
      "設定画面の「サブスクリプションを管理」を開くと、いつでも解約できます。",
      "解約しても、支払い済みの期間の終わりまで Pro ライセンスが有効です。期間が終わると Free プランに戻ります。",
    ],
  },
  {
    id: "switch",
    title: "月額と年額の切り替え",
    paragraphs: [
      "「サブスクリプションを管理」から切り替えられます。",
      "月額から年額への切り替えは、その場で反映されます。月額の未使用分を差し引いた金額を請求し、以後は最初に契約した日を基準に 1 年ごとに更新されます。",
      "年額から月額への切り替えは、年額の期間が終わる日に反映されます。",
    ],
  },
  {
    id: "payment-failed",
    title: "支払いに失敗したとき",
    paragraphs: [
      "カードの期限切れなどで更新の支払いに失敗すると、決済サービスが自動で再試行します。再試行のあいだは、猶予として Pro ライセンスが有効です。",
      "猶予が過ぎても支払いを確認できないときは、Free プランに戻ります。「サブスクリプションを管理」で支払い方法を更新すると、Pro ライセンスが再び有効となります。",
    ],
  },
  {
    id: "license-key",
    title: "ライセンスキー",
    paragraphs: [
      "契約が続くあいだは、同じキーを使えます。月額と年額を切り替えても変わりません。",
    ],
  },
  {
    id: "refund",
    title: "払い戻し",
    paragraphs: [
      "支払い済みの料金の払い戻しは、原則として行っていません。商品に重大な不具合がある場合は、お問い合わせフォームからご連絡ください。",
    ],
  },
] as const;

function SubscriptionContent() {
  const { t } = useTranslation();

  return (
    <Page>
      <Container>
        <Breadcrumb
          items={[
            { label: "BeatMist", href: "/" },
            { label: t("ドキュメント"), href: "/docs" },
            { label: t("サブスクリプションについて") },
          ]}
        />
        <Title>{t("サブスクリプションについて")}</Title>
        <Lead>
          {t(
            "月額と年額の Pro について、解約、プランの切り替え、支払いに失敗したとき、ライセンスキー、払い戻しを説明します。",
          )}
        </Lead>
        {sections.map((section) => (
          <Section key={section.id} id={section.id}>
            <SectionTitle>{t(section.title)}</SectionTitle>
            {section.paragraphs.map((paragraph) => (
              <Paragraph key={paragraph}>{t(paragraph)}</Paragraph>
            ))}
          </Section>
        ))}
        <HomeLink href="/docs">&larr; {t("ドキュメント一覧に戻る")}</HomeLink>
      </Container>
    </Page>
  );
}

export default function Subscription() {
  return (
    <TranslationProvider>
      <Header />
      <SubscriptionContent />
      <Footer />
    </TranslationProvider>
  );
}
