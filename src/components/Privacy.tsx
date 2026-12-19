import { TranslationProvider, useTranslation } from "../i18n";
import Header from "./Header";
import Footer from "./Footer";
import Article, { type ArticleSection } from "./shared/Article";
import LegalDate from "./shared/LegalDate";

const sections: readonly ArticleSection[] = [
  {
    id: "collect",
    title: "取り扱う情報と使う目的",
    blocks: [
      { type: "heading", text: "ライセンスの認証" },
      {
        type: "text",
        text: "Pro ライセンスを有効化すると、アプリはライセンスキーと端末の識別情報を、ライセンス管理サービスの Keygen に送信します。端末の識別情報は、コンピュータ名、OS、CPU の種類、MAC アドレスなどから作るハッシュ値です。ライセンスの状態を確かめるため、有効化したあともアプリは定期的に通信します。Free プランではこの通信を行いません。",
      },
      { type: "heading", text: "購入と支払い" },
      {
        type: "bullets",
        items: [
          "メールアドレスと支払いの情報は、決済サービスの Stripe が取り扱います。開発者はカード番号を受け取りません",
          "開発者は Stripe の管理画面で、購入者のメールアドレスと購入の内容を確認できます",
          "Keygen に登録するライセンスは、Stripe の購入を識別する ID と結びつけます。メールアドレスは登録しません",
          "ライセンスキーは、メール送信サービスの Resend を使って送信します",
        ],
      },
      { type: "heading", text: "ライセンスキーの再送" },
      {
        type: "text",
        text: "再送のページに入力されたメールアドレスは、Stripe の購入履歴の検索と、キーの送信に使います。回数を制限するため、接続元の IP アドレスとメールアドレスのハッシュ値を Cloudflare に保存します。IP アドレスは約 1 時間、ハッシュ値は約 10 分で消えます。",
      },
      { type: "heading", text: "お問い合わせ" },
      {
        type: "text",
        text: "お名前、メールアドレス、お問い合わせの内容は、開発者が運営する受付のサーバー（Cloudflare）を通り、開発者にメールで届きます。回答とサポートに使います。受付のサーバーは入力された内容を保存しません。届いたメールは開発者のメールボックスに残ります。",
      },
      {
        type: "text",
        text: "迷惑な送信を防ぐため、Cloudflare Turnstile で確認し、接続元の IP アドレスをハッシュにして送信の回数を数えます。回数の記録は数日で削除します。",
      },
      { type: "heading", text: "アプリのアップデートの確認" },
      {
        type: "text",
        text: "アプリは起動したあとと定期的に、新しいバージョンがあるかを GitHub に確認し、ある場合は自動でダウンロードします。",
      },
      {
        type: "text",
        text: "アプリには、アクセス解析や不具合の情報を自動で送信する仕組みを入れていません。",
      },
    ],
  },
  {
    id: "website",
    title: "公式サイトでの取り扱い",
    blocks: [
      {
        type: "text",
        text: "公式サイトは Cloudflare で公開しています。閲覧の状況を把握するために Cloudflare Web Analytics を使っています。Cloudflare の説明によると、このサービスは利用状況の計測に Cookie や localStorage を使いません。",
      },
      {
        type: "link",
        link: {
          label: "Cloudflare Web Analytics の説明",
          href: "https://www.cloudflare.com/web-analytics/",
        },
      },
      {
        type: "text",
        text: "ページを表示すると、次の事業者からファイルを読み込むことがあります。その際、IP アドレスやブラウザの情報がそれぞれの事業者に送信されます。",
      },
      {
        type: "bullets",
        items: [
          "Google（Google Fonts の書体）",
          "X（ユーザーの声に表示する画像と動画）",
          "Cloudflare（フォームの確認に使う Turnstile）",
          "GitHub（アプリのダウンロード）",
        ],
      },
    ],
  },
  {
    id: "ai",
    title: "BeatMist AI",
    blocks: [
      {
        type: "text",
        text: "BeatMist AI は任意の機能です。有効にした場合に限り、次の情報を送信します。",
      },
      {
        type: "bullets",
        items: [
          "依頼の文と会話",
          "曲の Title、Artist、アルバム、ジャンル、コメント、BPM、キー、長さ、形式、ビットレート、サンプルレート、ビット深度、追加した日時、変換済みかどうか",
          "Title がない曲のファイル名（拡張子とフォルダの名前は含みません）",
          "診断の結果（WAV のヘッダーの状態を含みます）、プレイリストとマイタグの名前、CDJ の機種",
          "ライセンスの確認に使う署名付きのファイル。ライセンスキー、有効期限、状態、Stripe の購入を識別する ID が含まれます。残りのクレジットを表示するときにも送信します",
        ],
      },
      {
        type: "text",
        text: "音源、波形、ファイルのパス、フォルダ名、rekordbox のデータベースは送信しません。",
      },
      { type: "heading", text: "送信先と保存" },
      {
        type: "text",
        text: "依頼の文や曲の情報は開発者の中継サーバー（Cloudflare）を通り、Anthropic（米国）が処理します。ライセンスの確認に使う情報は中継サーバーで確かめ、Anthropic には渡しません。中継サーバーは依頼と回答の本文を保存せず、ログにも書きません。中継サーバーが保存するのは次の情報です。AI の利用量の記録は 13 か月で削除します。",
      },
      {
        type: "bullets",
        items: [
          "ライセンスキーから作るハッシュ値",
          "日ごとの呼び出しの回数",
          "月ごとのトークン数と使ったクレジット",
        ],
      },
      {
        type: "text",
        text: "Anthropic は、API で受け取った情報を初期設定では学習に使わず、通常は 30 日以内に削除します。利用規約の違反が疑われる場合などは、より長く保存します。",
      },
      {
        type: "link",
        link: {
          label: "Anthropic の学習の扱い",
          href: "https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training",
        },
      },
      {
        type: "link",
        link: {
          label: "Anthropic の保存期間",
          href: "https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data",
        },
      },
      { type: "heading", text: "曲の情報に含まれる個人の情報" },
      {
        type: "text",
        text: "曲の情報やコメントに個人の名前などを書いている場合は、その内容も送信されます。送信したくない場合は BeatMist AI を有効にしないでください。",
      },
      { type: "heading", text: "利用をやめる方法" },
      {
        type: "text",
        text: "設定の「AI」で無効にすると、送信を止めて会話を消します。中継サーバーに残る利用量の記録の削除を希望する場合は、お問い合わせフォームからご連絡ください。",
      },
    ],
  },
  {
    id: "third-party",
    title: "第三者への提供",
    blocks: [
      {
        type: "text",
        text: "このページに書いた事業者への送信と、法令に基づく場合を除いて、開発者は利用者の個人情報を第三者に提供しません。このページに書いた事業者には、米国など日本国外の事業者が含まれます。",
      },
    ],
  },
  {
    id: "requests",
    title: "開示、訂正、削除の請求",
    blocks: [
      {
        type: "text",
        text: "ご自身の情報の開示、訂正、削除を希望する場合は、お問い合わせフォームからご連絡ください。法令に従って対応します。",
      },
    ],
  },
  {
    id: "changes",
    title: "このポリシーの変更",
    blocks: [{ type: "text", text: "内容を変更する場合は、このページでお知らせします。" }],
  },
  {
    id: "contact",
    title: "事業者とお問い合わせ先",
    blocks: [
      {
        type: "text",
        text: "事業者の名称は BeatMist です。運営統括責任者の氏名と所在地は、請求があった場合に遅滞なく開示します。",
      },
      { type: "text", text: "メールアドレス: purocura@gmail.com" },
      { type: "link", link: { label: "お問い合わせフォーム", href: "/#contact" } },
    ],
  },
];

function PrivacyContent() {
  const { t } = useTranslation();

  return (
    <Article
      breadcrumb={[
        { label: "BeatMist", href: "/" },
        { label: t("プライバシーポリシー") },
      ]}
      title="プライバシーポリシー"
      lead="BeatMist の開発者は、デスクトップアプリ BeatMist と公式サイト beatmist.com で、利用者の情報を次のとおり取り扱います。"
      note={<LegalDate label="制定日" />}
      sections={sections}
      back={{ label: "トップページに戻る", href: "/" }}
    />
  );
}

export default function Privacy() {
  return (
    <TranslationProvider>
      <Header />
      <PrivacyContent />
      <Footer />
    </TranslationProvider>
  );
}
