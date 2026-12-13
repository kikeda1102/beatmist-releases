import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import en from "./translations/en";

export type Locale = "ja" | "en";

const translations: Record<string, Record<string, string>> = { en };

interface TranslationContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
}

const TranslationContext = createContext<TranslationContextValue>({
  locale: "ja",
  setLocale: () => {},
  t: (key: string) => key,
});

// 数字と単位の間の空白で折り返されると「1」と「年」が別の行に分かれるため、
// 折り返さない空白（NBSP）に置き換える
const NUMBER_UNIT_GAP = /(\d) (?=[年円])/g;
const NO_BREAK_SPACE = "\u00a0";
export const keepNumberWithUnit =(text: string): string =>
  text.replace(NUMBER_UNIT_GAP, `$1${NO_BREAK_SPACE}`);

export function TranslationProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("ja");

  const t = useCallback(
    (key: string): string => {
      if (locale === "ja") return keepNumberWithUnit(key);
      return keepNumberWithUnit(translations[locale]?.[key] ?? key);
    },
    [locale],
  );

  return (
    <TranslationContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </TranslationContext.Provider>
  );
}

export function useTranslation() {
  return useContext(TranslationContext);
}

export function x(s: string): string {
  return s;
}
