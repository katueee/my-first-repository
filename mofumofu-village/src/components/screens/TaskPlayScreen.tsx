import { useState, useCallback } from 'react';
import { useGameStore } from '../../store/gameStore';
import { taskTemplates } from '../../data/tasks';
import { furnitureList } from '../../data/furniture';
import { playTap, playSuccess } from '../../utils/sound';
import styles from './TaskPlayScreen.module.css';

/** おてつだい実行画面 - タップで進行、失敗なし */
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
  const totalTaps = 5; // 5回タップで完了

  // タスクごとのターゲット表示
  const taskTargets: Record<string, { emoji: string; doneEmoji: string }> = {
    water: { emoji: '🌷', doneEmoji: '🌸' },
    leaves: { emoji: '🍂', doneEmoji: '✨' },
    snack: { emoji: '🍪', doneEmoji: '🍰' },
  };

  const handleTap = useCallback(() => {
    if (completed || !task) return;
    playTap();
    const next = progress + 1;
    setProgress(next);

    if (next >= totalTaps) {
      setCompleted(true);
      playSuccess();
      completeTask(task.id);

      // 報酬付与
      const r = task.reward;
      if (r.type === 'heart') addHearts(r.amount);
      if (r.type === 'star') addStars(r.amount);
      if (r.type === 'furniture' && r.furnitureId) addFurniture(r.furnitureId);

      setTimeout(() => {
        const emoji = r.type === 'heart' ? '💖' : r.type === 'star' ? '⭐' : '🛋️';
        showRewardPopup(r.type, r.amount, emoji);
      }, 600);
    }
  }, [progress, completed, task, completeTask, addHearts, addStars, addFurniture, showRewardPopup]);

  if (!task) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>タスクがみつかりません</div>
        <button className={styles.backBtn} onClick={() => setScreen('task')}>もどる</button>
      </div>
    );
  }

  const target = taskTargets[task.type] ?? { emoji: '🎯', doneEmoji: '✅' };
  const rewardLabel = task.reward.type === 'furniture' && task.reward.furnitureId
    ? furnitureList.find(f => f.id === task.reward.furnitureId)?.emoji ?? '🎁'
    : task.reward.type === 'heart' ? '💖' : '⭐';

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <span className={styles.taskEmoji}>{task.emoji}</span>
        <span className={styles.taskTitle}>{task.title}</span>
      </div>

      {/* 進行バー */}
      <div className={styles.progressArea}>
        <div className={styles.progressBar}>
          <div
            className={styles.progressFill}
            style={{ width: `${(progress / totalTaps) * 100}%` }}
          />
        </div>
        <span className={styles.progressText}>
          {progress}/{totalTaps}
        </span>
      </div>

      {/* タップエリア */}
      {!completed ? (
        <div className={styles.tapArea}>
          <div className={styles.instruction}>{task.description}</div>
          <div className={styles.targets}>
            {Array.from({ length: totalTaps }).map((_, i) => (
              <button
                key={i}
                className={`${styles.target} ${i < progress ? styles.targetDone : ''}`}
                onClick={handleTap}
                disabled={i < progress}
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                {i < progress ? target.doneEmoji : target.emoji}
              </button>
            ))}
          </div>
          <div className={styles.hint}>タップしてね！👆</div>
        </div>
      ) : (
        <div className={styles.completeArea}>
          <div className={styles.completeEmoji}>🎉</div>
          <div className={styles.completeText}>できた！すごい！</div>
          <div className={styles.rewardPreview}>
            ごほうび：{rewardLabel} ×{task.reward.amount}
          </div>
          <button
            className={styles.backBtn}
            onClick={() => {
              playTap();
              setScreen('task');
            }}
          >
            もどる 🏡
          </button>
        </div>
      )}
    </div>
  );
}
