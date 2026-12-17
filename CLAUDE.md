# CLAUDE.md

## 料金の文章

- LP では、短期の契約を勧める言い方をしない（例:「必要な月だけ契約できます」）。理由: 1 か月だけ契約して解約する人が増えるおそれがあるため。料金の設計では、年額を併売して長く使う人が選びやすくすることで、この問題を抑える方針にしている（beatmist リポジトリの `docs/pricing.md`）

## 有効化の手順の画像

購入完了ページとキーのメールは、`public/images/activation/` の 2 枚のアプリの画面を使う。大きさは `src/data/activation.ts` に書いてある。アプリの設定画面を作り直したら（作り直す予定がある）、撮り直して差し替える。

- `open-settings.png`: 画面の右上の歯車のボタンを赤枠で示したもの
- `activate.png`: 設定の「ライセンス」の欄に見本のキーを入れて、「有効化」のボタンを赤枠で示したもの
- 撮るときは、beatmist リポジトリの E2E の仕組み（`e2e/fixtures.ts`）でアプリを起動し、本物のデータは使わない
- ファイル名を変えなければ、LP のコードは変えずに差し替えられる。大きさが変わったら `src/data/activation.ts` も直す
- 配信済みのメールも同じ URL の画像を読むので、差し替えると過去のメールの画像も新しくなる
- 手順の文は `src/components/Success.tsx`、`src/i18n/translations/en.ts`、`functions/lib/licenseEmail.ts` にある。画面のボタンの名前が変わったら合わせて直す
