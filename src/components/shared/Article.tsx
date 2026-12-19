import { useEffect, type ReactNode } from "react";
import styled from "styled-components";
import { colors, fonts, media, spacing } from "../../styles/theme";
import { useTranslation } from "../../i18n";
import Breadcrumb from "./Breadcrumb";

export interface ArticleLink {
  readonly label: string;
  readonly href: string;
}

export type ArticleBlock =
  | { readonly type: "text"; readonly text: string }
  | { readonly type: "heading"; readonly text: string }
  | { readonly type: "bullets" | "steps"; readonly items: readonly string[] }
  | { readonly type: "link"; readonly link: ArticleLink };

export interface ArticleSection {
  readonly id: string;
  readonly title: string;
  readonly blocks: readonly ArticleBlock[];
}

const Page = styled.div`
  min-height: 100vh;
  padding: calc(${spacing.headerHeight} + 3rem) 1.5rem 5rem;
  background-color: ${colors.bgPrimary};
  overflow-wrap: anywhere;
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

const textStyle = `
  font-size: 0.9375rem;
  color: ${colors.textSecondary};
  line-height: 1.8;
  margin-bottom: 1rem;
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

const SubTitle = styled.h3`
  font-family: ${fonts.heading};
  font-size: 1.0625rem;
  font-weight: 600;
  color: ${colors.textPrimary};
  margin: 1.5rem 0 0.5rem;
`;

const Paragraph = styled.p`
  ${textStyle}
`;

const Bullets = styled.ul`
  ${textStyle}
  padding-left: 1.5rem;
`;

const Steps = styled.ol`
  ${textStyle}
  padding-left: 1.5rem;
`;

const TextLink = styled.a`
  display: inline-block;
  margin-bottom: 1rem;
  font-size: 0.9375rem;
  color: ${colors.accent};

  &:hover {
    color: ${colors.accentHover};
  }
`;

const BackLink = styled.a`
  display: inline-block;
  font-size: 0.875rem;
  color: ${colors.textMuted};

  &:hover {
    color: ${colors.textPrimary};
  }
`;

function Block({ block }: { block: ArticleBlock }) {
  const { t } = useTranslation();
  switch (block.type) {
    case "text":
      return <Paragraph>{t(block.text)}</Paragraph>;
    case "heading":
      return <SubTitle>{t(block.text)}</SubTitle>;
    case "link":
      return (
        <TextLink href={block.link.href}>{t(block.link.label)} &rarr;</TextLink>
      );
    default: {
      const List = block.type === "steps" ? Steps : Bullets;
      return (
        <List>
          {block.items.map((item) => (
            <li key={item}>{t(item)}</li>
          ))}
        </List>
      );
    }
  }
}

interface ShellProps {
  readonly breadcrumb: Parameters<typeof Breadcrumb>[0]["items"];
  readonly title: string;
  readonly back: ArticleLink;
  readonly children: ReactNode;
}

/** 読み物のページに共通する、パンくず、題名、戻るリンク */
export function ArticleShell({ breadcrumb, title, back, children }: ShellProps) {
  const { t } = useTranslation();

  return (
    <Page>
      <Container>
        <Breadcrumb items={breadcrumb} />
        <Title>{t(title)}</Title>
        {children}
        <BackLink href={back.href}>&larr; {t(back.label)}</BackLink>
      </Container>
    </Page>
  );
}

interface ArticleProps extends Omit<ShellProps, "children"> {
  readonly lead: string;
  readonly sections: readonly ArticleSection[];
  readonly note?: ReactNode;
}

/** 見出しと本文が並ぶ読み物のページ。文章は日本語のキーで受け取り、ここで翻訳する */
export default function Article({
  lead,
  sections,
  note,
  ...shell
}: ArticleProps) {
  const { t } = useTranslation();

  // 本文はブラウザで描くため、開いた時点では見出しへのリンクの移動先がまだない。描いたあとに移動する
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <ArticleShell {...shell}>
      {note}
      <Lead>{t(lead)}</Lead>
      {sections.map((section) => (
        <Section key={section.id} id={section.id}>
          <SectionTitle>{t(section.title)}</SectionTitle>
          {section.blocks.map((block, index) => (
            <Block key={index} block={block} />
          ))}
        </Section>
      ))}
    </ArticleShell>
  );
}
