import { useState } from "react";
import styled, { css } from "styled-components";
import { colors, fonts, media, spacing } from "../styles/theme";
import { pricing, pricingTiers } from "../data/content";
import { useTranslation } from "../i18n";
import Button from "./shared/Button";

const Section = styled.section`
  padding: ${spacing.sectionPadding} 1.5rem;
  background-color: ${colors.bgPrimary};
`;

const Container = styled.div`
  max-width: ${spacing.containerMax};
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

const SectionDescription = styled.p`
  font-size: 1rem;
  color: ${colors.textSecondary};
  text-align: center;
  max-width: 640px;
  margin: 0 auto 3rem;
  line-height: 1.8;
  white-space: pre-line;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
  max-width: 900px;
  margin: 0 auto;

  ${media.md} {
    grid-template-columns: repeat(2, 1fr);
  }
`;

const Card = styled.div<{ $recommended: boolean }>`
  background-color: ${colors.bgCard};
  border-radius: 0.75rem;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  position: relative;

  ${({ $recommended }) =>
    $recommended
      ? css`
          border: 2px solid ${colors.accent};
        `
      : css`
          border: 1px solid ${colors.border};
        `}
`;

const CardHeader = styled.div`
  margin-bottom: 1.5rem;
`;

const TierNameRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
`;

const TierName = styled.h3`
  font-family: ${fonts.heading};
  font-size: 1.25rem;
  font-weight: 700;
  color: ${colors.textPrimary};
`;

const Price = styled.div`
  font-family: ${fonts.heading};
  font-size: 2.5rem;
  font-weight: 700;
  color: ${colors.textPrimary};
  line-height: 1.2;
`;

const ComparisonBadge = styled.span`
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 600;
  color: ${colors.accent};
  background: ${colors.accentSubtle};
  padding: 0.2rem 0.5rem;
  border-radius: 0.25rem;
  vertical-align: middle;
`;

// 価格の横に置くと注記が途中で折り返されるため、価格の下の行に置く
const PriceNote = styled.span`
  display: block;
  font-size: 1rem;
  font-weight: 400;
  color: ${colors.textSecondary};
  margin-top: 0.25rem;
`;

const TierDescription = styled.p<{ $highlighted?: boolean }>`
  font-size: 1rem;
  color: ${colors.textSecondary};
  margin-top: 0.5rem;

  ${({ $highlighted }) =>
    $highlighted &&
    css`
      color: ${colors.textPrimary};
      font-weight: 600;
      font-size: 0.9375rem;
      background: ${colors.accentSubtle};
      border-radius: 0.375rem;
      padding: 0.5rem 0.75rem;
      margin-top: 0.75rem;
    `}
`;

const CardNote = styled.p`
  font-size: 0.875rem;
  color: ${colors.textSecondary};
  margin-top: 0.75rem;
`;

const Notice = styled.p`
  font-size: 0.875rem;
  color: ${colors.textSecondary};
  text-align: center;
  max-width: 640px;
  margin: 1.5rem auto 0;
  line-height: 1.8;
`;

const NoticeLink = styled.a`
  color: ${colors.accent};
  text-decoration: none;

  &:hover {
    color: ${colors.accentHover};
  }
`;

const FeatureList = styled.ul`
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 2rem;
  flex-grow: 1;
`;

const FeatureItem = styled.li`
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  font-size: 1rem;
  font-weight: 500;
  color: ${colors.textSecondary};

  &::before {
    content: "\\2713";
    color: ${colors.success};
    font-weight: 700;
    flex-shrink: 0;
  }
`;

const Segmented = styled.div`
  display: inline-flex;
  padding: 0.25rem;
  margin-bottom: 1rem;
  border: 1px solid ${colors.border};
  border-radius: 0.5rem;
  background: ${colors.bgSecondary};
`;

const SegmentButton = styled.button<{ $active: boolean }>`
  border: 0;
  border-radius: 0.375rem;
  padding: 0.375rem 1.25rem;
  font-family: inherit;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  color: ${({ $active }) => ($active ? colors.bgPrimary : colors.textSecondary)};
  background: ${({ $active }) => ($active ? colors.accent : "transparent")};
`;

const OptionRow = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.75rem;
  margin-bottom: 1.5rem;

  ${media.sm} {
    grid-template-columns: repeat(2, 1fr);
  }
`;

const OptionBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1rem;
  border: 1px solid ${colors.border};
  border-radius: 0.5rem;
  background: ${colors.bgSecondary};
`;

const OptionLabel = styled.span`
  font-size: 0.875rem;
  font-weight: 600;
  color: ${colors.textSecondary};
`;

const OptionPrice = styled.div`
  font-family: ${fonts.heading};
  font-size: 1.75rem;
  font-weight: 700;
  color: ${colors.textPrimary};
  line-height: 1.2;
`;

const OptionNote = styled.p`
  flex-grow: 1;
  font-size: 0.8125rem;
  color: ${colors.textSecondary};
  line-height: 1.6;
`;

type PricingLayout = "toggle" | "dual";

const layout: PricingLayout =
  import.meta.env.PUBLIC_PRICING_LAYOUT === "dual" ? "dual" : "toggle";

type Tier = (typeof pricingTiers)[number];
type Option = NonNullable<Tier["billingOptions"]>[number];

function BillingToggle({
  options,
  selected,
  onSelect,
}: {
  options: readonly Option[];
  selected: Option;
  onSelect: (id: Option["id"]) => void;
}) {
  const { t } = useTranslation();
  return (
    <>
      <Segmented role="group">
        {options.map((o) => (
          <SegmentButton
            key={o.id}
            type="button"
            $active={o.id === selected.id}
            aria-pressed={o.id === selected.id}
            onClick={() => onSelect(o.id)}
          >
            {t(o.label)}
          </SegmentButton>
        ))}
      </Segmented>
      <Price>
        {selected.price}
        <PriceNote>{t(selected.unit)}</PriceNote>
      </Price>
      {selected.id === "yearly" ? (
        <ComparisonBadge>{t(selected.note)}</ComparisonBadge>
      ) : (
        <CardNote>{t(selected.note)}</CardNote>
      )}
    </>
  );
}

function BillingOptionBoxes({ options }: { options: readonly Option[] }) {
  const { t } = useTranslation();
  return (
    <OptionRow>
      {options.map((o) => (
        <OptionBox key={o.id}>
          <OptionLabel>{t(o.label)}</OptionLabel>
          <OptionPrice>
            {o.price}
            <PriceNote>{t(o.unit)}</PriceNote>
          </OptionPrice>
          <OptionNote>{t(o.note)}</OptionNote>
          <Button href={o.cta.href} variant={o.id === "yearly" ? "primary" : "secondary"}>
            {t(o.cta.label)}
          </Button>
        </OptionBox>
      ))}
    </OptionRow>
  );
}

export default function Pricing() {
  const { t } = useTranslation();
  const [selectedId, setSelectedId] = useState<Option["id"]>("yearly");

  return (
    <Section id="pricing">
      <Container>
        <SectionTitle>{t(pricing.title)}</SectionTitle>
        <SectionDescription>{t(pricing.description)}</SectionDescription>
        <Grid>
          {pricingTiers.map((tier) => {
            const options = tier.billingOptions;
            const selected =
              options?.find((o) => o.id === selectedId) ?? options?.[0];
            return (
              <Card key={tier.name} $recommended={tier.recommended}>
                <CardHeader>
                  <TierNameRow>
                    <TierName>{tier.name}</TierName>
                  </TierNameRow>
                  {options && selected && layout === "toggle" ? (
                    <BillingToggle
                      options={options}
                      selected={selected}
                      onSelect={setSelectedId}
                    />
                  ) : options ? null : (
                    <Price>{tier.price}</Price>
                  )}
                  <TierDescription $highlighted={tier.recommended}>
                    {t(tier.description)}
                  </TierDescription>
                </CardHeader>
                {options && layout === "dual" && (
                  <BillingOptionBoxes options={options} />
                )}
                <FeatureList>
                  {tier.features.map((feature) => (
                    <FeatureItem key={feature}>{t(feature)}</FeatureItem>
                  ))}
                </FeatureList>
                {options && selected && layout === "toggle" ? (
                  <Button href={selected.cta.href} variant="primary">
                    {t(selected.cta.label)}
                  </Button>
                ) : options ? null : (
                  <Button href={tier.cta.href} variant="secondary">
                    {t(tier.cta.label)}
                  </Button>
                )}
              </Card>
            );
          })}
        </Grid>
        <Notice>
          {t(pricing.notice)}{" "}
          <NoticeLink href={pricing.noticeLink.href}>
            {t(pricing.noticeLink.label)}
          </NoticeLink>
        </Notice>
      </Container>
    </Section>
  );
}
