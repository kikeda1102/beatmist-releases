import { ACTIVATION_IMAGES } from "../../src/data/activation";

// メールの画像とリンクは、受け取った人の端末から読むので、絶対 URL で書く
const SITE_URL = "https://beatmist.com";
const LICENSE_RESEND_URL = `${SITE_URL}/license-resend`;
const CONTACT_URL = `${SITE_URL}/#contact`;
const DOWNLOAD_LINKS = [
  { label: "Windows 版をダウンロード", url: `${SITE_URL}/download/windows` },
  { label: "macOS 版（Apple Silicon）をダウンロード", url: `${SITE_URL}/download/mac` },
];

// Outlook は CSS の max-width を読まないので、width 属性を本文の列の幅に収める
const MAX_IMAGE_WIDTH = 520;

const DOWNLOAD_STEP = "BeatMist をダウンロードしてインストール";
const OPEN_SETTINGS_STEP = "アプリの右上にある歯車のボタンから設定を開く";
const ACTIVATE_STEP =
  "設定の下のほうにある「ライセンス」の欄にキーを貼り付けて「有効化」をクリック";
const DEVICE_LIMIT = "1つのライセンスキーで最大3台のPCにアクティベートできます。";
const RESEND_GUIDE =
  "次のページで購入時のメールアドレスを入力すると、キーをこのアドレスへ再送します。";
const CONTACT_GUIDE = "ご不明な点がございましたら、お気軽にお問い合わせください。";

const introLines = (licenseKeys: string[]): string[] => [
  "BeatMist Pro をご購入いただき誠にありがとうございます。",
  licenseKeys.length === 1
    ? "ライセンスキーをお届けします。"
    : "ライセンスキーをお届けします（複数回ご購入されています）。",
];

export const licenseEmailText = (email: string, licenseKeys: string[]): string =>
  [
    `${email} 様`,
    "",
    ...introLines(licenseKeys),
    "",
    "以下があなたのライセンスキーです：",
    "",
    ...licenseKeys.map((key) => `  ${key}`),
    "",
    "--- アクティベーション手順 ---",
    "",
    `1. ${DOWNLOAD_STEP}`,
    ...DOWNLOAD_LINKS.map(({ label, url }) => `   ${label}: ${url}`),
    `2. ${OPEN_SETTINGS_STEP}`,
    `3. ${ACTIVATE_STEP}`,
    "",
    DEVICE_LIMIT,
    "",
    "--- キーをなくしたとき ---",
    "",
    RESEND_GUIDE,
    LICENSE_RESEND_URL,
    "",
    CONTACT_GUIDE,
    CONTACT_URL,
    "",
    "BeatMist",
  ].join("\n");

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);

const paragraph = (content: string, style = ""): string =>
  `<p style="margin:0 0 12px;${style}">${content}</p>`;

const link = (url: string, label = url): string =>
  `<a href="${url}" style="color:#0b7f83;">${label}</a>`;

const keyBox = (key: string): string =>
  `<div style="margin:0 0 12px;padding:14px 16px;background:#f2f4f5;border-radius:8px;font-family:Menlo,Consolas,monospace;font-size:15px;font-weight:bold;word-break:break-all;">${escapeHtml(key)}</div>`;

const downloadButton = ({ label, url }: (typeof DOWNLOAD_LINKS)[number]): string =>
  `<a href="${url}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 16px;background:#34ccd0;color:#0e0e0e;border-radius:6px;font-weight:bold;text-decoration:none;">${label}</a>`;

const stepImage = (
  image: (typeof ACTIVATION_IMAGES)[keyof typeof ACTIVATION_IMAGES],
  alt: string,
): string =>
  `<img src="${SITE_URL}${image.path}" alt="${alt}" width="${Math.min(image.width, MAX_IMAGE_WIDTH)}" style="display:block;width:100%;max-width:${image.width}px;height:auto;margin:8px 0 4px;border-radius:8px;">`;

const step = (content: string): string => `<li style="margin:0 0 20px;">${content}</li>`;

export const licenseEmailHtml = (email: string, licenseKeys: string[]): string =>
  `<!doctype html>
<html lang="ja">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#ffffff;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;"><tr>
<td style="padding:24px 20px;text-align:left;font-family:-apple-system,'Segoe UI',sans-serif;font-size:15px;line-height:1.7;color:#1d1d1f;">
${paragraph(`${escapeHtml(email)} 様`)}
${paragraph(introLines(licenseKeys).join("<br>"))}
${licenseKeys.map(keyBox).join("\n")}
<h2 style="margin:28px 0 12px;font-size:16px;">アクティベーション手順</h2>
<ol style="margin:0;padding-left:22px;">
${step(`${DOWNLOAD_STEP}<div style="margin-top:8px;">${DOWNLOAD_LINKS.map(downloadButton).join("")}</div>`)}
${step(`${OPEN_SETTINGS_STEP}${stepImage(ACTIVATION_IMAGES.openSettings, "アプリの右上にある歯車のボタン")}`)}
${step(`${ACTIVATE_STEP}${stepImage(ACTIVATION_IMAGES.activate, "ライセンスの欄のキーの入力欄と「有効化」のボタン")}`)}
</ol>
${paragraph(DEVICE_LIMIT)}
<h2 style="margin:28px 0 12px;font-size:16px;">キーをなくしたとき</h2>
${paragraph(`${RESEND_GUIDE}<br>${link(LICENSE_RESEND_URL)}`)}
${paragraph(`${CONTACT_GUIDE}<br>${link(CONTACT_URL)}`, "margin-top:24px;")}
${paragraph("BeatMist")}
</td></tr></table>
</td></tr></table>
</body>
</html>`;
