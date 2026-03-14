# AIファミリーOS - 外部連携戦略

## 設計原則

すべての外部連携は **Integration Layer** を通じて抽象化し、以下を実現する:

1. **Provider差し替え可能**: インターフェースを定義し、実装を差し替え可能にする
2. **フォールバック対応**: 外部サービス障害時にも基本機能が動作する
3. **段階的導入**: MVP → Phase 2 → Phase 3 と段階的に連携先を追加

## AI Provider

### アーキテクチャ

```
AIService (ビジネスロジック)
    │
    ▼
AIProvider (インターフェース)
    │
    ├── MockAIProvider        ← MVP (固定レスポンス)
    ├── OpenAIProvider        ← 将来
    ├── ClaudeProvider        ← 将来
    └── GoogleAIProvider      ← 将来

PromptBuilder (プロンプト構築)
    │
    ├── NewsletterPromptBuilder
    ├── MealPromptBuilder
    └── ChatPromptBuilder

ResponseParser (レスポンス解析)
    │
    ├── NewsletterParser
    ├── MealParser
    └── ChatParser

ResponseValidator (結果検証)
    │
    ├── NewsletterValidator
    └── MealValidator
```

### インターフェース定義

```typescript
interface AIProvider {
  name: string;

  // おたより解析
  analyzeNewsletter(params: {
    imageBase64: string;
    context: { childName: string; schoolType: string };
  }): Promise<NewsletterAnalysisResult>;

  // 献立提案
  suggestMeal(params: {
    date: string;
    mealType: MealType;
    familySize: number;
    preferences: MealPreferences;
  }): Promise<MealSuggestion[]>;

  // チャット
  chat(params: {
    messages: ChatMessage[];
    familyContext: FamilyContext;
  }): Promise<string>;
}
```

### モックプロバイダー (MVP)

- **おたより解析**: 画像を受け取り、固定の解析結果JSON を返す
- **献立提案**: 季節と曜日に応じた固定の献立セットを返す
- **チャット**: キーワードマッチで定型応答を返す

## ファイルストレージ

### アーキテクチャ

```
StorageProvider (インターフェース)
    │
    ├── LocalStorageProvider   ← MVP (ローカルファイル保存)
    ├── S3StorageProvider      ← 将来 (AWS S3)
    └── GCSStorageProvider     ← 将来 (Google Cloud Storage)
```

### MVP実装
- サーバーローカルの `uploads/` ディレクトリに保存
- 静的ファイルとしてExpressから配信

## 通知

### アーキテクチャ

```
NotificationService
    │
    ├── InAppNotifier          ← MVP (DB保存 + ポーリング)
    ├── PushNotifier           ← 将来 (FCM/APNs)
    └── LineNotifier           ← 将来 (LINE Messaging API)
```

### MVP実装
- Notificationテーブルに保存
- クライアントがポーリングで取得 (30秒間隔)
- 将来: WebSocket → プッシュ通知

## 外部カレンダー連携 (将来)

### Google Calendar
- OAuth 2.0 による認証
- Calendar API による同期
- 双方向同期 (Webhook による変更検知)

### Apple Calendar
- CalDAV プロトコル
- EventKit (iOS native)

## LINE連携 (将来)

### LINE Login
- OAuth 2.0 ソーシャルログイン
- プロフィール情報取得

### LINE Messaging API
- リマインド通知送信
- リッチメニュー対応
- グループへの通知

## 連携ロードマップ

| フェーズ | 連携先 | 優先度 |
|---------|--------|--------|
| MVP | Mock AI, Local Storage, InApp通知 | - |
| Phase 2 | OpenAI/Claude API, S3, Push通知 | 高 |
| Phase 3 | Google Calendar, LINE Login | 高 |
| Phase 4 | LINE Messaging, Apple Calendar | 中 |
| Phase 5 | 家計簿連携, ネットスーパー | 低 |
