import { useCallback } from 'react';
import { useGameStore } from '../store/gameStore';
import { REWARD_EMOJI } from '../data/constants';
import type { Reward } from '../types';

/**
 * 報酬の付与 + ポップアップ表示を一括で行うhook
 * VillageScreen, TaskPlayScreenの報酬処理を統一
 */
export function useReward() {
  const addHearts = useGameStore((s) => s.addHearts);
  const addStars = useGameStore((s) => s.addStars);
  const addFurniture = useGameStore((s) => s.addFurniture);
  const showRewardPopup = useGameStore((s) => s.showRewardPopup);

  const grantReward = useCallback((reward: Reward, delayMs = 0) => {
    if (reward.type === 'heart') addHearts(reward.amount);
    if (reward.type === 'star') addStars(reward.amount);
    if (reward.type === 'furniture' && reward.furnitureId) addFurniture(reward.furnitureId);

    const emoji = REWARD_EMOJI[reward.type];
    if (delayMs > 0) {
      setTimeout(() => showRewardPopup(reward.type, reward.amount, emoji), delayMs);
    } else {
      showRewardPopup(reward.type, reward.amount, emoji);
    }
  }, [addHearts, addStars, addFurniture, showRewardPopup]);

  return { grantReward };
}
