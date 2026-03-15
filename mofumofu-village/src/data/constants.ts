import type { RewardType } from '../types';

/** 報酬タイプ → 表示用絵文字 */
export const REWARD_EMOJI: Record<RewardType, string> = {
  heart: '💖',
  star: '⭐',
  furniture: '🛋️',
};

/** 仲良し度 → 表示用ハート */
export function getFriendshipEmoji(level: number): string {
  if (level >= 80) return '💕💕💕💕';
  if (level >= 60) return '💖💖💖';
  if (level >= 40) return '❤️❤️';
  if (level >= 20) return '❤️';
  return '🤍';
}

/** おてつだい 1タスクあたりのタップ数 */
export const TASK_TOTAL_TAPS = 5;

/** おへやグリッドサイズ */
export const ROOM_GRID_COLS = 4;
export const ROOM_GRID_ROWS = 4;

/** 仲良し度の上昇量（会話1回あたり） */
export const FRIENDSHIP_PER_TALK = 3;

/** 今日の日付をYYYY-MM-DD形式で取得 */
export function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}
