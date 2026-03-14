# AIファミリーOS - API設計

## 基本仕様

- **ベースURL**: `/api/v1`
- **認証**: Bearer Token (JWT)
- **Content-Type**: `application/json` (ファイルアップロードのみ `multipart/form-data`)
- **エラーレスポンス形式**:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message",
    "details": {}
  }
}
```

## 認証 API

### POST /api/v1/auth/signup
新規ユーザー登録

**Request:**
```json
{
  "email": "misaki@example.com",
  "password": "securePassword123",
  "displayName": "田中 美咲"
}
```

**Response (201):**
```json
{
  "user": { "id": "uuid", "email": "...", "displayName": "..." },
  "token": { "accessToken": "jwt...", "refreshToken": "jwt..." }
}
```

### POST /api/v1/auth/login
ログイン

### POST /api/v1/auth/refresh
トークン更新

### GET /api/v1/auth/me
ログインユーザー情報取得

---

## 家族 API

### POST /api/v1/families
家族グループ作成

**Request:**
```json
{
  "name": "田中家"
}
```

### GET /api/v1/families/:familyId
家族情報取得

### POST /api/v1/families/:familyId/members
家族メンバー追加

**Request:**
```json
{
  "name": "太郎",
  "role": "CHILD",
  "birthDate": "2020-04-15",
  "schoolType": "NURSERY",
  "schoolName": "ひまわり保育園",
  "grade": "年中",
  "color": "#4ECDC4"
}
```

### GET /api/v1/families/:familyId/members
家族メンバー一覧

### PUT /api/v1/families/:familyId/members/:memberId
家族メンバー更新

### DELETE /api/v1/families/:familyId/members/:memberId
家族メンバー削除

### POST /api/v1/families/join
招待コードで家族に参加

**Request:**
```json
{
  "inviteCode": "ABC123"
}
```

---

## カレンダー API

### GET /api/v1/families/:familyId/events
イベント一覧取得

**Query Parameters:**
| パラメータ | 型 | 説明 |
|-----------|-----|------|
| startDate | ISO8601 | 取得開始日 |
| endDate | ISO8601 | 取得終了日 |
| memberId | UUID | メンバー絞り込み |
| category | string | カテゴリ絞り込み |

### POST /api/v1/families/:familyId/events
イベント作成

**Request:**
```json
{
  "title": "運動会",
  "startDate": "2026-10-05T09:00:00+09:00",
  "endDate": "2026-10-05T15:00:00+09:00",
  "isAllDay": false,
  "category": "SCHOOL_EVENT",
  "relatedMemberId": "uuid",
  "items": ["お弁当", "水筒", "レジャーシート", "着替え"],
  "description": "雨天の場合は6日に延期"
}
```

### PUT /api/v1/families/:familyId/events/:eventId
イベント更新

### DELETE /api/v1/families/:familyId/events/:eventId
イベント削除

---

## タスク API

### GET /api/v1/families/:familyId/tasks
タスク一覧取得

**Query Parameters:**
| パラメータ | 型 | 説明 |
|-----------|-----|------|
| status | string | ステータス絞り込み |
| assigneeId | UUID | 担当者絞り込み |
| category | string | カテゴリ絞り込み |
| dueDate | ISO8601 | 期限日絞り込み |

### POST /api/v1/families/:familyId/tasks
タスク作成

### PUT /api/v1/families/:familyId/tasks/:taskId
タスク更新

### PATCH /api/v1/families/:familyId/tasks/:taskId/status
タスクステータス変更

**Request:**
```json
{
  "status": "DONE"
}
```

### DELETE /api/v1/families/:familyId/tasks/:taskId
タスク削除

---

## おたより API

### POST /api/v1/families/:familyId/newsletters
おたよりアップロード

**Content-Type: multipart/form-data**

| フィールド | 型 | 説明 |
|-----------|-----|------|
| image | File | おたより画像 |
| title | string | タイトル (任意) |
| relatedMemberId | UUID | 関連する子ども (任意) |

**Response (201):**
```json
{
  "id": "uuid",
  "imageUrl": "...",
  "status": "UPLOADED"
}
```

### GET /api/v1/families/:familyId/newsletters
おたより一覧

### GET /api/v1/families/:familyId/newsletters/:newsletterId
おたより詳細 (解析結果含む)

### POST /api/v1/families/:familyId/newsletters/:newsletterId/analyze
おたよりAI解析実行

**Response (200):**
```json
{
  "status": "ANALYZED",
  "extractions": [
    {
      "id": "uuid",
      "type": "EVENT",
      "content": {
        "title": "遠足",
        "date": "2026-05-15",
        "description": "近くの公園に遠足に行きます"
      },
      "confidence": 0.95,
      "isConfirmed": false
    },
    {
      "id": "uuid",
      "type": "ITEM",
      "content": {
        "items": ["お弁当", "水筒", "リュック", "レジャーシート"],
        "eventTitle": "遠足",
        "date": "2026-05-15"
      },
      "confidence": 0.90,
      "isConfirmed": false
    }
  ]
}
```

### PUT /api/v1/families/:familyId/newsletters/:newsletterId/extractions/:extractionId/confirm
解析結果の確認・カレンダー登録

**Request:**
```json
{
  "isConfirmed": true,
  "modifications": {
    "title": "修正後のタイトル"
  },
  "registerToCalendar": true
}
```

---

## 献立 API

### GET /api/v1/families/:familyId/meals
献立一覧

**Query Parameters:**
| パラメータ | 型 | 説明 |
|-----------|-----|------|
| startDate | DATE | 開始日 |
| endDate | DATE | 終了日 |

### POST /api/v1/families/:familyId/meals/suggest
AI献立提案

**Request:**
```json
{
  "date": "2026-03-15",
  "mealType": "DINNER",
  "preferences": {
    "excludeIngredients": ["エビ"],
    "style": "和食"
  }
}
```

### POST /api/v1/families/:familyId/meals
献立登録

### PUT /api/v1/families/:familyId/meals/:mealPlanId
献立更新

---

## 買い物リスト API

### GET /api/v1/families/:familyId/shopping-lists
買い物リスト一覧

### POST /api/v1/families/:familyId/shopping-lists
買い物リスト作成

### POST /api/v1/families/:familyId/shopping-lists/generate
献立から買い物リスト自動生成

**Request:**
```json
{
  "startDate": "2026-03-15",
  "endDate": "2026-03-21",
  "name": "今週の買い物"
}
```

### POST /api/v1/families/:familyId/shopping-lists/:listId/items
アイテム追加

### PATCH /api/v1/families/:familyId/shopping-lists/:listId/items/:itemId
アイテム更新 (チェック等)

### DELETE /api/v1/families/:familyId/shopping-lists/:listId/items/:itemId
アイテム削除

---

## 通知 API

### GET /api/v1/notifications
通知一覧

**Query Parameters:**
| パラメータ | 型 | 説明 |
|-----------|-----|------|
| isRead | boolean | 既読/未読 |
| limit | number | 取得件数 |
| offset | number | オフセット |

### PATCH /api/v1/notifications/:notificationId/read
通知既読化

### PATCH /api/v1/notifications/read-all
全件既読化

---

## AIチャット API

### GET /api/v1/families/:familyId/chat/sessions
チャットセッション一覧

### POST /api/v1/families/:familyId/chat/sessions
新規セッション作成

### GET /api/v1/families/:familyId/chat/sessions/:sessionId/messages
メッセージ一覧

### POST /api/v1/families/:familyId/chat/sessions/:sessionId/messages
メッセージ送信

**Request:**
```json
{
  "content": "明日の持ち物を教えて"
}
```

**Response (200):**
```json
{
  "userMessage": { "id": "uuid", "role": "USER", "content": "..." },
  "assistantMessage": { "id": "uuid", "role": "ASSISTANT", "content": "明日は遠足ですね！持ち物は..." }
}
```
