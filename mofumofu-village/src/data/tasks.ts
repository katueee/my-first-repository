import type { TaskTemplate, TaskType, TaskTargetVisuals } from '../types';

/** おてつだいタスク定義 */
export const taskTemplates: TaskTemplate[] = [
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
];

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
};
