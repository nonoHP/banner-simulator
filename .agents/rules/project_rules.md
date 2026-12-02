---
trigger: always_on
description: "横断幕シミュレーター プロジェクト固有の開発規約"
---

# 横断幕シミュレーター 開発規約

## 1. 技術スタック・構成
- React 19 / Vite / Tailwind CSS v4 / Lucide React / Gemini API
- 公開先: GitHub Pages (`https://nonohp.github.io/banner-simulator/`)

## 2. 変更時の確認事項
- UI・キャンバス・エクスポート機能を変更した際は `npm run build` がエラーなく通ることを確認する。
- `.env.local` や API キーを含むファイルは Git に含めない（テンプレートは `.env.example` のみ）。
- 一時ファイルはプロジェクト直下に置かず、必要なら `tmp/` を使用する。
