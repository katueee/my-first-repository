import type { Task } from '../types';

/** おてつだいタスクデータ */
export const taskTemplates: Omit<Task, 'completed'>[] = [
  {
    id: 'water-flowers',
    title: 'おみずあげ',
    description: 'おはなに みずを あげよう！',
    emoji: '🌷',
    type: 'water',
    reward: { type: 'heart', amount: 3 },
  },
  {
    id: 'pick-leaves',
    title: 'おちばひろい',
    description: 'おちばを ひろって きれいにしよう！',
    emoji: '🍂',
    type: 'leaves',
    reward: { type: 'star', amount: 2 },
  },
  {
    id: 'arrange-snacks',
    title: 'おやつならべ',
    description: 'おやつを きれいに ならべよう！',
    emoji: '🍪',
    type: 'snack',
    reward: { type: 'furniture', amount: 1, furnitureId: 'cushion' },
  },
];
