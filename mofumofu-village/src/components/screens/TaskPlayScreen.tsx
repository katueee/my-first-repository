import { useState, useCallback } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useReward } from '../../hooks/useReward';
import { allTaskTemplates, taskTargetVisuals } from '../../data/tasks';
import { TASK_TOTAL_TAPS } from '../../data/constants';
import { playTap, playSuccess } from '../../utils/sound';
import styles from './TaskPlayScreen.module.css';

/** おてつだい実行画面 */
export function TaskPlayScreen() {
  const activeTaskId = useGameStore((s) => s.activeTaskId);
  const completeTask = useGameStore((s) => s.completeTask);
  const setScreen = useGameStore((s) => s.setScreen);
  const { grantReward } = useReward();

  const task = allTaskTemplates.find((t) => t.id === activeTaskId);
  const [progress, setProgress] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [lastTapped, setLastTapped] = useState(-1);

  const handleTap = useCallback((index: number) => {
    if (completed || !task || index !== progress) return;
    playTap();
    setLastTapped(index);
    const next = progress + 1;
    setProgress(next);

    if (next >= TASK_TOTAL_TAPS) {
      setCompleted(true);
      playSuccess();
      completeTask(task.id);
      grantReward(task.reward, 800);
    }
  }, [progress, completed, task, completeTask, grantReward]);

  if (!task) {
    return (
      <div className={styles.container}>
        <button className={styles.backBtn} onClick={() => setScreen('task')}>🔙</button>
      </div>
    );
  }

  const visuals = taskTargetVisuals[task.type];

  return (
    <div className={styles.container}>
      {/* 進行表示 */}
      <div className={styles.progressArea}>
        <div className={styles.progressDots}>
          {Array.from({ length: TASK_TOTAL_TAPS }, (_, i) => (
            <span
              key={i}
              className={`${styles.progressDot} ${i < progress ? styles.progressDotDone : ''}`}
            >
              {i < progress ? '⭐' : '○'}
            </span>
          ))}
        </div>
      </div>

      {!completed ? (
        <div className={styles.tapArea}>
          <div className={styles.targets}>
            {Array.from({ length: TASK_TOTAL_TAPS }, (_, i) => {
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
                    {isDone ? visuals.doneItems[i] : visuals.items[i]}
                  </span>
                </button>
              );
            })}
          </div>
          <div className={styles.hint}>👆</div>
        </div>
      ) : (
        <div className={styles.completeArea}>
          <div className={styles.completeStars}>⭐⭐⭐⭐⭐</div>
          <div className={styles.completeEmoji}>🎉</div>
          <button className={styles.backBtn} onClick={() => { playTap(); setScreen('task'); }}>
            👍
          </button>
        </div>
      )}
    </div>
  );
}
