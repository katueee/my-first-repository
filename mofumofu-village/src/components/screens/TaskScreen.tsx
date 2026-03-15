import { useGameStore } from '../../store/gameStore';
import { taskTemplates } from '../../data/tasks';
import { REWARD_EMOJI } from '../../data/constants';
import { playTap } from '../../utils/sound';
import { GameLayout } from '../common/GameLayout';
import styles from './TaskScreen.module.css';

/** おてつだい選択画面 */
export function TaskScreen() {
  const completedTaskIds = useGameStore((s) => s.player.completedTaskIds);
  const setActiveTask = useGameStore((s) => s.setActiveTask);
  const setScreen = useGameStore((s) => s.setScreen);

  const allDone = completedTaskIds.length >= taskTemplates.length;

  return (
    <GameLayout className={styles.bg}>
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
