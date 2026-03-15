import type { TaskTemplate, TaskType, TaskTargetVisuals } from '../types';

/** おてつだいタスク定義（全プール） */
export const allTaskTemplates: TaskTemplate[] = [
  {
    id: 'water-flowers',
    emoji: '🌷',
    type: 'water',
    reward: { type: 'heart', amount: 3 },
  },
  {
    id: 'pick-leaves',
    emoji: '🍂',
    type: 'leaves',
    reward: { type: 'star', amount: 2 },
  },
  {
    id: 'arrange-snacks',
    emoji: '🍪',
    type: 'snack',
    reward: { type: 'furniture', amount: 1, furnitureId: 'cushion' },
  },
  {
    id: 'sweep-path',
    emoji: '🧹',
    type: 'sweep',
    reward: { type: 'heart', amount: 2 },
  },
  {
    id: 'hang-laundry',
    emoji: '👕',
    type: 'laundry',
    reward: { type: 'furniture', amount: 1, furnitureId: 'ribbon' },
  },
];

/** 日替わりタスクを取得（dayをシードに3つ選ぶ） */
export function getDailyTasks(day: number): TaskTemplate[] {
  const count = 3;
  const pool = [...allTaskTemplates];
  const result: TaskTemplate[] = [];
  let seed = day;
  for (let i = 0; i < count && pool.length > 0; i++) {
    seed = (seed * 7 + 13) % 997; // 簡易擬似乱数
    const idx = seed % pool.length;
    result.push(pool[idx]);
    pool.splice(idx, 1);
  }
  return result;
}

/** タスク種別ごとの表示用ターゲット絵文字 */
export const taskTargetVisuals: Record<TaskType, TaskTargetVisuals> = {
  water: {
    items: ['🌷', '🌸', '🌺', '🌻', '🌼'],
    doneItems: ['💧🌷', '💧🌸', '💧🌺', '💧🌻', '💧🌼'],
  },
  leaves: {
    items: ['🍂', '🍁', '🍂', '🍁', '🍂'],
    doneItems: ['✨', '✨', '✨', '✨', '✨'],
  },
  snack: {
    items: ['🍪', '🍩', '🧁', '🍰', '🍫'],
    doneItems: ['🍪✨', '🍩✨', '🧁✨', '🍰✨', '🍫✨'],
  },
  sweep: {
    items: ['🍃', '🍂', '🍃', '🍂', '🍃'],
    doneItems: ['✨', '✨', '✨', '✨', '✨'],
  },
  laundry: {
    items: ['👕', '👗', '🧦', '🧣', '👒'],
    doneItems: ['👕✨', '👗✨', '🧦✨', '🧣✨', '👒✨'],
  },
};
