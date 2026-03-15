import { useGameStore } from '../../store/gameStore';
import { useBounceOnChange } from '../../hooks/useBounceOnChange';
import styles from './StatusBar.module.css';

/** ステータスバー - 数値変化時にアニメーション */
export function StatusBar() {
  const hearts = useGameStore((s) => s.player.hearts);
  const stars = useGameStore((s) => s.player.stars);
  const heartBounce = useBounceOnChange(hearts);
  const starBounce = useBounceOnChange(stars);

  return (
    <div className={styles.bar}>
      <div className={`${styles.item} ${heartBounce ? styles.bounce : ''}`}>
        <span className={styles.icon}>💖</span>
        <span className={styles.count}>{hearts}</span>
      </div>
      <div className={`${styles.item} ${starBounce ? styles.bounce : ''}`}>
        <span className={styles.icon}>⭐</span>
        <span className={styles.count}>{stars}</span>
      </div>
    </div>
  );
}
