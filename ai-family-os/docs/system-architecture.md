# AIファミリーOS - システムアーキテクチャ

## 全体構成

```
┌─────────────────────────────────────────────────┐
│                    Client                        │
│         React Native (Expo) + TypeScript         │
│  ┌──────────┐ ┌──────────┐ ┌──────────────────┐ │
│  │  Screens │ │Components│ │   State (Zustand) │ │
│  └────┬─────┘ └──────────┘ └────────┬─────────┘ │
│       │                              │           │
│  ┌────┴──────────────────────────────┴─────────┐ │
│  │              API Client Layer                │ │
│  │         (axios + react-query)                │ │
│  └──────────────────┬──────────────────────────┘ │
└─────────────────────┼───────────────────────────┘
                      │ HTTPS / REST
┌─────────────────────┼───────────────────────────┐
│                     │        Server              │
│  ┌──────────────────┴──────────────────────────┐ │
│  │              API Gateway                     │ │
│  │         Express + TypeScript                 │ │
│  │    (認証・バリデーション・エラーハンドリング)    │ │
│  └──────────────────┬──────────────────────────┘ │
│                     │                            │
│  ┌──────────────────┴──────────────────────────┐ │
│  │            Service Layer                     │ │
│  │  ┌──────┐ ┌──────┐ ┌──────┐ ┌───────────┐  │ │
│  │  │ Auth │ │Family│ │ Task │ │  Calendar  │  │ │
│  │  └──────┘ └──────┘ └──────┘ └───────────┘  │ │
│  │  ┌──────┐ ┌──────┐ ┌──────┐ ┌───────────┐  │ │
│  │  │Letter│ │ Meal │ │ Shop │ │    Chat    │  │ │
│  │  └──────┘ └──────┘ └──────┘ └───────────┘  │ │
│  └──────────────────┬──────────────────────────┘ │
│                     │                            │
│  ┌──────────────────┴──────────────────────────┐ │
│  │           Integration Layer                  │ │
│  │  ┌────────────┐ ┌──────────┐ ┌───────────┐  │ │
│  │  │ AI Provider│ │  Storage │ │  Notifier  │  │ │
│  │  │ (abstract) │ │ (S3互換) │ │ (abstract) │  │ │
│  │  └────────────┘ └──────────┘ └───────────┘  │ │
│  └──────────────────┬──────────────────────────┘ │
│                     │                            │
│  ┌──────────────────┴──────────────────────────┐ │
│  │           Data Access Layer                  │ │
│  │        Prisma ORM + PostgreSQL               │ │
│  └─────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────┘
```

## 技術スタック

### フロントエンド
| 技術 | 用途 | 選定理由 |
|------|------|---------|
| React Native | モバイルアプリ | iOS/Android両対応、エコシステム充実 |
| Expo (SDK 50+) | 開発基盤 | 開発効率、OTAアップデート |
| TypeScript | 型安全 | 型安全性、保守性 |
| Expo Router | ルーティング | ファイルベースルーティング |
| Zustand | 状態管理 | シンプル、軽量 |
| TanStack Query | サーバー状態 | キャッシュ、再フェッチ |
| React Hook Form + Zod | フォーム | バリデーション統合 |
| date-fns | 日付操作 | 軽量、日本語ロケール |
| expo-image-picker | 画像選択 | おたより撮影 |

### バックエンド
| 技術 | 用途 | 選定理由 |
|------|------|---------|
| Node.js | ランタイム | フロントと言語統一 |
| Express | HTTPフレームワーク | 軽量、実績 |
| TypeScript | 型安全 | 型共有 |
| Prisma | ORM | 型安全なDB操作 |
| PostgreSQL | データベース | リレーショナル、JSON対応 |
| Zod | バリデーション | スキーマ共有 |
| jsonwebtoken | 認証 | JWT |
| bcrypt | パスワード | ハッシュ化 |
| multer | ファイルアップロード | おたより画像 |
| winston | ロギング | 構造化ログ |

### 共有 (shared)
| 技術 | 用途 |
|------|------|
| Zod schemas | バリデーションスキーマ共有 |
| TypeScript types | 型定義共有 |
| Constants | 定数共有 |

## レイヤードアーキテクチャ

### フロントエンド層

```
screens/          画面コンポーネント
├── hooks/        画面固有のカスタムフック
components/       再利用可能UIコンポーネント
├── ui/           汎用UIパーツ (Button, Card, Input等)
├── domain/       ドメイン固有コンポーネント
hooks/            共通カスタムフック
api/              APIクライアント
store/            Zustandストア
utils/            ユーティリティ
constants/        定数
types/            型定義
```

### バックエンド層

```
routes/           ルート定義 (薄く保つ)
controllers/      リクエスト/レスポンス処理
services/         ビジネスロジック
repositories/     データアクセス (Prisma)
integrations/     外部サービス連携
├── ai/           AI Provider
├── storage/      ファイルストレージ
├── notification/ 通知
middlewares/      ミドルウェア
validators/       Zodスキーマ
utils/            ユーティリティ
```

## AI Provider 設計

```typescript
// 抽象インターフェース
interface AIProvider {
  analyzeNewsletter(image: Buffer): Promise<NewsletterAnalysis>;
  suggestMeals(context: MealContext): Promise<MealSuggestion[]>;
  chat(messages: ChatMessage[], context: FamilyContext): Promise<string>;
}

// Prompt Builder パターン
interface PromptBuilder<TInput, TOutput> {
  buildPrompt(input: TInput): string;
  parseResponse(raw: string): TOutput;
  validate(output: TOutput): ValidationResult;
}
```

## 認証フロー

```
1. サインアップ: Email + Password → bcryptハッシュ → DB保存 → JWT発行
2. ログイン:    Email + Password → bcrypt照合 → JWT発行
3. API呼出:    JWT → ミドルウェアで検証 → userId抽出 → サービス層へ
4. トークン更新: Refresh Token → 新Access Token発行
```

## エラーハンドリング方針

### バックエンド
- グローバルエラーハンドラーで統一レスポンス形式
- ドメインエラークラスの階層化
- エラーコードによるクライアント側の制御

### フロントエンド
- TanStack Queryのエラーバウンダリ活用
- トースト通知による非破壊的エラー表示
- ネットワークエラー時のリトライUI
- 空状態・ローディング状態の統一コンポーネント
