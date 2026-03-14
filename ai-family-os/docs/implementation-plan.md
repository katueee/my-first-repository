# AIファミリーOS - 実装計画

## ディレクトリ構成

```
ai-family-os/
├── docs/                          # 設計ドキュメント
├── shared/                        # 共有型定義・スキーマ
│   ├── src/
│   │   ├── types/                 # 型定義
│   │   │   ├── auth.ts
│   │   │   ├── family.ts
│   │   │   ├── calendar.ts
│   │   │   ├── task.ts
│   │   │   ├── newsletter.ts
│   │   │   ├── meal.ts
│   │   │   ├── shopping.ts
│   │   │   ├── notification.ts
│   │   │   ├── chat.ts
│   │   │   ├── ai.ts
│   │   │   └── index.ts
│   │   ├── schemas/               # Zodスキーマ
│   │   │   ├── auth.ts
│   │   │   ├── family.ts
│   │   │   ├── calendar.ts
│   │   │   ├── task.ts
│   │   │   ├── newsletter.ts
│   │   │   ├── meal.ts
│   │   │   ├── shopping.ts
│   │   │   └── index.ts
│   │   ├── constants/             # 定数
│   │   │   ├── enums.ts
│   │   │   └── index.ts
│   │   └── index.ts
│   ├── package.json
│   └── tsconfig.json
│
├── backend/                       # バックエンド
│   ├── src/
│   │   ├── index.ts               # エントリーポイント
│   │   ├── app.ts                 # Express設定
│   │   ├── routes/                # ルート定義
│   │   │   ├── auth.ts
│   │   │   ├── families.ts
│   │   │   ├── events.ts
│   │   │   ├── tasks.ts
│   │   │   ├── newsletters.ts
│   │   │   ├── meals.ts
│   │   │   ├── shopping.ts
│   │   │   ├── notifications.ts
│   │   │   ├── chat.ts
│   │   │   └── index.ts
│   │   ├── controllers/           # コントローラー
│   │   ├── services/              # ビジネスロジック
│   │   ├── middlewares/           # ミドルウェア
│   │   │   ├── auth.ts
│   │   │   ├── familyAccess.ts
│   │   │   ├── errorHandler.ts
│   │   │   └── validate.ts
│   │   ├── integrations/          # 外部連携
│   │   │   ├── ai/
│   │   │   │   ├── provider.ts    # インターフェース
│   │   │   │   ├── mock.ts        # モック実装
│   │   │   │   ├── prompts/       # プロンプトテンプレート
│   │   │   │   └── parsers/       # レスポンスパーサー
│   │   │   ├── storage/
│   │   │   │   ├── provider.ts
│   │   │   │   └── local.ts
│   │   │   └── notification/
│   │   │       ├── provider.ts
│   │   │       └── inapp.ts
│   │   ├── utils/
│   │   │   ├── errors.ts
│   │   │   └── logger.ts
│   │   └── config/
│   │       └── index.ts
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── seed.ts
│   │   └── migrations/
│   ├── uploads/                   # アップロードファイル (MVP)
│   ├── package.json
│   └── tsconfig.json
│
├── mobile/                        # React Native (Expo)
│   ├── app/                       # Expo Router
│   │   ├── (auth)/                # 認証画面
│   │   │   ├── login.tsx
│   │   │   └── signup.tsx
│   │   ├── (onboarding)/          # オンボーディング
│   │   │   ├── family.tsx
│   │   │   └── members.tsx
│   │   ├── (tabs)/                # メインタブ
│   │   │   ├── index.tsx          # ホーム
│   │   │   ├── calendar.tsx
│   │   │   ├── tasks.tsx
│   │   │   ├── newsletters.tsx
│   │   │   └── more.tsx
│   │   ├── calendar/
│   │   │   ├── [eventId].tsx
│   │   │   └── new.tsx
│   │   ├── tasks/
│   │   │   ├── [taskId].tsx
│   │   │   └── new.tsx
│   │   ├── newsletters/
│   │   │   ├── [id].tsx
│   │   │   └── [id]/review.tsx
│   │   ├── meals/
│   │   │   └── index.tsx
│   │   ├── shopping/
│   │   │   └── index.tsx
│   │   ├── chat/
│   │   │   └── index.tsx
│   │   ├── notifications/
│   │   │   └── index.tsx
│   │   ├── settings/
│   │   │   ├── index.tsx
│   │   │   ├── family.tsx
│   │   │   └── profile.tsx
│   │   └── _layout.tsx
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/                # 汎用UIコンポーネント
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Card.tsx
│   │   │   │   ├── Input.tsx
│   │   │   │   ├── Badge.tsx
│   │   │   │   ├── Avatar.tsx
│   │   │   │   ├── EmptyState.tsx
│   │   │   │   ├── LoadingState.tsx
│   │   │   │   ├── ErrorState.tsx
│   │   │   │   └── Toast.tsx
│   │   │   └── domain/            # ドメインコンポーネント
│   │   │       ├── EventCard.tsx
│   │   │       ├── TaskItem.tsx
│   │   │       ├── NewsletterCard.tsx
│   │   │       ├── MealCard.tsx
│   │   │       ├── ShoppingItem.tsx
│   │   │       ├── MemberAvatar.tsx
│   │   │       └── NotificationItem.tsx
│   │   ├── hooks/                 # カスタムフック
│   │   ├── api/                   # APIクライアント
│   │   │   ├── client.ts
│   │   │   ├── auth.ts
│   │   │   ├── families.ts
│   │   │   ├── events.ts
│   │   │   ├── tasks.ts
│   │   │   ├── newsletters.ts
│   │   │   ├── meals.ts
│   │   │   ├── shopping.ts
│   │   │   ├── notifications.ts
│   │   │   └── chat.ts
│   │   ├── store/                 # Zustand
│   │   │   ├── authStore.ts
│   │   │   └── familyStore.ts
│   │   ├── theme/                 # テーマ定義
│   │   │   ├── colors.ts
│   │   │   ├── spacing.ts
│   │   │   ├── typography.ts
│   │   │   └── index.ts
│   │   ├── utils/
│   │   └── constants/
│   ├── assets/
│   ├── app.json
│   ├── package.json
│   └── tsconfig.json
│
├── package.json                   # ワークスペース定義
├── tsconfig.base.json             # 共通TypeScript設定
└── README.md
```

## 実装フェーズ

### Phase 1: 基盤構築
1. monorepo セットアップ (npm workspaces)
2. 共有型定義・Zodスキーマ作成
3. バックエンド基盤 (Express + Prisma + PostgreSQL)
4. 認証 (signup/login/JWT)
5. 家族作成・メンバー管理
6. Expo プロジェクト初期化
7. テーマ・UIコンポーネント基盤

### Phase 2: コア機能
8. カレンダーAPI + UI
9. タスクAPI + UI
10. おたよりアップロードAPI + UI
11. ホーム画面 (今日のサマリー)

### Phase 3: AI機能
12. AI Provider インターフェース + モック実装
13. おたより解析 + 確認UI
14. 献立提案 + UI
15. 買い物リスト + UI
16. AIチャット + UI

### Phase 4: 仕上げ
17. 通知システム
18. 設定画面
19. シードデータ
20. README・ドキュメント整備

## 環境変数

```env
# Backend
DATABASE_URL=postgresql://user:password@localhost:5432/ai_family_os
JWT_SECRET=your-jwt-secret
JWT_REFRESH_SECRET=your-refresh-secret
PORT=3000
NODE_ENV=development
UPLOAD_DIR=./uploads

# AI Provider (将来)
AI_PROVIDER=mock
OPENAI_API_KEY=
CLAUDE_API_KEY=

# Storage (将来)
STORAGE_PROVIDER=local
AWS_S3_BUCKET=
AWS_REGION=

# Mobile
EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1
```
