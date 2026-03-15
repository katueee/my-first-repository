import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { playTap, playSuccess } from '../../utils/sound';
import styles from './TitleScreen.module.css';

const tutorialPages = [
  { emoji: '🏡', text: 'ここは\nもふもふむら！', sub: '🐰🐻🐱' },
  { emoji: '👆', text: 'どうぶつを\nタップ！', sub: '💬' },
  { emoji: '✋', text: 'おてつだいで\nごほうび！', sub: '💖⭐🛋️' },
  { emoji: '🏠', text: 'かぐで\nおへやをかざろう！', sub: '✨' },
];

/** タイトル画面 + 初回チュートリアル */
export function TitleScreen() {
  const tutorialDone = useGameStore((s) => s.player.tutorialDone);
  const setScreen = useGameStore((s) => s.setScreen);
  const finishTutorial = useGameStore((s) => s.finishTutorial);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [showTutorial, setShowTutorial] = useState(false);

  const handleStart = () => {
    playTap();
    if (!tutorialDone) {
      setShowTutorial(true);
    } else {
      setScreen('village');
    }
  };

  const handleTutorialNext = () => {
    playTap();
    if (tutorialStep < tutorialPages.length - 1) {
      setTutorialStep(tutorialStep + 1);
    } else {
      playSuccess();
      finishTutorial();
      setScreen('village');
    }
  };

  if (showTutorial) {
    const page = tutorialPages[tutorialStep];
    return (
      <div className={styles.container}>
        <div className={styles.tutorialCard} key={tutorialStep}>
          <div className={styles.tutorialEmoji}>{page.emoji}</div>
          <div className={styles.tutorialText}>{page.text}</div>
          <div className={styles.tutorialSub}>{page.sub}</div>
          <div className={styles.dots}>
            {tutorialPages.map((_, i) => (
              <span key={i} className={`${styles.dot} ${i === tutorialStep ? styles.dotActive : ''}`} />
            ))}
          </div>
          <button className={styles.tutorialBtn} onClick={handleTutorialNext}>
            {tutorialStep < tutorialPages.length - 1 ? '➡️' : '🎉'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* 背景の雲 */}
      <div className={styles.bgElements}>
        <span className={styles.cloud} style={{ left: '5%', top: '6%', fontSize: '52px', animationDuration: '10s' }}>☁️</span>
        <span className={styles.cloud} style={{ left: '55%', top: '3%', fontSize: '40px', animationDuration: '12s', animationDelay: '2s' }}>☁️</span>
        <span className={styles.cloud} style={{ left: '78%', top: '12%', fontSize: '36px', animationDuration: '8s', animationDelay: '4s' }}>☁️</span>
        <span className={styles.flower} style={{ left: '8%', bottom: '18%' }}>🌷</span>
        <span className={styles.flower} style={{ left: '25%', bottom: '12%', animationDelay: '0.5s' }}>🌸</span>
        <span className={styles.flower} style={{ right: '20%', bottom: '15%', animationDelay: '1s' }}>🌼</span>
        <span className={styles.flower} style={{ right: '8%', bottom: '20%', animationDelay: '1.5s' }}>🌺</span>
      </div>

      <div className={styles.titleArea}>
        {/* 動物たちが個別にアニメーション */}
        <div className={styles.animalRow}>
          <span className={styles.animalChar} style={{ animationDelay: '0s' }}>🐰</span>
          <span className={styles.animalChar} style={{ animationDelay: '0.3s' }}>🐻</span>
          <span className={styles.animalChar} style={{ animationDelay: '0.6s' }}>🐱</span>
        </div>

        <h1 className={styles.title}>もふもふ</h1>
        <h2 className={styles.subtitle}>どうぶつ村</h2>
      </div>

      <button className={styles.startBtn} onClick={handleStart}>
        <span className={styles.startIcon}>▶️</span>
      </button>
    </div>
  );
}
