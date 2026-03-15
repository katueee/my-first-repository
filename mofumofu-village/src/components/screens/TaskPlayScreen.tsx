import { useState, useCallback } from 'react';
import { useGameStore } from '../../store/gameStore';
import { taskTemplates } from '../../data/tasks';
import { playTap, playSuccess } from '../../utils/sound';
import styles from './TaskPlayScreen.module.css';

const totalTaps = 5;

const taskTargets: Record<string, { items: string[]; doneItems: string[] }> = {
  water: {
    items: ['🌷', '🌸', '🌺', '🌻', '🌼'],
    doneItems: ['💧🌷', '💧🌸', '💧🌺', '💧🌻', '💧🌼'],
  },
  leaves: {
    items: ['🍂', '🍁', '🍂', '🍁', '🍂'],
    doneItems: ['✨', '✨', '✨', '✨', '✨'],
  },
  snack: {
    items: ['🍪', '🍩', '🧁', '🍰', '🍫'],
    doneItems: ['🍪✨', '🍩✨', '🧁✨', '🍰✨', '🍫✨'],
  },
};

/** おてつだい実行画面 - 大きなターゲット、豪華な達成演出 */
export function TaskPlayScreen() {
  const activeTaskId = useGameStore((s) => s.activeTaskId);
  const completeTask = useGameStore((s) => s.completeTask);
  const addHearts = useGameStore((s) => s.addHearts);
  const addStars = useGameStore((s) => s.addStars);
  const addFurniture = useGameStore((s) => s.addFurniture);
  const showRewardPopup = useGameStore((s) => s.showRewardPopup);
  const setScreen = useGameStore((s) => s.setScreen);

  const task = taskTemplates.find((t) => t.id === activeTaskId);
  const [progress, setProgress] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [lastTapped, setLastTapped] = useState(-1);

  const handleTap = useCallback((index: number) => {
    if (completed || !task || index !== progress) return;
    playTap();
    setLastTapped(index);
    const next = progress + 1;
    setProgress(next);

    if (next >= totalTaps) {
      setCompleted(true);
      playSuccess();
      completeTask(task.id);

      const r = task.reward;
      if (r.type === 'heart') addHearts(r.amount);
      if (r.type === 'star') addStars(r.amount);
      if (r.type === 'furniture' && r.furnitureId) addFurniture(r.furnitureId);

      setTimeout(() => {
        const emoji = r.type === 'heart' ? '💖' : r.type === 'star' ? '⭐' : '🛋️';
        showRewardPopup(r.type, r.amount, emoji);
      }, 800);
    }
  }, [progress, completed, task, completeTask, addHearts, addStars, addFurniture, showRewardPopup]);

  if (!task) {
    return (
      <div className={styles.container}>
        <button className={styles.backBtn} onClick={() => setScreen('task')}>🔙</button>
      </div>
    );
  }

  const target = taskTargets[task.type] ?? {
    items: Array(5).fill('🎯'),
    doneItems: Array(5).fill('✅'),
  };

  return (
    <div className={styles.container}>
      {/* 進行バー（大きめ、カラフル） */}
      <div className={styles.progressArea}>
        <div className={styles.progressDots}>
          {Array.from({ length: totalTaps }).map((_, i) => (
            <span
              key={i}
              className={`${styles.progressDot} ${i < progress ? styles.progressDotDone : ''}`}
            >
              {i < progress ? '⭐' : '○'}
            </span>
          ))}
        </div>
      </div>

      {/* タップエリア */}
      {!completed ? (
        <div className={styles.tapArea}>
          <div className={styles.targets}>
            {Array.from({ length: totalTaps }).map((_, i) => {
              const isDone = i < progress;
              const isNext = i === progress;
              return (
                <button
                  key={i}
                  className={`${styles.target} ${isDone ? styles.targetDone : ''} ${isNext ? styles.targetNext : ''} ${lastTapped === i ? styles.targetPopped : ''}`}
                  onClick={() => handleTap(i)}
                  disabled={isDone || !isNext}
                >
                  <span className={styles.targetInner}>
                    {isDone ? target.doneItems[i] : target.items[i]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* タップヒント（次のターゲットを示す手のアイコン） */}
          <div className={styles.hint}>
            👆
          </div>
        </div>
      ) : (
        <div className={styles.completeArea}>
          <div className={styles.completeStars}>⭐⭐⭐⭐⭐</div>
          <div className={styles.completeEmoji}>🎉</div>
          <button
            className={styles.backBtn}
            onClick={() => {
              playTap();
              setScreen('task');
            }}
          >
            👍
          </button>
        </div>
      )}
    </div>
  );
}
