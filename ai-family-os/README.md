# AI Family OS (AIファミリーOS)

**共働き子育て世帯向け 家庭運営支援アプリ**

家族の予定・タスク・学校/園のおたより・持ち物・提出物・献立・買い物・通知を統合し、AIが整理・提案・リマインドすることで、家庭の見えないマネジメント負荷を下げます。

## 技術スタック

| レイヤー | 技術 |
|---------|------|
| モバイル | React Native (Expo) + TypeScript |
| バックエンド | Express + TypeScript + Prisma |
| データベース | PostgreSQL |
| 状態管理 | Zustand |
| バリデーション | Zod (フロント・バック共有) |
| AI | 抽象化レイヤー (MVP: モック / 将来: OpenAI, Claude等) |

## プロジェクト構成

```
ai-family-os/
├── docs/          設計ドキュメント
├── shared/        共有型定義・Zodスキーマ・定数
├── backend/       Express API サーバー
│   ├── src/
│   │   ├── routes/         ルート定義
│   │   ├── services/       ビジネスロジック
│   │   ├── middlewares/    認証・バリデーション・エラーハンドリング
│   │   └── integrations/   AI / ストレージ / 通知 (差し替え可能)
│   └── prisma/             スキーマ・マイグレーション・シードデータ
├── mobile/        React Native (Expo Router)
│   ├── app/               画面 (ファイルベースルーティング)
│   └── src/
│       ├── components/    UIコンポーネント (ui/ + domain/)
│       ├── api/           APIクライアント
│       ├── store/         Zustandストア
│       └── theme/         カラー・スペーシング・タイポグラフィ
└── package.json           npm workspaces
```

## 起動方法

### 前提条件
- Node.js 18+
- PostgreSQL 14+
- npm 9+

### 1. 依存関係のインストール

```bash
cd ai-family-os
npm install
```

### 2. 環境変数の設定

```bash
cp backend/.env.example backend/.env
# backend/.env を編集して DATABASE_URL を設定
```

### 3. データベースの準備

```bash
cd backend
npx prisma migrate dev --name init
npx prisma generate
npm run db:seed
```

### 4. バックエンドの起動

```bash
npm run backend:dev
# http://localhost:3000 で起動
```

### 5. モバイルアプリの起動

```bash
npm run mobile:start
# Expo DevTools が起動
```

## 環境変数一覧

| 変数名 | 説明 | デフォルト |
|--------|------|-----------|
| `DATABASE_URL` | PostgreSQL 接続文字列 | - |
| `JWT_SECRET` | JWT署名用シークレット | dev用デフォルト値あり |
| `JWT_REFRESH_SECRET` | リフレッシュトークン用シークレット | dev用デフォルト値あり |
| `PORT` | APIサーバーポート | 3000 |
| `NODE_ENV` | 実行環境 | development |
| `UPLOAD_DIR` | ファイルアップロード先 | ./uploads |
| `AI_PROVIDER` | AIプロバイダー | mock |
| `EXPO_PUBLIC_API_URL` | APIベースURL (モバイル) | http://localhost:3000/api/v1 |

## テストアカウント

| 役割 | メール | パスワード |
|------|--------|-----------|
| ママ (田中 美咲) | misaki@example.com | password123 |
| パパ (田中 健太) | kenta@example.com | password123 |

## MVP機能一覧

### 実装済み
- [x] 認証 (サインアップ / ログイン / JWT)
- [x] 家族作成・メンバー管理
- [x] 家族共有カレンダー (月表示)
- [x] タスク管理 (作成・完了・フィルタ)
- [x] おたよりアップロード
- [x] AI解析 (モック: おたより → イベント/持ち物/締切抽出)
- [x] 解析結果確認UI
- [x] 献立提案 (モック)
- [x] 買い物リスト (チェックオフ)
- [x] アプリ内通知
- [x] AIチャットアシスタント (モック)
- [x] ホーム画面 (今日のサマリー)

### モック/仮実装の範囲

| 機能 | 実装状態 | 説明 |
|------|---------|------|
| AI おたより解析 | モック | 固定の解析結果を返す。AI Provider差し替えで本番化可能 |
| AI 献立提案 | モック | 固定の提案セットを返す。同上 |
| AI チャット | モック | キーワードマッチの定型応答。同上 |
| ファイルストレージ | ローカル | サーバーローカルに保存。S3差し替え可能 |
| 通知 | アプリ内のみ | プッシュ通知は将来実装 |
| 画面遷移 | サンプルデータ | 一部の画面はAPIと未接続のサンプルデータ表示 |

## 設計ドキュメント

| ドキュメント | 内容 |
|-------------|------|
| [docs/product-overview.md](docs/product-overview.md) | プロダクト概要 |
| [docs/personas.md](docs/personas.md) | ペルソナ定義 |
| [docs/mvp-scope.md](docs/mvp-scope.md) | MVPスコープ定義 |
| [docs/system-architecture.md](docs/system-architecture.md) | システムアーキテクチャ |
| [docs/data-model.md](docs/data-model.md) | データモデル設計 |
| [docs/api-spec.md](docs/api-spec.md) | API仕様 |
| [docs/screens-and-user-flow.md](docs/screens-and-user-flow.md) | 画面一覧とユーザーフロー |
| [docs/integration-strategy.md](docs/integration-strategy.md) | 外部連携戦略 |
| [docs/security-and-privacy.md](docs/security-and-privacy.md) | セキュリティ・プライバシー |
| [docs/implementation-plan.md](docs/implementation-plan.md) | 実装計画 |

## 本番化に向けた追加対応

### 高優先度
1. **実AI Provider実装**: OpenAI / Claude APIによるおたより解析・献立提案・チャット
2. **プッシュ通知**: FCM/APNs による通知
3. **外部カレンダー連携**: Google Calendar / Apple Calendar 同期
4. **LINE連携**: LINEログイン / LINE Messaging API
5. **画像OCR**: おたより画像のテキスト認識
6. **セキュリティ強化**: HTTPS強制、レート制限、2段階認証

### 中優先度
7. **テスト**: ユニットテスト、E2Eテスト
8. **パフォーマンス**: クエリ最適化、キャッシュ戦略
9. **アクセシビリティ**: スクリーンリーダー対応
10. **多言語対応**: i18n基盤
11. **ダークモード**: テーマ切替

### 低優先度
12. **家計管理連携**: 買い物データからの支出管理
13. **地域情報**: 子育てイベント情報
14. **マルチ家族**: 祖父母家族との連携
15. **ウィジェット**: ホーム画面ウィジェット

## ライセンス

Private - All Rights Reserved
