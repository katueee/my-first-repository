// もふもふ どうぶつ村 - 型定義

/** 動物の種類 */
export type AnimalType = 'rabbit' | 'bear' | 'cat';

/** 動物データ */
export interface Animal {
  id: string;
  name: string;
  type: AnimalType;
  personality: string;
  likes: string;
  friendshipLevel: number; // 0-100
  emoji: string;
  color: string; // テーマカラー
}

/** 会話データ */
export interface Dialogue {
  animalId: string;
  text: string;
  choices?: {
    text: string;
    response: string;
    reward?: Reward;
  }[];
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
  width: number;  // グリッド単位
  height: number; // グリッド単位
  color: string;
}

/** 配置済み家具 */
export interface PlacedFurniture {
  furnitureId: string;
  x: number; // グリッド座標
  y: number;
}

/** おてつだいタスク */
export interface Task {
  id: string;
  title: string;
  description: string;
  emoji: string;
  type: 'water' | 'leaves' | 'snack';
  reward: Reward;
  completed: boolean;
}

/** ゲーム画面 */
export type Screen = 'title' | 'village' | 'task' | 'taskPlay' | 'inventory' | 'room';

/** プレイヤーデータ */
export interface Player {
  hearts: number;
  stars: number;
  ownedFurniture: string[]; // furniture IDs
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
