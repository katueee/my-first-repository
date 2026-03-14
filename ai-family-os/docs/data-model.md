# AIファミリーOS - データモデル設計

## ER図 (概要)

```
User ─┬─< FamilyMember >─ Family
      │                      │
      │                      ├──< CalendarEvent
      │                      ├──< Task
      │                      ├──< Newsletter
      │                      │      └──< NewsletterExtraction
      │                      ├──< MealPlan
      │                      │      └──< MealPlanItem
      │                      ├──< ShoppingList
      │                      │      └──< ShoppingItem
      │                      ├──< Notification
      │                      └──< ChatSession
      │                             └──< ChatMessage
      │
      └──< Child (家族メンバーのうち子ども)
```

## テーブル定義

### User (ユーザー)

| カラム | 型 | 制約 | 説明 |
|--------|-----|------|------|
| id | UUID | PK | ユーザーID |
| email | VARCHAR(255) | UNIQUE, NOT NULL | メールアドレス |
| passwordHash | VARCHAR(255) | NOT NULL | パスワードハッシュ |
| displayName | VARCHAR(100) | NOT NULL | 表示名 |
| avatarUrl | VARCHAR(500) | NULLABLE | アバター画像URL |
| createdAt | TIMESTAMP | NOT NULL | 作成日時 |
| updatedAt | TIMESTAMP | NOT NULL | 更新日時 |

### Family (家族グループ)

| カラム | 型 | 制約 | 説明 |
|--------|-----|------|------|
| id | UUID | PK | 家族ID |
| name | VARCHAR(100) | NOT NULL | 家族名 (例: 田中家) |
| inviteCode | VARCHAR(20) | UNIQUE, NOT NULL | 招待コード |
| createdAt | TIMESTAMP | NOT NULL | 作成日時 |
| updatedAt | TIMESTAMP | NOT NULL | 更新日時 |

### FamilyMember (家族メンバー)

| カラム | 型 | 制約 | 説明 |
|--------|-----|------|------|
| id | UUID | PK | メンバーID |
| familyId | UUID | FK → Family | 家族ID |
| userId | UUID | FK → User, NULLABLE | ユーザーID (子どもはNULL) |
| name | VARCHAR(100) | NOT NULL | 名前 |
| role | ENUM | NOT NULL | 役割 (PARENT, CHILD) |
| birthDate | DATE | NULLABLE | 生年月日 |
| schoolType | ENUM | NULLABLE | 園/学校種別 |
| schoolName | VARCHAR(200) | NULLABLE | 園/学校名 |
| grade | VARCHAR(50) | NULLABLE | 学年/クラス |
| color | VARCHAR(7) | NOT NULL | テーマカラー (#HEX) |
| createdAt | TIMESTAMP | NOT NULL | 作成日時 |
| updatedAt | TIMESTAMP | NOT NULL | 更新日時 |

schoolType: `NURSERY` (保育園), `KINDERGARTEN` (幼稚園), `ELEMENTARY` (小学校), `NONE`

### CalendarEvent (カレンダーイベント)

| カラム | 型 | 制約 | 説明 |
|--------|-----|------|------|
| id | UUID | PK | イベントID |
| familyId | UUID | FK → Family | 家族ID |
| title | VARCHAR(200) | NOT NULL | イベント名 |
| description | TEXT | NULLABLE | 説明 |
| startDate | TIMESTAMP | NOT NULL | 開始日時 |
| endDate | TIMESTAMP | NULLABLE | 終了日時 |
| isAllDay | BOOLEAN | DEFAULT false | 終日イベント |
| category | ENUM | NOT NULL | カテゴリ |
| relatedMemberId | UUID | FK → FamilyMember, NULLABLE | 関連メンバー |
| sourceNewsletterId | UUID | FK → Newsletter, NULLABLE | 元のおたより |
| items | JSONB | NULLABLE | 持ち物リスト |
| recurrence | JSONB | NULLABLE | 繰り返し設定 |
| createdBy | UUID | FK → User | 作成者 |
| createdAt | TIMESTAMP | NOT NULL | 作成日時 |
| updatedAt | TIMESTAMP | NOT NULL | 更新日時 |

category: `SCHOOL_EVENT` (学校行事), `FAMILY` (家族), `MEDICAL` (通院), `DEADLINE` (提出期限), `PICKUP` (送迎), `OTHER`

### Task (タスク)

| カラム | 型 | 制約 | 説明 |
|--------|-----|------|------|
| id | UUID | PK | タスクID |
| familyId | UUID | FK → Family | 家族ID |
| title | VARCHAR(200) | NOT NULL | タスク名 |
| description | TEXT | NULLABLE | 説明 |
| status | ENUM | NOT NULL | ステータス |
| priority | ENUM | DEFAULT 'MEDIUM' | 優先度 |
| dueDate | TIMESTAMP | NULLABLE | 期限 |
| assigneeId | UUID | FK → FamilyMember, NULLABLE | 担当者 |
| category | ENUM | NOT NULL | カテゴリ |
| isRecurring | BOOLEAN | DEFAULT false | 繰り返しタスクか |
| recurrence | JSONB | NULLABLE | 繰り返し設定 |
| createdBy | UUID | FK → User | 作成者 |
| createdAt | TIMESTAMP | NOT NULL | 作成日時 |
| updatedAt | TIMESTAMP | NOT NULL | 更新日時 |

status: `TODO`, `IN_PROGRESS`, `DONE`
priority: `LOW`, `MEDIUM`, `HIGH`, `URGENT`
category: `HOUSEWORK` (家事), `CHILDCARE` (育児), `SCHOOL` (学校関連), `SHOPPING` (買い物), `ADMIN` (事務手続き), `OTHER`

### Newsletter (おたより)

| カラム | 型 | 制約 | 説明 |
|--------|-----|------|------|
| id | UUID | PK | おたよりID |
| familyId | UUID | FK → Family | 家族ID |
| title | VARCHAR(200) | NULLABLE | タイトル |
| imageUrl | VARCHAR(500) | NOT NULL | 画像URL |
| thumbnailUrl | VARCHAR(500) | NULLABLE | サムネイルURL |
| relatedMemberId | UUID | FK → FamilyMember, NULLABLE | 関連する子ども |
| status | ENUM | NOT NULL | 解析ステータス |
| rawText | TEXT | NULLABLE | OCR結果テキスト |
| uploadedBy | UUID | FK → User | アップロード者 |
| createdAt | TIMESTAMP | NOT NULL | 作成日時 |
| updatedAt | TIMESTAMP | NOT NULL | 更新日時 |

status: `UPLOADED`, `ANALYZING`, `ANALYZED`, `CONFIRMED`, `FAILED`

### NewsletterExtraction (おたより解析結果)

| カラム | 型 | 制約 | 説明 |
|--------|-----|------|------|
| id | UUID | PK | 抽出ID |
| newsletterId | UUID | FK → Newsletter | おたよりID |
| type | ENUM | NOT NULL | 抽出種別 |
| content | JSONB | NOT NULL | 抽出内容 |
| confidence | DECIMAL(3,2) | NOT NULL | 確信度 (0-1) |
| isConfirmed | BOOLEAN | DEFAULT false | ユーザー確認済み |
| calendarEventId | UUID | FK → CalendarEvent, NULLABLE | 登録先イベント |
| createdAt | TIMESTAMP | NOT NULL | 作成日時 |

type: `EVENT` (行事), `DEADLINE` (提出期限), `ITEM` (持ち物), `FEE` (集金), `OTHER`

### MealPlan (献立計画)

| カラム | 型 | 制約 | 説明 |
|--------|-----|------|------|
| id | UUID | PK | 献立計画ID |
| familyId | UUID | FK → Family | 家族ID |
| date | DATE | NOT NULL | 日付 |
| createdAt | TIMESTAMP | NOT NULL | 作成日時 |
| updatedAt | TIMESTAMP | NOT NULL | 更新日時 |

### MealPlanItem (献立アイテム)

| カラム | 型 | 制約 | 説明 |
|--------|-----|------|------|
| id | UUID | PK | アイテムID |
| mealPlanId | UUID | FK → MealPlan | 献立計画ID |
| mealType | ENUM | NOT NULL | 食事種別 |
| dishName | VARCHAR(200) | NOT NULL | 料理名 |
| recipe | TEXT | NULLABLE | レシピ |
| ingredients | JSONB | NOT NULL | 材料リスト |
| servings | INTEGER | DEFAULT 4 | 人数 |
| createdAt | TIMESTAMP | NOT NULL | 作成日時 |

mealType: `BREAKFAST` (朝食), `LUNCH` (昼食), `DINNER` (夕食), `SNACK` (おやつ)

### ShoppingList (買い物リスト)

| カラム | 型 | 制約 | 説明 |
|--------|-----|------|------|
| id | UUID | PK | リストID |
| familyId | UUID | FK → Family | 家族ID |
| name | VARCHAR(200) | NOT NULL | リスト名 |
| status | ENUM | DEFAULT 'ACTIVE' | ステータス |
| createdBy | UUID | FK → User | 作成者 |
| createdAt | TIMESTAMP | NOT NULL | 作成日時 |
| updatedAt | TIMESTAMP | NOT NULL | 更新日時 |

status: `ACTIVE`, `COMPLETED`, `ARCHIVED`

### ShoppingItem (買い物アイテム)

| カラム | 型 | 制約 | 説明 |
|--------|-----|------|------|
| id | UUID | PK | アイテムID |
| shoppingListId | UUID | FK → ShoppingList | リストID |
| name | VARCHAR(200) | NOT NULL | 商品名 |
| quantity | VARCHAR(50) | NULLABLE | 数量 |
| category | VARCHAR(100) | NULLABLE | カテゴリ (野菜, 肉, 日用品等) |
| isChecked | BOOLEAN | DEFAULT false | 購入済み |
| sourceMealPlanId | UUID | FK → MealPlan, NULLABLE | 元の献立 |
| createdAt | TIMESTAMP | NOT NULL | 作成日時 |

### Notification (通知)

| カラム | 型 | 制約 | 説明 |
|--------|-----|------|------|
| id | UUID | PK | 通知ID |
| familyId | UUID | FK → Family | 家族ID |
| userId | UUID | FK → User | 宛先ユーザー |
| title | VARCHAR(200) | NOT NULL | 通知タイトル |
| body | TEXT | NOT NULL | 通知本文 |
| type | ENUM | NOT NULL | 通知種別 |
| relatedEntityId | UUID | NULLABLE | 関連エンティティID |
| relatedEntityType | VARCHAR(50) | NULLABLE | 関連エンティティ種別 |
| isRead | BOOLEAN | DEFAULT false | 既読 |
| scheduledAt | TIMESTAMP | NULLABLE | 予定送信日時 |
| sentAt | TIMESTAMP | NULLABLE | 送信日時 |
| createdAt | TIMESTAMP | NOT NULL | 作成日時 |

type: `REMINDER` (リマインド), `TASK_ASSIGNED` (タスク割当), `EVENT_TOMORROW` (明日の予定), `NEWSLETTER_ANALYZED` (おたより解析完了), `SYSTEM`

### ChatSession (チャットセッション)

| カラム | 型 | 制約 | 説明 |
|--------|-----|------|------|
| id | UUID | PK | セッションID |
| familyId | UUID | FK → Family | 家族ID |
| userId | UUID | FK → User | ユーザーID |
| title | VARCHAR(200) | NULLABLE | セッションタイトル |
| createdAt | TIMESTAMP | NOT NULL | 作成日時 |
| updatedAt | TIMESTAMP | NOT NULL | 更新日時 |

### ChatMessage (チャットメッセージ)

| カラム | 型 | 制約 | 説明 |
|--------|-----|------|------|
| id | UUID | PK | メッセージID |
| sessionId | UUID | FK → ChatSession | セッションID |
| role | ENUM | NOT NULL | 送信者 |
| content | TEXT | NOT NULL | メッセージ内容 |
| createdAt | TIMESTAMP | NOT NULL | 作成日時 |

role: `USER`, `ASSISTANT`, `SYSTEM`

## インデックス設計

```sql
-- 高頻度クエリ用インデックス
CREATE INDEX idx_calendar_event_family_date ON calendar_event (family_id, start_date);
CREATE INDEX idx_task_family_status ON task (family_id, status);
CREATE INDEX idx_newsletter_family ON newsletter (family_id, created_at DESC);
CREATE INDEX idx_notification_user_read ON notification (user_id, is_read, created_at DESC);
CREATE INDEX idx_family_member_family ON family_member (family_id);
CREATE INDEX idx_shopping_item_list ON shopping_item (shopping_list_id, is_checked);
CREATE INDEX idx_meal_plan_family_date ON meal_plan (family_id, date);
```
