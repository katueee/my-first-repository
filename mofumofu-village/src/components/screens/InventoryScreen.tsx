import { useGameStore } from '../../store/gameStore';
import { furnitureList } from '../../data/furniture';
import { StatusBar } from '../common/StatusBar';
import { NavBar } from '../common/NavBar';
import styles from './InventoryScreen.module.css';

/** もちもの画面 */
export function InventoryScreen() {
  const player = useGameStore((s) => s.player);
  const animals = useGameStore((s) => s.animals);

  // 所有家具のカウント
  const furnitureCounts = new Map<string, number>();
  player.ownedFurniture.forEach((id) => {
    furnitureCounts.set(id, (furnitureCounts.get(id) ?? 0) + 1);
  });

  return (
    <div className={styles.container}>
      <StatusBar />

      <div className={styles.header}>
        <span className={styles.headerEmoji}>🎒</span>
        <span className={styles.headerText}>もちもの</span>
      </div>

      <div className={styles.content}>
        {/* ごほうび */}
        <div className={styles.section}>
          <div className={styles.sectionTitle}>ごほうび</div>
          <div className={styles.rewards}>
            <div className={styles.rewardCard}>
              <span className={styles.rewardEmoji}>💖</span>
              <span className={styles.rewardName}>ハート</span>
              <span className={styles.rewardCount}>{player.hearts}</span>
            </div>
            <div className={styles.rewardCard}>
              <span className={styles.rewardEmoji}>⭐</span>
              <span className={styles.rewardName}>ほし</span>
              <span className={styles.rewardCount}>{player.stars}</span>
            </div>
          </div>
        </div>

        {/* なかよし度 */}
        <div className={styles.section}>
          <div className={styles.sectionTitle}>なかよし</div>
          <div className={styles.friendList}>
            {animals.map((animal) => (
              <div key={animal.id} className={styles.friendCard}>
                <span className={styles.friendEmoji}>{animal.emoji}</span>
                <div className={styles.friendInfo}>
                  <span className={styles.friendName}>{animal.name}</span>
                  <div className={styles.friendBar}>
                    <div
                      className={styles.friendFill}
                      style={{
                        width: `${animal.friendshipLevel}%`,
                        background: animal.color,
                      }}
                    />
                  </div>
                </div>
                <span className={styles.friendLevel}>
                  {animal.friendshipLevel >= 80 ? '💕' :
                   animal.friendshipLevel >= 50 ? '💖' :
                   animal.friendshipLevel >= 20 ? '❤️' : '🤍'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 家具 */}
        <div className={styles.section}>
          <div className={styles.sectionTitle}>かぐ</div>
          {furnitureCounts.size > 0 ? (
            <div className={styles.furnitureGrid}>
              {Array.from(furnitureCounts.entries()).map(([id, count]) => {
                const f = furnitureList.find((item) => item.id === id);
                if (!f) return null;
                return (
                  <div key={id} className={styles.furnitureCard}>
                    <span className={styles.furnitureEmoji}>{f.emoji}</span>
                    <span className={styles.furnitureName}>{f.name}</span>
                    {count > 1 && <span className={styles.furnitureCount}>×{count}</span>}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className={styles.empty}>
              まだ かぐがないよ<br />おてつだいで もらおう！✨
            </div>
          )}
        </div>
      </div>

      <NavBar />
    </div>
  );
}
