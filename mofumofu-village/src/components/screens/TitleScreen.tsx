import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { playTap, playSuccess } from '../../utils/sound';
import styles from './TitleScreen.module.css';

/** タイトル画面 + 初回チュートリアル */
export function TitleScreen() {
  const tutorialDone = useGameStore((s) => s.player.tutorialDone);
  const setScreen = useGameStore((s) => s.setScreen);
  const finishTutorial = useGameStore((s) => s.finishTutorial);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [showTutorial, setShowTutorial] = useState(false);

  const tutorialPages = [
    { emoji: '🏡', text: 'ここは もふもふむら！\nかわいい どうぶつたちが\nまっているよ！' },
    { emoji: '🐰🐻🐱', text: 'どうぶつを タップすると\nおはなし できるよ！' },
    { emoji: '✋', text: 'おてつだいを すると\nごほうびが もらえるよ！' },
    { emoji: '🏠', text: 'もらった かぐで\nおへやを かざろう！' },
  ];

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
        <div className={styles.tutorialCard}>
          <div className={styles.tutorialEmoji}>{page.emoji}</div>
          <div className={styles.tutorialText}>{page.text}</div>
          <div className={styles.dots}>
            {tutorialPages.map((_, i) => (
              <span key={i} className={`${styles.dot} ${i === tutorialStep ? styles.dotActive : ''}`} />
            ))}
          </div>
          <button className={styles.tutorialBtn} onClick={handleTutorialNext}>
            {tutorialStep < tutorialPages.length - 1 ? 'つぎへ ➡️' : 'あそぶ！🎉'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.clouds}>
        <span className={styles.cloud} style={{ left: '10%', top: '8%', animationDelay: '0s' }}>☁️</span>
        <span className={styles.cloud} style={{ left: '60%', top: '5%', animationDelay: '1s' }}>☁️</span>
        <span className={styles.cloud} style={{ left: '80%', top: '15%', animationDelay: '2s' }}>☁️</span>
      </div>

      <div className={styles.titleArea}>
        <div className={styles.animals}>🐰🐻🐱</div>
        <h1 className={styles.title}>もふもふ</h1>
        <h2 className={styles.subtitle}>どうぶつ村</h2>
        <div className={styles.decoration}>🌸🌷🌼</div>
      </div>

      <button className={styles.startBtn} onClick={handleStart}>
        <span>あそぶ！</span>
        <span className={styles.btnIcon}>🎵</span>
      </button>
    </div>
  );
}
