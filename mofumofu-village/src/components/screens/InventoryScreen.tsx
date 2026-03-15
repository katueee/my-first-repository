import { useMemo } from 'react';
import { useGameStore } from '../../store/gameStore';
import { getFurnitureById } from '../../data/furniture';
import { getFriendshipEmoji } from '../../data/constants';
import { GameLayout } from '../common/GameLayout';
import styles from './InventoryScreen.module.css';

/** 所有家具のID→個数マップを生成 */
function countItems(ids: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  ids.forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1));
  return counts;
}

/** もちもの画面 */
export function InventoryScreen() {
  const player = useGameStore((s) => s.player);
  const animals = useGameStore((s) => s.animals);

  const furnitureCounts = useMemo(
    () => countItems(player.ownedFurniture),
    [player.ownedFurniture]
  );

  return (
    <GameLayout className={styles.bg}>
      <div className={styles.header}>
        <span className={styles.headerEmoji}>🎒</span>
      </div>

      <div className={styles.content}>
        {/* ごほうび */}
        <div className={styles.rewardRow}>
          <div className={styles.rewardCard}>
            <span className={styles.rewardEmoji}>💖</span>
            <span className={styles.rewardCount}>{player.hearts}</span>
          </div>
          <div className={styles.rewardCard}>
            <span className={styles.rewardEmoji}>⭐</span>
            <span className={styles.rewardCount}>{player.stars}</span>
          </div>
        </div>

        {/* なかよし */}
        <div className={styles.friendSection}>
          {animals.map((animal) => (
            <div key={animal.id} className={styles.friendRow}>
              <span className={styles.friendAnimal}>{animal.emoji}</span>
              <div className={styles.friendHearts}>
                {getFriendshipEmoji(animal.friendshipLevel)}
              </div>
            </div>
          ))}
        </div>

        {/* 家具 */}
        {furnitureCounts.size > 0 && (
          <div className={styles.furnitureSection}>
            <div className={styles.furnitureGrid}>
              {Array.from(furnitureCounts.entries()).map(([id, count]) => {
                const f = getFurnitureById(id);
                if (!f) return null;
                return (
                  <div key={id} className={styles.furnitureCard}>
                    <span className={styles.furnitureEmoji}>{f.emoji}</span>
                    {count > 1 && <span className={styles.furnitureCount}>×{count}</span>}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </GameLayout>
  );
}
