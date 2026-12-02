# 横断幕デザイン＆実寸サイズ感シミュレーター 開発ルール

> [!IMPORTANT]
> スポーツ応援・イベント向け横断幕の React + Vite + Tailwind CSS v4 アプリケーション（GitHub Pages 公開）です。詳細は `.agents/rules/project_rules.md` に従います。

## 運用方針
- **ビルド検証**: 変更後は `npm run build` でビルド成功を確認してからコミット・プッシュすること。
- **機密情報保護**: `.env.local`（`VITE_GEMINI_API_KEY`）を絶対にコミットしないこと。
- **文字コード**: すべてのファイルは UTF-8（BOMなし）で保存すること。
