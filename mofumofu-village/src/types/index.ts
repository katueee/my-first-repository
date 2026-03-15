// もふもふ どうぶつ村 - 型定義

/** 動物の種類 */
export type AnimalType = 'rabbit' | 'bear' | 'cat';

/** 動物ID */
export type AnimalId = 'mimi' | 'popo' | 'lulu';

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

/** 家具アイテム */
export interface Furniture {
  id: string;
  name: string;
  emoji: string;
  color: string;
}

/** 配置済み家具 */
export interface PlacedFurniture {
  furnitureId: string;
  x: number;
  y: number;
}

/** タスクの種類 */
export type TaskType = 'water' | 'leaves' | 'snack';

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

/** ゲーム画面 */
export type Screen = 'title' | 'village' | 'task' | 'taskPlay' | 'inventory' | 'room';

/** プレイヤーデータ */
export interface Player {
  hearts: number;
  stars: number;
  ownedFurniture: string[];
  completedTaskIds: string[];
  tutorialDone: boolean;
}

/** セーブデータ */
export interface SaveData {
  player: Player;
  animals: Animal[];
  placedFurniture: PlacedFurniture[];
  currentDay: number;
  lastSaved: string;
  version: number;
}
