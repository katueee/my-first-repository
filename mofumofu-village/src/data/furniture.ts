import type { Furniture } from '../types';

/** 家具データ */
export const furnitureList: Furniture[] = [
  { id: 'table', name: 'テーブル', emoji: '🪑', color: '#DEB887' },
  { id: 'flower', name: 'おはな', emoji: '🌷', color: '#FFB6C1' },
  { id: 'lamp', name: 'ランプ', emoji: '💡', color: '#FFF8DC' },
  { id: 'cushion', name: 'クッション', emoji: '🛋️', color: '#DDA0DD' },
  { id: 'rug', name: 'ラグ', emoji: '🧶', color: '#F5DEB3' },
  { id: 'bookshelf', name: 'ほんだな', emoji: '📚', color: '#CD853F' },
  { id: 'plant', name: 'はちうえ', emoji: '🪴', color: '#98FB98' },
  { id: 'teddy', name: 'ぬいぐるみ', emoji: '🧸', color: '#DEB887' },
];

/** IDから家具を取得 */
export function getFurnitureById(id: string): Furniture | undefined {
  return furnitureList.find((f) => f.id === id);
}
