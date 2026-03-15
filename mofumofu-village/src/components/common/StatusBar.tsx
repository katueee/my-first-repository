import { useState, useEffect, useRef } from 'react';
import { useGameStore } from '../../store/gameStore';
import styles from './StatusBar.module.css';

/** ステータスバー - 数値変化時にアニメーション */
export function StatusBar() {
  const hearts = useGameStore((s) => s.player.hearts);
  const stars = useGameStore((s) => s.player.stars);
  const [heartBounce, setHeartBounce] = useState(false);
  const [starBounce, setStarBounce] = useState(false);
  const prevHearts = useRef(hearts);
  const prevStars = useRef(stars);

  useEffect(() => {
    if (hearts !== prevHearts.current) {
      setHeartBounce(true);
      setTimeout(() => setHeartBounce(false), 600);
      prevHearts.current = hearts;
    }
  }, [hearts]);

  useEffect(() => {
    if (stars !== prevStars.current) {
      setStarBounce(true);
      setTimeout(() => setStarBounce(false), 600);
      prevStars.current = stars;
    }
  }, [stars]);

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
