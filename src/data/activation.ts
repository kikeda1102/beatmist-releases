// 購入完了ページとキーのメールに載せる、アプリの画面の画像。
// アプリの設定画面を作り直したら撮り直す（撮り方は CLAUDE.md の「有効化の手順の画像」）。
// width と height は表示する大きさで、画像の実寸の半分。
export const ACTIVATION_IMAGES = {
  openSettings: { path: "/images/activation/open-settings.png", width: 597, height: 124 },
  activate: { path: "/images/activation/activate.png", width: 508, height: 177 },
} as const;
