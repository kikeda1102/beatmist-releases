import styled from "styled-components";
import { colors } from "../../styles/theme";
import { useTranslation } from "../../i18n";
import { LEGAL_PUBLISHED_DATE } from "../../data/legal";

const Line = styled.p`
  font-size: 0.875rem;
  color: ${colors.textSecondary};
  margin-bottom: 1.5rem;
`;

const Placeholder = styled.span`
  color: ${colors.accent};
`;

export default function LegalDate({ label }: { label: string }) {
  const { t, locale } = useTranslation();
  // 日付だけの値は UTC の 0 時として読まれるため、UTC で書式を整えて日付がずれないようにする
  const format = new Intl.DateTimeFormat(locale === "ja" ? "ja-JP" : "en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  });

  return (
    <Line>
      {t(label)}:{" "}
      {LEGAL_PUBLISHED_DATE ? (
        format.format(new Date(LEGAL_PUBLISHED_DATE))
      ) : (
        <Placeholder>{t("（公開日を記入する）")}</Placeholder>
      )}
    </Line>
  );
}
