import { useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';
import { playReward } from '../../utils/sound';
import styles from './RewardPopup.module.css';

const CONFETTI = ['🌟', '⭐', '✨', '💖', '🎀', '🌸', '🎵', '💫'];
const CELEBRATION_WORDS = ['すごーい！', 'やったね！', 'できた！', 'さいこう！'];

/** 報酬獲得ポップアップ - 紙吹雪＋キラキラの豪華演出 */
export function RewardPopup() {
  const reward = useGameStore((s) => s.showReward);
  const hide = useGameStore((s) => s.hideRewardPopup);

  useEffect(() => {
    if (reward) {
      playReward();
      const timer = setTimeout(hide, 3500);
      return () => clearTimeout(timer);
    }
  }, [reward, hide]);

  if (!reward) return null;

  const word = CELEBRATION_WORDS[Math.floor(Math.random() * CELEBRATION_WORDS.length)];

  return (
    <div className={styles.overlay} onClick={hide}>
      {/* 紙吹雪 */}
      <div className={styles.confettiLayer}>
        {Array.from({ length: 16 }).map((_, i) => (
          <span
            key={`c-${i}`}
            className={styles.confetti}
            style={{
              left: `${5 + Math.random() * 90}%`,
              animationDelay: `${i * 0.12}s`,
              animationDuration: `${1.5 + Math.random() * 1}s`,
              fontSize: `${24 + Math.random() * 20}px`,
            }}
          >
            {CONFETTI[i % CONFETTI.length]}
          </span>
        ))}
      </div>

      <div className={styles.popup}>
        {/* キラキラ周囲 */}
        <div className={styles.sparkleRing}>
          {Array.from({ length: 10 }).map((_, i) => (
            <span
              key={`s-${i}`}
              className={styles.sparkle}
              style={{
                transform: `rotate(${i * 36}deg) translateY(-90px)`,
                animationDelay: `${i * 0.1}s`,
              }}
            >
              ✨
            </span>
          ))}
        </div>

        <div className={styles.emoji}>{reward.emoji}</div>
        <div className={styles.amount}>×{reward.amount}</div>
        <div className={styles.word}>{word}</div>

        <button className={styles.okBtn} onClick={hide}>
          👍
        </button>
      </div>
    </div>
  );
}
