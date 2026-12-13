import { useEffect, useState, type FormEvent } from "react";
import styled from "styled-components";
import { colors } from "../styles/theme";
import { TranslationProvider, useTranslation } from "../i18n";
import {
  Card,
  ErrorDetail,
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

  &:focus {
    outline: none;
    border-color: ${colors.borderHover};
  }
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

  &:disabled {
    opacity: 0.6;
    cursor: default;
  }
`;

const FieldError = styled.p`
  font-size: 0.875rem;
  color: ${colors.accent};
  text-align: left;
`;

const ExpiryText = styled.p`
  font-size: 0.9375rem;
  color: ${colors.textSecondary};
  margin-bottom: 1rem;
`;

type Lookup = { expiry: string; checkoutUrl: string };
type LookupError = "not_found" | "perpetual" | "network";

const KEY_HASH_PARAM = "key";

const readKeyFromHash = (): string => {
  const params = new URLSearchParams(window.location.hash.slice(1));
  return params.get(KEY_HASH_PARAM) ?? "";
};

const formatExpiry = (iso: string): string =>
  new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

const lookupKey = async (
  key: string,
): Promise<{ ok: true; data: Lookup } | { ok: false; error: LookupError }> => {
  try {
    const res = await fetch("/api/renew-lookup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key }),
    });
    if (res.ok) return { ok: true, data: await res.json() };
    if (res.status === 409) return { ok: false, error: "perpetual" };
    if (res.status === 404 || res.status === 400)
      return { ok: false, error: "not_found" };
    return { ok: false, error: "network" };
  } catch {
    return { ok: false, error: "network" };
  }
};

const RenewContent = () => {
  const { t } = useTranslation();
  const [key, setKey] = useState("");
  const [checking, setChecking] = useState(false);
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const [error, setError] = useState<LookupError | null>(null);

  const check = async (value: string) => {
    setChecking(true);
    setError(null);
    const result = await lookupKey(value);
    setChecking(false);
    if (result.ok) setLookup(result.data);
    else setError(result.error);
  };

  useEffect(() => {
    // アプリの「更新する」リンクは、キーを # の後ろに付けて渡す（サーバーのログに残さないため）
    const fromHash = readKeyFromHash();
    if (!fromHash) return;
    setKey(fromHash);
    history.replaceState(null, "", window.location.pathname);
    void check(fromHash);
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (key.trim()) void check(key.trim());
  };

  const errorMessage: Record<LookupError, string> = {
    not_found: t(
      "このライセンスキーは見つかりませんでした。キーを確かめて、もう一度入力してください。",
    ),
    perpetual: t(
      "このライセンスに更新の期限はありません。更新は必要ありません。",
    ),
    network: t(
      "通信に失敗しました。しばらくしてから、もう一度お試しください。",
    ),
  };

  return (
    <Page>
      <Card>
        <Logo>BeatMist</Logo>
        <Title>{t("Pro の更新")}</Title>
        <Subtitle>
          {t(
            "更新すると、Pro の更新期限が 1 年延びます。期限のあとに追加される Pro の機能を使えます。",
          )}
        </Subtitle>

        {checking && <StatusText>{t("確認中...")}</StatusText>}

        {lookup && !checking && (
          <>
            <ExpiryText>
              {t("現在の更新期限")}: {formatExpiry(lookup.expiry)}
            </ExpiryText>
            <PrimaryButton
              type="button"
              onClick={() => window.location.assign(lookup.checkoutUrl)}
            >
              {t("お支払いへ進む")}
            </PrimaryButton>
          </>
        )}

        {!lookup && !checking && (
          <Form onSubmit={handleSubmit}>
            <Input
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder={t("ライセンスキー")}
              aria-label={t("ライセンスキー")}
              autoFocus
              spellCheck={false}
            />
            {error && <FieldError>{errorMessage[error]}</FieldError>}
            <PrimaryButton type="submit" disabled={!key.trim()}>
              {t("次へ")}
            </PrimaryButton>
          </Form>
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

export default function Renew() {
  return (
    <TranslationProvider>
      <RenewContent />
    </TranslationProvider>
  );
}
