import { TranslationProvider, useTranslation } from "../i18n";
import Header from "./Header";
import Footer from "./Footer";
import Article, { type ArticleSection } from "./shared/Article";

const sections: readonly ArticleSection[] = [
  {
    id: "features",
    title: "できること",
    blocks: [
      {
        type: "bullets",
        items: [
          "条件に合う曲を曲の一覧に絞り込みます",
          "タイトルをアーティスト名と曲名に分けるなど、MP3 のタグを書き換えます",
          "音声の形式を変換します",
          "rekordbox のプレイリストに曲を追加したり外したりします。新しいプレイリストも作れます",
          "rekordbox のマイタグを付けたり外したりします。新しいマイタグも作れます",
        ],
      },
      { type: "text", text: "依頼の例です。" },
      {
        type: "bullets",
        items: ["「MP3 の曲を出して」", "「タイトルをアーティスト名と曲名に分けて」", "「AIFF に変換して」"],
      },
    ],
  },
  {
    id: "start",
    title: "使い始める",
    blocks: [
      {
        type: "steps",
        items: [
          "画面の右端にある BeatMist AI のアイコンを押します。",
          "送信する情報と送信先を確認して、「有効にする」を押します。",
          "下の欄に依頼を入力して送信します。",
        ],
      },
      {
        type: "text",
        text: "曲を選んでから依頼すると、選んだ曲が対象になります。曲を選んでいないときは表示している曲が対象です。対象の曲数は入力欄の上に表示されます。",
      },
      {
        type: "text",
        text: "入力欄の上には、対象の曲に当てはまる作業の候補が曲数つきで表示されます。候補を押すと、数えた曲を対象に依頼が送信されます。当てはまる曲がない候補は表示されません。候補の例です。",
      },
      {
        type: "bullets",
        items: [
          "「CDJ-3000 で再生できない 4 曲を AIFF に変換して」（機種と変換先は設定に従います）",
          "「3 曲のタイトルをアーティスト名と曲名に分けて」",
          "「1 曲のタイトルとアーティスト名の前後の空白を取り除いて」",
        ],
      },
    ],
  },
  {
    id: "apply",
    title: "変更を確認して適用する",
    blocks: [
      {
        type: "text",
        text: "ファイルやタグ、プレイリストは「適用」を押すまで変わりません。提案は曲の一覧に表示されます。対象から外す曲はチェックを外してください。タグの新しい値はその場で修正できます。",
      },
      {
        type: "bullets",
        items: [
          "タグを書き換えられるのは MP3 だけです。対象の項目は Title、Artist、アルバム、ジャンル、キー、コメントです",
          "書き換えたタグを rekordbox に反映するには、rekordbox でタグを再読み込みしてください",
          "プレイリストとマイタグの変更は、設定で rekordbox との同期をオンにして、rekordbox を終了してから適用してください",
          "AI が曲のファイル、プレイリストそのもの、マイタグそのものを削除することはありません",
        ],
      },
      {
        type: "text",
        text: "変換では、rekordbox が起動しているときの警告、空き容量の確認、進捗の表示、キャンセルが手動の変換と同じように働きます。",
      },
    ],
  },
  {
    id: "undo",
    title: "元に戻す",
    blocks: [
      {
        type: "text",
        text: "AI のパネルの「変更の履歴」で、適用した変更を元に戻せます。",
      },
      {
        type: "bullets",
        items: [
          "タグ: 書き換えた項目を元の値に戻します。適用のあとに別の変更があった曲は、戻す前に確認します。曲の編集履歴から 1 曲ずつ戻すこともできます",
          "変換: 変換前のファイルに戻します。すでに変換していた曲は、最初の変換の前まで戻ります",
          "プレイリストとマイタグ: 追加や削除を取り消します。AI が作ったプレイリストとマイタグは残ります。取り消すときも、rekordbox との同期をオンにして rekordbox を終了してください",
        ],
      },
      { type: "text", text: "次の場合は元に戻せません。" },
      {
        type: "bullets",
        items: [
          "タグ: 曲を移動した場合や、ファイルが見つからない場合",
          "タグ: 変換や修復などで音声が変わった場合（変換や修復を元に戻すと、タグも戻せます）",
          "タグ: 設定の「バックアップ」で編集履歴を削除した場合",
          "変換: 変換のバックアップを削除した場合や、バックアップの保存先が見つからない場合",
        ],
      },
    ],
  },
  {
    id: "models",
    title: "モデルを選ぶ",
    blocks: [
      {
        type: "bullets",
        items: [
          "Claude Haiku 5.5（標準）: 最初に選ばれているモデルです。普通の依頼 1 回でおよそ 1 クレジットを使います",
          "Claude Sonnet 5.5（上位モデル）: 普通の依頼 1 回で約 14 クレジットを使います",
        ],
      },
      {
        type: "text",
        text: "どちらも Anthropic のモデルです。入力欄の下で切り替えます。切り替えると新しい会話になります。",
      },
    ],
  },
  {
    id: "credits",
    title: "使える量",
    blocks: [
      {
        type: "text",
        text: "使える量はクレジットで数えます。毎月 1 日（日本時間）に 500 クレジットが付与され、残りは AI のパネルの上に表示されます。年額の Pro でも毎月付与されます。",
      },
      {
        type: "bullets",
        items: [
          "使う量は、依頼の内容と選んだモデルによって変わります",
          "応答を受け取れなかった場合も、クレジットを使うことがあります",
          "使わなかったクレジットは翌月に繰り越されません",
          "追加で購入することはできません",
          "1 日に呼び出せる回数にも上限があります",
        ],
      },
    ],
  },
  {
    id: "plans",
    title: "使えるプラン",
    blocks: [
      {
        type: "text",
        text: "月額・年額の Pro でご利用いただけます。買い切りの Pro ライセンスには BeatMist AI は含まれません。",
      },
      {
        type: "text",
        text: "買い切りの Pro ライセンスを使っているアプリで月額・年額のキーに替えるには、設定の「ライセンス」で「ライセンスキーを変更」を選びます。月額・年額の期間が終わると、元の買い切りのライセンスに戻ります。",
      },
    ],
  },
  {
    id: "data",
    title: "送信する情報と送信しない情報",
    blocks: [
      { type: "text", text: "依頼の内容に応じて、次の情報を送信します。" },
      {
        type: "bullets",
        items: [
          "依頼の文と会話",
          "曲の Title、Artist、アルバム、ジャンル、コメント、BPM、キー、長さ、形式、ビットレート、サンプルレート、ビット深度、追加した日時、変換済みかどうか",
          "Title がない曲のファイル名（拡張子とフォルダの名前は含みません）",
          "診断の結果、プレイリストとマイタグの名前、CDJ の機種",
          "ライセンスの確認に使う情報（ライセンスキー、有効期限、購入を識別する ID）",
        ],
      },
      { type: "text", text: "次の情報は送信しません。" },
      {
        type: "bullets",
        items: ["音源と波形", "ファイルのパスとフォルダ名", "rekordbox のデータベース"],
      },
      {
        type: "text",
        text: "送信先は BeatMist の中継サーバー（Cloudflare）と Anthropic（米国）です。中継サーバーは依頼と回答の本文を保存しません。ライセンスの確認に使う情報は中継サーバーで確かめ、Anthropic には渡しません。",
      },
      { type: "link", link: { label: "プライバシーポリシー", href: "/privacy#ai" } },
    ],
  },
  {
    id: "disable",
    title: "使うのをやめる",
    blocks: [
      { type: "text", text: "設定の「AI」で「無効にする」を押すと、送信を止めて会話を消します。" },
    ],
  },
  {
    id: "troubleshooting",
    title: "うまくいかないとき",
    blocks: [
      {
        type: "bullets",
        items: [
          "インターネットに接続できないとき: 接続を確認してから、もう一度送信してください",
          "ライセンスを確認できないとき: 設定の「ライセンス」を確認してください",
          "クレジットを使い切ったとき: 次の 1 日（日本時間）の付与をお待ちください",
          "1 日の上限に達したとき: 日本時間の 0 時を過ぎてから、もう一度送信してください",
          "応答を受け取れないとき: 時間をおいてから、もう一度送信してください",
          "会話が長くなったとき: 新しい会話を始めてください",
        ],
      },
    ],
  },
  {
    id: "accuracy",
    title: "回答の正確さについて",
    blocks: [
      {
        type: "text",
        text: "AI の回答や提案には誤りがある場合があります。適用する前に内容を確認してください。",
      },
    ],
  },
];

function AiHelpContent() {
  const { t } = useTranslation();

  return (
    <Article
      breadcrumb={[
        { label: "BeatMist", href: "/" },
        { label: t("ドキュメント"), href: "/docs" },
        { label: "BeatMist AI" },
      ]}
      title="BeatMist AI"
      lead="BeatMist AI は文章で依頼して曲を整理する機能です。月額・年額の Pro でご利用いただけます。使うかどうかはご自身で選べます。有効にするまで曲の情報は送信されません。"
      sections={sections}
      back={{ label: "ドキュメント一覧に戻る", href: "/docs" }}
    />
  );
}

export default function AiHelp() {
  return (
    <TranslationProvider>
      <Header />
      <AiHelpContent />
      <Footer />
    </TranslationProvider>
  );
}
