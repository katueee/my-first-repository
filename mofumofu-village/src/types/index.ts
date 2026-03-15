// もふもふ どうぶつ村 - 型定義

/** 動物の種類 */
export type AnimalType = 'rabbit' | 'bear' | 'cat' | 'dog' | 'penguin';

/** 動物ID */
export type AnimalId = 'mimi' | 'popo' | 'lulu' | 'koro' | 'penpen';

/** 動物データ */
export interface Animal {
  id: AnimalId;
  name: string;
  type: AnimalType;
  personality: string;
  likes: string;
  friendshipLevel: number; // 0-100
  emoji: string;
  color: string;
}

/** 会話の選択肢 */
export interface DialogueChoice {
  text: string;
  response: string;
  reward?: Reward;
}

/** 会話データ */
export interface Dialogue {
  text: string;
  choices?: DialogueChoice[];
}

/** 報酬の種類 */
export type RewardType = 'heart' | 'star' | 'furniture';

/** 報酬 */
export interface Reward {
  type: RewardType;
  amount: number;
  furnitureId?: string;
}

/** 家具カテゴリ */
export type FurnitureCategory = 'furniture' | 'nature' | 'decor';

/** 家具アイテム */
export interface Furniture {
  id: string;
  name: string;
  emoji: string;
  color: string;
  category: FurnitureCategory;
}

/** 配置済み家具 */
export interface PlacedFurniture {
  furnitureId: string;
  x: number;
  y: number;
}

/** タスクの種類 */
export type TaskType = 'water' | 'leaves' | 'snack' | 'sweep' | 'laundry';

/** おてつだいタスク定義 */
export interface TaskTemplate {
  id: string;
  emoji: string;
  type: TaskType;
  reward: Reward;
}

/** タスクの表示用ターゲット */
export interface TaskTargetVisuals {
  items: string[];
  doneItems: string[];
}

/** アルバムエントリ */
export interface AlbumEntry {
  id: string;
  emoji: string;
  title: string;
  animalId?: AnimalId;
  threshold: number; // 友好度閾値
}

/** ゲーム画面 */
export type Screen = 'title' | 'village' | 'task' | 'taskPlay' | 'inventory' | 'room' | 'album' | 'parentSettings';

/** プレイヤーデータ */
export interface Player {
  hearts: number;
  stars: number;
  ownedFurniture: string[];
  completedTaskIds: string[];
  tutorialDone: boolean;
}

/** 設定データ */
export interface Settings {
  soundEnabled: boolean;
}

/** セーブデータ */
export interface SaveData {
  player: Player;
  animals: Animal[];
  placedFurniture: PlacedFurniture[];
  currentDay: number;
  lastTaskDate: string; // YYYY-MM-DD: 最後にタスクリセットした日
  settings: Settings;
  lastSaved: string;
  version: number;
}
