import styled from "styled-components";
import { colors, fonts, media, spacing } from "../styles/theme";
import { aiIntro } from "../data/content";
import { useTranslation } from "../i18n";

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

const Columns = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2rem;
  align-items: center;

  ${media.md} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 3rem;
  }
`;

const Points = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding-left: 1.25rem;
  color: ${colors.textSecondary};
  line-height: 1.7;
`;

const MoreLink = styled.a`
  display: inline-block;
  margin-top: 1.5rem;
  font-weight: 500;
  color: ${colors.accent};

  &:hover {
    color: ${colors.accentHover};
  }
`;

const Example = styled.figure`
  background-color: ${colors.bgCard};
  border: 1px solid ${colors.border};
  border-radius: 0.75rem;
  padding: 1.25rem;
  font-size: 0.875rem;
`;

const Request = styled.p`
  width: fit-content;
  margin: 0 0 1rem auto;
  padding: 0.5rem 0.75rem;
  border-radius: 0.75rem;
  background: ${colors.accentSubtle};
  color: ${colors.textPrimary};
`;

const Change = styled.div`
  padding: 0.75rem 0;
  border-top: 1px solid ${colors.border};
`;

const Before = styled.p`
  color: ${colors.textMuted};
`;

const After = styled.p`
  color: ${colors.textPrimary};
`;

const Caption = styled.figcaption`
  padding-top: 0.75rem;
  border-top: 1px solid ${colors.border};
  color: ${colors.textSecondary};
`;

export default function AiIntro() {
  const { t } = useTranslation();

  return (
    <Section id="ai">
      <Container>
        <SectionTitle>BeatMist AI</SectionTitle>
        <Description>{t(aiIntro.description)}</Description>
        <Columns>
          <div>
            <Points>
              {aiIntro.points.map((point) => (
                <li key={point}>{t(point)}</li>
              ))}
            </Points>
            <MoreLink href={aiIntro.link.href}>
              {t(aiIntro.link.label)} &rarr;
            </MoreLink>
          </div>
          <Example>
            <Request>{t(aiIntro.example.request)}</Request>
            {aiIntro.example.changes.map(({ title, artist }) => (
              <Change key={title}>
                <Before>
                  Title: {artist} - {title}
                </Before>
                <After>
                  Artist: {artist} / Title: {title}
                </After>
              </Change>
            ))}
            <Caption>{t(aiIntro.example.caption)}</Caption>
          </Example>
        </Columns>
      </Container>
    </Section>
  );
}
