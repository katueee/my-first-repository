import { useEffect, useMemo } from 'react';
import { useGameStore } from '../../store/gameStore';
import { getDailyTasks } from '../../data/tasks';
import { REWARD_EMOJI } from '../../data/constants';
import { playTap } from '../../utils/sound';
import { GameLayout } from '../common/GameLayout';
import styles from './TaskScreen.module.css';

/** おてつだい選択画面（日替わり） */
export function TaskScreen() {
  const completedTaskIds = useGameStore((s) => s.player.completedTaskIds);
  const currentDay = useGameStore((s) => s.currentDay);
  const refreshDailyTasks = useGameStore((s) => s.refreshDailyTasks);
  const setActiveTask = useGameStore((s) => s.setActiveTask);
  const setScreen = useGameStore((s) => s.setScreen);

  // 画面表示時に日替わりチェック
  useEffect(() => {
    refreshDailyTasks();
  }, [refreshDailyTasks]);

  const dailyTasks = useMemo(() => getDailyTasks(currentDay), [currentDay]);
  const allDone = dailyTasks.every((t) => completedTaskIds.includes(t.id));

  return (
    <GameLayout className={styles.bg}>
      <div className={styles.header}>
        <span className={styles.headerEmoji}>✋</span>
      </div>

      <div className={styles.taskList}>
        {dailyTasks.map((task, i) => {
          const done = completedTaskIds.includes(task.id);
          return (
            <button
              key={task.id}
              className={`${styles.taskCard} ${done ? styles.done : ''}`}
              style={{ animationDelay: `${i * 0.12}s` }}
              onClick={() => {
                if (!done) {
                  playTap();
                  setActiveTask(task.id);
                  setScreen('taskPlay');
                }
              }}
              disabled={done}
            >
              <span className={styles.taskEmoji}>{task.emoji}</span>
              {done ? (
                <span className={styles.doneCheck}>✅</span>
              ) : (
                <div className={styles.rewardHint}>
                  <span className={styles.rewardIcon}>{REWARD_EMOJI[task.reward.type]}</span>
                  <span className={styles.goArrow}>▶️</span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {allDone && <div className={styles.allDone}>🎉✨🎉</div>}
    </GameLayout>
  );
}
