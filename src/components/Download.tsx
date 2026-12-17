import { useState } from "react";
import styled from "styled-components";
import { colors, fonts, media, spacing } from "../styles/theme";
import { download } from "../data/content";
import { useTranslation } from "../i18n";
import { RELEASES_PAGE_URL, useLatestRelease } from "../lib/useLatestRelease";
import { AppleIcon, WindowsIcon } from "./shared/OsIcons";

const Section = styled.section`
  padding: ${spacing.sectionPadding} 1.5rem;
  background: radial-gradient(
    ellipse at 50% 0%,
    rgba(52, 204, 208, 0.08) 0%,
    ${colors.bgPrimary} 70%
  );
`;

const Container = styled.div`
  max-width: 600px;
  margin: 0 auto;
  text-align: center;
`;

const SectionTitle = styled.h2`
  font-family: ${fonts.heading};
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.75rem;
  color: ${colors.textPrimary};

  ${media.md} {
    font-size: 2.5rem;
  }
`;

const Description = styled.p`
  font-size: 1rem;
  color: ${colors.textSecondary};
  margin-bottom: 0.5rem;
`;

const ButtonGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;

  ${media.sm} {
    flex-direction: row;
  }
`;

const DownloadButton = styled.a`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  flex: 1;
  padding: 2rem 1.5rem;
  border-radius: 0.75rem;
  font-weight: 600;
  font-size: 1.125rem;
  cursor: pointer;
  transition: all 0.2s ease;
  text-decoration: none;
  color: ${colors.textPrimary};
  background: ${colors.bgCard};
  border: 1px solid ${colors.border};

  &:hover {
    border-color: ${colors.accent};
    background: ${colors.bgCardHover};
    transform: translateY(-2px);
    box-shadow: 0 4px 20px rgba(52, 204, 208, 0.15);
  }

  &[data-clicked] {
    border-color: ${colors.success};
  }

  &[aria-disabled="true"] {
    opacity: 0.4;
    pointer-events: none;
  }
`;

const DownloadStatus = styled.span`
  position: absolute;
  bottom: 0.5rem;
  left: 0;
  right: 0;
  text-align: center;
  font-size: 0.6875rem;
  font-weight: 400;
  color: ${colors.success};
`;

const OsIcon = styled.span`
  display: flex;
  align-items: center;
  line-height: 1;
`;

const OsSubLabel = styled.span`
  font-size: 0.75rem;
  font-weight: 400;
  color: ${colors.textMuted};
`;

const VersionBadge = styled.span`
  display: inline-block;
  font-size: 0.8125rem;
  font-weight: 500;
  color: ${colors.textMuted};
  background: ${colors.bgCard};
  border: 1px solid ${colors.border};
  border-radius: 1rem;
  padding: 0.25rem 0.75rem;
  margin-top: 1.5rem;
`;

const StatusText = styled.p`
  font-size: 0.875rem;
  color: ${colors.textMuted};
  text-align: center;
`;

const SystemRequirements = styled.p`
  font-size: 0.8125rem;
  color: ${colors.textMuted};
  margin-bottom: 2rem;
`;

const InstallNotes = styled.ul`
  list-style: disc;
  padding-left: 1.25rem;
  margin-top: 1.5rem;
  font-size: 0.8125rem;
  color: ${colors.textMuted};
  line-height: 1.7;
  text-align: left;
`;

const InstallNoteItem = styled.li`
  margin-bottom: 0.25rem;
`;

const InstallGuideLink = styled.a`
  display: inline-block;
  margin-top: 1.5rem;
  font-size: 0.875rem;
  color: ${colors.textMuted};
  text-decoration: none;
  transition: color 0.2s ease;

  &:hover {
    color: ${colors.accent};
  }
`;

const RetryButton = styled.button`
  display: inline-block;
  margin-top: 0.75rem;
  padding: 0.5rem 1.25rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: ${colors.textMuted};
  background: transparent;
  border: 1px solid ${colors.border};
  border-radius: 2rem;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    color: ${colors.textPrimary};
    border-color: ${colors.borderHover};
  }
`;

const FallbackLink = styled.a`
  display: inline-block;
  margin-top: 0.75rem;
  font-size: 0.875rem;
  color: ${colors.textMuted};
  text-decoration: none;
  transition: color 0.2s ease;

  &:hover {
    color: ${colors.accent};
  }
`;

const InstallGuideBanner = styled.a`
  display: block;
  margin-top: 1.25rem;
  padding: 0.75rem 1rem;
  border-radius: 0.5rem;
  background: ${colors.accentSubtle};
  border: 1px solid ${colors.accent};
  color: ${colors.accent};
  font-size: 0.875rem;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(52, 204, 208, 0.15);
  }
`;

export default function Download() {
  const { t } = useTranslation();
  const { assets, version, loading, error, reload } = useLatestRelease();
  const [clicked, setClicked] = useState<{ win: boolean; mac: boolean }>({
    win: false,
    mac: false,
  });

  return (
    <Section id="download">
      <Container>
        <SectionTitle>{t(download.title)}</SectionTitle>
        <Description>{t(download.description)}</Description>
        <SystemRequirements>
          {t(
            "動作環境: Windows 10以降 / macOS 13以降（Apple Siliconのみ対応）",
          )}
        </SystemRequirements>

        {loading && <StatusText>{t("読み込み中...")}</StatusText>}

        {error && (
          <>
            <StatusText>
              {t(
                "ダウンロードリンクを取得できませんでした。再試行しても表示されない場合は、お手数ですがお問い合わせフォームからお知らせください。",
              )}
            </StatusText>
            <RetryButton onClick={reload}>
              {t("再試行")}
            </RetryButton>
            <br />
            <FallbackLink
              href={RELEASES_PAGE_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("GitHubのリリースページから直接ダウンロード")} &rarr;
            </FallbackLink>
            <br />
            <FallbackLink href="/#contact">
              {t("お問い合わせフォームを開く")} &rarr;
            </FallbackLink>
          </>
        )}

        {!loading && !error && (
          <>
            <ButtonGroup>
              <DownloadButton
                href={assets.win ?? undefined}
                aria-disabled={!assets.win}
                data-clicked={clicked.win || undefined}
                onClick={() =>
                  setClicked((prev) => ({ ...prev, win: true }))
                }
              >
                <OsIcon aria-hidden="true">
                  <WindowsIcon size={32} />
                </OsIcon>
                Windows
                {clicked.win && (
                  <DownloadStatus>
                    {t("ダウンロードを開始しました")}
                  </DownloadStatus>
                )}
              </DownloadButton>
              <DownloadButton
                href={assets.mac ?? undefined}
                aria-disabled={!assets.mac}
                data-clicked={clicked.mac || undefined}
                onClick={() =>
                  setClicked((prev) => ({ ...prev, mac: true }))
                }
              >
                <OsIcon aria-hidden="true">
                  <AppleIcon size={32} />
                </OsIcon>
                macOS
                <OsSubLabel>Apple Silicon</OsSubLabel>
                {clicked.mac && (
                  <DownloadStatus>
                    {t("ダウンロードを開始しました")}
                  </DownloadStatus>
                )}
              </DownloadButton>
            </ButtonGroup>
            {(clicked.win || clicked.mac) && (
              <InstallGuideBanner href="/install-help">
                {t("インストールガイドを確認する")} &rarr;
              </InstallGuideBanner>
            )}
            {version && <VersionBadge>{version}</VersionBadge>}
            <InstallNotes>
              <InstallNoteItem>
                {t(
                  "Windowsでインストール時に「WindowsによってPCが保護されました」と警告が表示されます。「詳細情報」→「実行」を押して、そのまま許可してインストールしてください。",
                )}
              </InstallNoteItem>
              <InstallNoteItem>
                {t(
                  "macOSで初回起動時に確認ダイアログが表示されます。「開く」ボタンをクリックしてください。",
                )}
              </InstallNoteItem>
            </InstallNotes>
            <InstallGuideLink href="/install-help">
              {t("インストールガイド")} &rarr;
            </InstallGuideLink>
            {!assets.win && !assets.mac && (
              <FallbackLink
                href={RELEASES_PAGE_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("GitHubのリリースページから直接ダウンロード")} &rarr;
              </FallbackLink>
            )}
          </>
        )}
      </Container>
    </Section>
  );
}
