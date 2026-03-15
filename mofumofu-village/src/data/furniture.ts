import type { Furniture, FurnitureCategory } from '../types';

/** 家具カテゴリの表示情報 */
export const furnitureCategories: { id: FurnitureCategory; emoji: string }[] = [
  { id: 'furniture', emoji: '🪑' },
  { id: 'nature', emoji: '🌿' },
  { id: 'decor', emoji: '🎀' },
];

/** 家具データ */
export const furnitureList: Furniture[] = [
  // 家具カテゴリ
  { id: 'table', name: 'テーブル', emoji: '🪑', color: '#DEB887', category: 'furniture' },
  { id: 'cushion', name: 'クッション', emoji: '🛋️', color: '#DDA0DD', category: 'furniture' },
  { id: 'rug', name: 'ラグ', emoji: '🧶', color: '#F5DEB3', category: 'furniture' },
  { id: 'bookshelf', name: 'ほんだな', emoji: '📚', color: '#CD853F', category: 'furniture' },
  { id: 'lamp', name: 'ランプ', emoji: '💡', color: '#FFF8DC', category: 'furniture' },
  // 自然カテゴリ
  { id: 'flower', name: 'おはな', emoji: '🌷', color: '#FFB6C1', category: 'nature' },
  { id: 'plant', name: 'はちうえ', emoji: '🪴', color: '#98FB98', category: 'nature' },
  { id: 'cactus', name: 'サボテン', emoji: '🌵', color: '#9ACD32', category: 'nature' },
  // デコカテゴリ
  { id: 'teddy', name: 'ぬいぐるみ', emoji: '🧸', color: '#DEB887', category: 'decor' },
  { id: 'balloon', name: 'ふうせん', emoji: '🎈', color: '#FF6347', category: 'decor' },
  { id: 'ribbon', name: 'リボン', emoji: '🎀', color: '#FF69B4', category: 'decor' },
  { id: 'star', name: 'おほしさま', emoji: '⭐', color: '#FFD700', category: 'decor' },
];

/** IDから家具を取得 */
export function getFurnitureById(id: string): Furniture | undefined {
  return furnitureList.find((f) => f.id === id);
}
