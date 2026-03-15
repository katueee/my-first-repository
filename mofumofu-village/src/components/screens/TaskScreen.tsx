import { useGameStore } from '../../store/gameStore';
import { taskTemplates } from '../../data/tasks';
import { playTap } from '../../utils/sound';
import { StatusBar } from '../common/StatusBar';
import { NavBar } from '../common/NavBar';
import styles from './TaskScreen.module.css';

/** おてつだい選択画面 - 大きなカード、テキスト最小限 */
export function TaskScreen() {
  const completedTaskIds = useGameStore((s) => s.player.completedTaskIds);
  const setActiveTask = useGameStore((s) => s.setActiveTask);
  const setScreen = useGameStore((s) => s.setScreen);

  const rewardEmoji = (task: typeof taskTemplates[0]) => {
    if (task.reward.type === 'heart') return '💖';
    if (task.reward.type === 'star') return '⭐';
    return '🛋️';
  };

  const allDone = completedTaskIds.length >= taskTemplates.length;

  return (
    <div className={styles.container}>
      <StatusBar />

      <div className={styles.header}>
        <span className={styles.headerEmoji}>✋</span>
      </div>

      <div className={styles.taskList}>
        {taskTemplates.map((task, i) => {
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
                  <span className={styles.rewardIcon}>{rewardEmoji(task)}</span>
                  <span className={styles.goArrow}>▶️</span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {allDone && (
        <div className={styles.allDone}>
          🎉✨🎉
        </div>
      )}

      <NavBar />
    </div>
  );
}
