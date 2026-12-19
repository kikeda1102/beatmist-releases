import styled from "styled-components";
import { colors, fonts, media, spacing } from "../styles/theme";
import { aiIntro } from "../data/content";
import { useTranslation } from "../i18n";
import LoadingPicture from "./shared/LoadingPicture";

const Section = styled.section`
  padding: ${spacing.sectionPadding} 1.5rem;
  background-color: ${colors.bgSecondary};
`;

const Container = styled.div`
  max-width: 900px;
  margin: 0 auto;
`;

const SectionTitle = styled.h2`
  font-family: ${fonts.heading};
  font-size: 2rem;
  font-weight: 700;
  text-align: center;
  margin-bottom: 1rem;
  color: ${colors.textPrimary};

  ${media.md} {
    font-size: 2.5rem;
  }
`;

const Description = styled.p`
  font-size: 1rem;
  color: ${colors.textSecondary};
  text-align: center;
  line-height: 1.8;
  margin-bottom: 3rem;
`;

const Points = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-width: 640px;
  margin: 0 auto;
  padding-left: 1.25rem;
  color: ${colors.textSecondary};
  line-height: 1.7;
`;

const MoreLink = styled.a`
  display: block;
  width: fit-content;
  margin: 1.5rem auto 0;
  font-weight: 500;
  color: ${colors.accent};

  &:hover {
    color: ${colors.accentHover};
  }
`;

const Figure = styled.figure`
  margin: 3rem 0 0;
`;

const Caption = styled.figcaption`
  margin-top: 0.75rem;
  font-size: 0.875rem;
  color: ${colors.textSecondary};
  text-align: center;
`;

export default function AiIntro() {
  const { t, locale } = useTranslation();
  const { screenshot } = aiIntro;
  const base = `/images/ai/proposal-${locale}`;

  return (
    <Section id="ai">
      <Container>
        <SectionTitle>BeatMist AI</SectionTitle>
        <Description>{t(aiIntro.description)}</Description>
        <Points>
          {aiIntro.points.map((point) => (
            <li key={point}>{t(point)}</li>
          ))}
        </Points>
        <MoreLink href={aiIntro.link.href}>
          {t(aiIntro.link.label)} &rarr;
        </MoreLink>
        <Figure>
          <LoadingPicture
            key={locale}
            alt={t(screenshot.alt)}
            wide={{ src: `${base}.webp`, ...screenshot.wide }}
            narrow={{ src: `${base}-sp.webp`, ...screenshot.narrow }}
          />
          <Caption>{t(screenshot.caption)}</Caption>
        </Figure>
      </Container>
    </Section>
  );
}
