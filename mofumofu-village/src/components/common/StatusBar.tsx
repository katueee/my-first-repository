import { useGameStore } from '../../store/gameStore';
import styles from './StatusBar.module.css';

export function StatusBar() {
  const hearts = useGameStore((s) => s.player.hearts);
  const stars = useGameStore((s) => s.player.stars);

  return (
    <div className={styles.bar}>
      <div className={styles.item}>
        <span className={styles.icon}>💖</span>
        <span className={styles.count}>{hearts}</span>
      </div>
      <div className={styles.item}>
        <span className={styles.icon}>⭐</span>
        <span className={styles.count}>{stars}</span>
      </div>
    </div>
  );
}
