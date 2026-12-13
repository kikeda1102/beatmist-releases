import { useEffect, useState, type FormEvent } from "react";
import styled from "styled-components";
import { colors } from "../styles/theme";
import { TranslationProvider, useTranslation } from "../i18n";
import {
  Card,
  ErrorDetail,
  ErrorText,
  HomeLink,
  Logo,
  Page,
  StatusText,
  Subtitle,
  Title,
} from "./shared/CardPage";

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const Input = styled.input`
  background: ${colors.bgSecondary};
  border: 1px solid ${colors.border};
  border-radius: 0.5rem;
  padding: 0.875rem 1rem;
  font-size: 1rem;
  color: ${colors.textPrimary};
  font-family: inherit;
`;

const PrimaryButton = styled.button`
  background: ${colors.accent};
  color: #fff;
  border: none;
  border-radius: 0.5rem;
  padding: 0.875rem 1.5rem;
  font-size: 1rem;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
`;

type RenewError =
  | "key_required"
  | "license_not_found"
  | "perpetual"
  | "invalid_session"
  | "failed";

type State =
  | { status: "loading" }
  | { status: "done"; expiry: string }
  | { status: "error"; error: RenewError };

const RENEW_ERRORS: readonly RenewError[] = [
  "key_required",
  "license_not_found",
  "perpetual",
  "invalid_session",
  "failed",
];

const isRenewError = (value: unknown): value is RenewError =>
  RENEW_ERRORS.some((e) => e === value);

const toRenewError = (value: unknown): RenewError =>
  isRenewError(value) ? value : "failed";

const requestRenew = async (
  sessionId: string,
  key?: string,
): Promise<State> => {
  try {
    const res = await fetch("/api/renew", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, key }),
    });
    const body: { expiry?: string; error?: string } = await res.json();
    if (res.ok && body.expiry) return { status: "done", expiry: body.expiry };
    return { status: "error", error: toRenewError(body.error) };
  } catch {
    return { status: "error", error: "failed" };
  }
};

const formatExpiry = (iso: string): string =>
  new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

const RenewedContent = () => {
  const { t } = useTranslation();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [state, setState] = useState<State>({ status: "loading" });
  const [key, setKey] = useState("");

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("session_id");
    if (!id) {
      setState({ status: "error", error: "invalid_session" });
      return;
    }
    setSessionId(id);
    void requestRenew(id).then(setState);
  }, []);

  const handleKeySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!sessionId || !key.trim()) return;
    setState({ status: "loading" });
    void requestRenew(sessionId, key.trim()).then(setState);
  };

  const errorMessage: Record<RenewError, string> = {
    key_required: t("更新を行うライセンスキーを入力してください。"),
    license_not_found: t(
      "このライセンスキーは見つかりませんでした。キーを確かめて、もう一度入力してください。",
    ),
    perpetual: t(
      "このライセンスに更新の期限はありません。お支払いについては、お問い合わせください。",
    ),
    invalid_session: t(
      "お支払いを確認できませんでした。お問い合わせください。",
    ),
    failed: t(
      "更新に失敗しました。お支払いは完了しているため、お問い合わせください。",
    ),
  };

  return (
    <Page>
      <Card>
        <Logo>BeatMist</Logo>

        {state.status === "loading" && (
          <StatusText>{t("読み込み中...")}</StatusText>
        )}

        {state.status === "done" && (
          <>
            <Title>{t("更新完了")}</Title>
            <Subtitle>
              {t("Pro の更新期限を延長しました。")}
              <br />
              {t("新しい更新期限")}: {formatExpiry(state.expiry)}
            </Subtitle>
            <Subtitle>
              {t(
                "ライセンスキーは今までと同じです。アプリを開くと、自動で反映されます。",
              )}
            </Subtitle>
          </>
        )}

        {state.status === "error" && state.error === "key_required" && (
          <>
            <Title>{t("お支払いありがとうございます")}</Title>
            <Subtitle>{errorMessage.key_required}</Subtitle>
            <Form onSubmit={handleKeySubmit}>
              <Input
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder={t("ライセンスキー")}
                aria-label={t("ライセンスキー")}
                autoFocus
                spellCheck={false}
              />
              <PrimaryButton type="submit" disabled={!key.trim()}>
                {t("更新する")}
              </PrimaryButton>
            </Form>
          </>
        )}

        {state.status === "error" && state.error !== "key_required" && (
          <ErrorText>{errorMessage[state.error]}</ErrorText>
        )}

        <ErrorDetail>
          {t("お困りの場合は、こちらまでご連絡ください：")}{" "}
          <HomeLink href="mailto:purocura@gmail.com">
            purocura@gmail.com
          </HomeLink>
        </ErrorDetail>
        <HomeLink href="/" style={{ display: "block", marginTop: "2rem" }}>
          &larr; {t("ホームに戻る")}
        </HomeLink>
      </Card>
    </Page>
  );
};

export default function Renewed() {
  return (
    <TranslationProvider>
      <RenewedContent />
    </TranslationProvider>
  );
}
