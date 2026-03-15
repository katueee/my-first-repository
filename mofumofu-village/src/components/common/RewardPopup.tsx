import { useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';
import { playReward } from '../../utils/sound';
import styles from './RewardPopup.module.css';

/** 報酬獲得ポップアップ - キラキラ演出付き */
export function RewardPopup() {
  const reward = useGameStore((s) => s.showReward);
  const hide = useGameStore((s) => s.hideRewardPopup);

  useEffect(() => {
    if (reward) {
      playReward();
      const timer = setTimeout(hide, 2500);
      return () => clearTimeout(timer);
    }
  }, [reward, hide]);

  if (!reward) return null;

  const label =
    reward.type === 'heart' ? 'ハート' :
    reward.type === 'star' ? 'ほし' : 'かぐ';

  return (
    <div className={styles.overlay} onClick={hide}>
      <div className={styles.popup}>
        {/* キラキラ */}
        <div className={styles.sparkles}>
          {Array.from({ length: 8 }).map((_, i) => (
            <span
              key={i}
              className={styles.sparkle}
              style={{
                left: `${15 + Math.random() * 70}%`,
                top: `${10 + Math.random() * 60}%`,
                animationDelay: `${i * 0.15}s`,
                fontSize: `${20 + Math.random() * 16}px`,
              }}
            >
              ✨
            </span>
          ))}
        </div>

        <div className={styles.emoji}>{reward.emoji}</div>
        <div className={styles.text}>
          {label} ×{reward.amount} ゲット！
        </div>
        <div className={styles.subtext}>すごい！✨</div>
      </div>
    </div>
  );
}
