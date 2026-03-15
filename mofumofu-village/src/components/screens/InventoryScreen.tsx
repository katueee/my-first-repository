import { useGameStore } from '../../store/gameStore';
import { furnitureList } from '../../data/furniture';
import { StatusBar } from '../common/StatusBar';
import { NavBar } from '../common/NavBar';
import styles from './InventoryScreen.module.css';

/** もちもの画面 - アイコン中心、テキスト最小限 */
export function InventoryScreen() {
  const player = useGameStore((s) => s.player);
  const animals = useGameStore((s) => s.animals);

  // 所有家具のカウント
  const furnitureCounts = new Map<string, number>();
  player.ownedFurniture.forEach((id) => {
    furnitureCounts.set(id, (furnitureCounts.get(id) ?? 0) + 1);
  });

  const friendHeart = (level: number) => {
    if (level >= 80) return '💕💕💕💕';
    if (level >= 60) return '💖💖💖';
    if (level >= 40) return '❤️❤️';
    if (level >= 20) return '❤️';
    return '🤍';
  };

  return (
    <div className={styles.container}>
      <StatusBar />

      <div className={styles.header}>
        <span className={styles.headerEmoji}>🎒</span>
      </div>

      <div className={styles.content}>
        {/* ごほうび - 大きなカード */}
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

        {/* なかよし - 動物アイコン＋ハートで表示 */}
        <div className={styles.friendSection}>
          {animals.map((animal) => (
            <div key={animal.id} className={styles.friendRow}>
              <span className={styles.friendAnimal}>{animal.emoji}</span>
              <div className={styles.friendHearts}>
                {friendHeart(animal.friendshipLevel)}
              </div>
            </div>
          ))}
        </div>

        {/* 家具 - 大きなグリッド */}
        {furnitureCounts.size > 0 && (
          <div className={styles.furnitureSection}>
            <div className={styles.furnitureGrid}>
              {Array.from(furnitureCounts.entries()).map(([id, count]) => {
                const f = furnitureList.find((item) => item.id === id);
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

      <NavBar />
    </div>
  );
}
