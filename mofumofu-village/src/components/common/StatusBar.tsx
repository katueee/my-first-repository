import { useRef, useCallback } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useBounceOnChange } from '../../hooks/useBounceOnChange';
import styles from './StatusBar.module.css';

const LONG_PRESS_MS = 2000;

/** ステータスバー - 数値変化時にアニメーション */
export function StatusBar() {
  const hearts = useGameStore((s) => s.player.hearts);
  const stars = useGameStore((s) => s.player.stars);
  const setScreen = useGameStore((s) => s.setScreen);
  const heartBounce = useBounceOnChange(hearts);
  const starBounce = useBounceOnChange(stars);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startLongPress = useCallback(() => {
    longPressTimer.current = setTimeout(() => {
      setScreen('parentSettings');
    }, LONG_PRESS_MS);
  }, [setScreen]);

  const cancelLongPress = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  return (
    <div className={styles.bar}>
      <div
        className={`${styles.item} ${heartBounce ? styles.bounce : ''}`}
        onPointerDown={startLongPress}
        onPointerUp={cancelLongPress}
        onPointerLeave={cancelLongPress}
      >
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
