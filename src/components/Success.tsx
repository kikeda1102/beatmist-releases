import { useState, useEffect } from "react";
import styled from "styled-components";
import { colors, fonts, media } from "../styles/theme";
import {
  Page,
  Card,
  Logo,
  Title,
  Subtitle,
  HomeLink,
  StatusText,
  ErrorText,
  ErrorDetail,
} from "./shared/CardPage";
import { TranslationProvider, useTranslation } from "../i18n";
import SuccessDownload from "./SuccessDownload";
import { ACTIVATION_IMAGES } from "../data/activation";

const KeyLabel = styled.p`
  font-size: 0.875rem;
  font-weight: 600;
  color: ${colors.textSecondary};
  margin-bottom: 0.5rem;
  text-align: left;
`;

const KeyBox = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: ${colors.bgSecondary};
  border: 1px solid ${colors.border};
  border-radius: 0.5rem;
  padding: 1rem;
  margin-bottom: 1rem;
`;

const KeyText = styled.code`
  flex: 1;
  font-size: 1rem;
  font-weight: 600;
  color: ${colors.textPrimary};
  letter-spacing: 0.05em;
  word-break: break-all;
  text-align: left;
`;

const CopyButton = styled.button`
  background: transparent;
  border: 1px solid ${colors.border};
  border-radius: 0.375rem;
  color: ${colors.textSecondary};
  padding: 0.375rem 0.75rem;
  font-size: 0.8125rem;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s ease;
  font-family: inherit;

  &:hover {
    border-color: ${colors.borderHover};
    color: ${colors.textPrimary};
  }
`;

const Warning = styled.p`
  font-size: 0.8125rem;
  color: ${colors.accent};
  margin-bottom: 2rem;
  text-align: left;
`;

const ManageNote = styled.p`
  text-align: left;
  font-size: 0.875rem;
  color: ${colors.textSecondary};
  margin-bottom: 2rem;
`;

const Steps = styled.ol`
  text-align: left;
  font-size: 0.875rem;
  color: ${colors.textSecondary};
  margin-bottom: 2rem;
  padding-left: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const StepImage = styled.img`
  display: block;
  width: 100%;
  height: auto;
  margin: 0.5rem 0;
  border: 1px solid ${colors.border};
  border-radius: 0.5rem;
`;

interface LicenseResponse {
  licenseKey?: string;
  error?: string;
}

function SuccessContent() {
  const { t } = useTranslation();
  const [licenseKey, setLicenseKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");

    if (!sessionId) {
      setError(t("無効なセッションです"));
      setLoading(false);
      return;
    }

    fetch(`/api/license?session_id=${encodeURIComponent(sessionId)}`)
      .then(async (res) => ({
        status: res.status,
        data: (await res.json()) as LicenseResponse,
      }))
      .then(({ status, data }) => {
        if (data.licenseKey) {
          setLicenseKey(data.licenseKey);
        } else if (status === 410) {
          setExpired(true);
          setError(t(
            "キーの表示期限を過ぎました。購入時にお送りしたメールのキーをご利用いただくか、下のリンクのフォームからキーの再送をご依頼ください",
          ));
        } else {
          setError(data.error ?? t("ライセンスキーの取得に失敗しました"));
        }
        setLoading(false);
      })
      .catch(() => {
        setError(t("ネットワークエラーが発生しました"));
        setLoading(false);
      });
  }, [t]);

  const handleCopy = () => {
    if (!licenseKey) return;
    navigator.clipboard.writeText(licenseKey).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <Page>
      <Card>
        <Logo>BeatMist</Logo>

        {loading && <StatusText>{t("読み込み中...")}</StatusText>}

        {error && (
          <>
            <ErrorText>{t("エラーが発生しました")}</ErrorText>
            <ErrorDetail>{error}</ErrorDetail>
            {expired && (
              <ErrorDetail>
                <HomeLink href="/license-resend">
                  {t("ライセンスキーの再送フォーム")}
                </HomeLink>
              </ErrorDetail>
            )}
            <ErrorDetail style={{ marginTop: "1rem" }}>
              {t("問題が解決しない場合は、こちらまでご連絡ください：")}{" "}
              <HomeLink href="mailto:purocura@gmail.com">
                purocura@gmail.com
              </HomeLink>
            </ErrorDetail>
            <HomeLink href="/" style={{ display: "block", marginTop: "2rem" }}>
              &larr; {t("ホームに戻る")}
            </HomeLink>
          </>
        )}

        {licenseKey && (
          <>
            <Title>{t("購入完了")}</Title>
            <Subtitle>
              {t("BeatMist Pro をご購入いただきありがとうございます。")}
            </Subtitle>

            <KeyLabel>{t("ライセンスキー")}</KeyLabel>
            <KeyBox>
              <KeyText>{licenseKey}</KeyText>
              <CopyButton onClick={handleCopy}>
                {copied ? t("コピー済み") : t("コピー")}
              </CopyButton>
            </KeyBox>
            <Warning>
              {t(
                "このキーを保存してください。BeatMist Pro のアクティベーションに必要です。",
              )}
            </Warning>

            <Steps>
              <li>
                {t("BeatMist をダウンロードしてインストール")}
                <SuccessDownload />
              </li>
              <li>
                {t("アプリの右上にある歯車のボタンから設定を開く")}
                <StepImage
                  src={ACTIVATION_IMAGES.openSettings.path}
                  width={ACTIVATION_IMAGES.openSettings.width}
                  height={ACTIVATION_IMAGES.openSettings.height}
                  alt={t("アプリの右上にある歯車のボタン")}
                />
              </li>
              <li>
                {t("設定の下のほうにある「ライセンス」の欄にキーを貼り付けて「有効化」をクリック")}
                <StepImage
                  src={ACTIVATION_IMAGES.activate.path}
                  width={ACTIVATION_IMAGES.activate.width}
                  height={ACTIVATION_IMAGES.activate.height}
                  alt={t("ライセンスの欄のキーの入力欄と「有効化」のボタン")}
                />
              </li>
            </Steps>

            <ManageNote>
              {t("請求と解約は、設定画面の「サブスクリプションを管理」から行えます。")}
            </ManageNote>

            <HomeLink href="/">&larr; {t("ホームに戻る")}</HomeLink>
          </>
        )}
      </Card>
    </Page>
  );
}

export default function Success() {
  return (
    <TranslationProvider>
      <SuccessContent />
    </TranslationProvider>
  );
}
