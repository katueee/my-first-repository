// 家族メンバー役割
export const MemberRole = {
  PARENT: 'PARENT',
  CHILD: 'CHILD',
} as const;
export type MemberRole = (typeof MemberRole)[keyof typeof MemberRole];

// 園/学校種別
export const SchoolType = {
  NURSERY: 'NURSERY',       // 保育園
  KINDERGARTEN: 'KINDERGARTEN', // 幼稚園
  ELEMENTARY: 'ELEMENTARY', // 小学校
  NONE: 'NONE',
} as const;
export type SchoolType = (typeof SchoolType)[keyof typeof SchoolType];

export const SchoolTypeLabel: Record<SchoolType, string> = {
  NURSERY: '保育園',
  KINDERGARTEN: '幼稚園',
  ELEMENTARY: '小学校',
  NONE: 'なし',
};

// カレンダーイベントカテゴリ
export const EventCategory = {
  SCHOOL_EVENT: 'SCHOOL_EVENT',
  FAMILY: 'FAMILY',
  MEDICAL: 'MEDICAL',
  DEADLINE: 'DEADLINE',
  PICKUP: 'PICKUP',
  OTHER: 'OTHER',
} as const;
export type EventCategory = (typeof EventCategory)[keyof typeof EventCategory];

export const EventCategoryLabel: Record<EventCategory, string> = {
  SCHOOL_EVENT: '学校行事',
  FAMILY: '家族',
  MEDICAL: '通院',
  DEADLINE: '提出期限',
  PICKUP: '送迎',
  OTHER: 'その他',
};

// タスクステータス
export const TaskStatus = {
  TODO: 'TODO',
  IN_PROGRESS: 'IN_PROGRESS',
  DONE: 'DONE',
} as const;
export type TaskStatus = (typeof TaskStatus)[keyof typeof TaskStatus];

// タスク優先度
export const TaskPriority = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  URGENT: 'URGENT',
} as const;
export type TaskPriority = (typeof TaskPriority)[keyof typeof TaskPriority];

export const TaskPriorityLabel: Record<TaskPriority, string> = {
  LOW: '低',
  MEDIUM: '中',
  HIGH: '高',
  URGENT: '至急',
};

// タスクカテゴリ
export const TaskCategory = {
  HOUSEWORK: 'HOUSEWORK',
  CHILDCARE: 'CHILDCARE',
  SCHOOL: 'SCHOOL',
  SHOPPING: 'SHOPPING',
  ADMIN: 'ADMIN',
  OTHER: 'OTHER',
} as const;
export type TaskCategory = (typeof TaskCategory)[keyof typeof TaskCategory];

export const TaskCategoryLabel: Record<TaskCategory, string> = {
  HOUSEWORK: '家事',
  CHILDCARE: '育児',
  SCHOOL: '学校関連',
  SHOPPING: '買い物',
  ADMIN: '事務手続き',
  OTHER: 'その他',
};

// おたよりステータス
export const NewsletterStatus = {
  UPLOADED: 'UPLOADED',
  ANALYZING: 'ANALYZING',
  ANALYZED: 'ANALYZED',
  CONFIRMED: 'CONFIRMED',
  FAILED: 'FAILED',
} as const;
export type NewsletterStatus = (typeof NewsletterStatus)[keyof typeof NewsletterStatus];

// おたより抽出種別
export const ExtractionType = {
  EVENT: 'EVENT',
  DEADLINE: 'DEADLINE',
  ITEM: 'ITEM',
  FEE: 'FEE',
  OTHER: 'OTHER',
} as const;
export type ExtractionType = (typeof ExtractionType)[keyof typeof ExtractionType];

export const ExtractionTypeLabel: Record<ExtractionType, string> = {
  EVENT: '行事',
  DEADLINE: '提出期限',
  ITEM: '持ち物',
  FEE: '集金',
  OTHER: 'その他',
};

// 食事種別
export const MealType = {
  BREAKFAST: 'BREAKFAST',
  LUNCH: 'LUNCH',
  DINNER: 'DINNER',
  SNACK: 'SNACK',
} as const;
export type MealType = (typeof MealType)[keyof typeof MealType];

export const MealTypeLabel: Record<MealType, string> = {
  BREAKFAST: '朝食',
  LUNCH: '昼食',
  DINNER: '夕食',
  SNACK: 'おやつ',
};

// 買い物リストステータス
export const ShoppingListStatus = {
  ACTIVE: 'ACTIVE',
  COMPLETED: 'COMPLETED',
  ARCHIVED: 'ARCHIVED',
} as const;
export type ShoppingListStatus = (typeof ShoppingListStatus)[keyof typeof ShoppingListStatus];

// 通知種別
export const NotificationType = {
  REMINDER: 'REMINDER',
  TASK_ASSIGNED: 'TASK_ASSIGNED',
  EVENT_TOMORROW: 'EVENT_TOMORROW',
  NEWSLETTER_ANALYZED: 'NEWSLETTER_ANALYZED',
  SYSTEM: 'SYSTEM',
} as const;
export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType];

// チャットメッセージ役割
export const ChatRole = {
  USER: 'USER',
  ASSISTANT: 'ASSISTANT',
  SYSTEM: 'SYSTEM',
} as const;
export type ChatRole = (typeof ChatRole)[keyof typeof ChatRole];
