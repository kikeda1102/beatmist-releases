import styled from "styled-components";
import { colors } from "../styles/theme";
import { useTranslation } from "../i18n";
import { RELEASES_PAGE_URL, useLatestRelease } from "../lib/useLatestRelease";
import { AppleIcon, WindowsIcon } from "./shared/OsIcons";

const ICON_SIZE = 16;

const Buttons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.5rem;
`;

const Button = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border: 1px solid ${colors.border};
  border-radius: 0.5rem;
  background: ${colors.bgSecondary};
  color: ${colors.textPrimary};
  font-weight: 600;
  text-decoration: none;
  transition: border-color 0.2s ease;

  &:hover {
    border-color: ${colors.accent};
  }
`;

const SubLabel = styled.span`
  font-size: 0.75rem;
  font-weight: 400;
  color: ${colors.textMuted};
`;

const Status = styled.span`
  display: block;
  margin-top: 0.5rem;
  color: ${colors.textMuted};
`;

const Fallback = styled.a`
  display: inline-block;
  margin-top: 0.5rem;
  color: ${colors.accent};
`;

export default function SuccessDownload() {
  const { t } = useTranslation();
  const { assets, loading } = useLatestRelease();

  if (loading) return <Status>{t("読み込み中...")}</Status>;

  // 取得に失敗したときも、配布ファイルが欠けているときも、リリースのページから落とせるようにする
  if (!assets.mac || !assets.win) {
    return (
      <div>
        <Fallback href={RELEASES_PAGE_URL} target="_blank" rel="noopener noreferrer">
          {t("GitHubのリリースページから直接ダウンロード")} &rarr;
        </Fallback>
      </div>
    );
  }

  return (
    <Buttons>
      <Button href={assets.win}>
        <WindowsIcon size={ICON_SIZE} />
        Windows
      </Button>
      <Button href={assets.mac}>
        <AppleIcon size={ICON_SIZE} />
        macOS
        <SubLabel>Apple Silicon</SubLabel>
      </Button>
    </Buttons>
  );
}
