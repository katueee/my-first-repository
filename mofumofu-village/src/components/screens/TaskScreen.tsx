import { useGameStore } from '../../store/gameStore';
import { taskTemplates } from '../../data/tasks';
import { playTap } from '../../utils/sound';
import { StatusBar } from '../common/StatusBar';
import { NavBar } from '../common/NavBar';
import styles from './TaskScreen.module.css';

/** おてつだい選択画面 */
export function TaskScreen() {
  const completedTaskIds = useGameStore((s) => s.player.completedTaskIds);
  const setActiveTask = useGameStore((s) => s.setActiveTask);
  const setScreen = useGameStore((s) => s.setScreen);

  const handleSelectTask = (taskId: string) => {
    playTap();
    setActiveTask(taskId);
    setScreen('taskPlay');
  };

  return (
    <div className={styles.container}>
      <StatusBar />

      <div className={styles.header}>
        <span className={styles.headerEmoji}>✋</span>
        <span className={styles.headerText}>おてつだい</span>
      </div>

      <div className={styles.taskList}>
        {taskTemplates.map((task) => {
          const done = completedTaskIds.includes(task.id);
          return (
            <button
              key={task.id}
              className={`${styles.taskCard} ${done ? styles.done : ''}`}
              onClick={() => !done && handleSelectTask(task.id)}
              disabled={done}
            >
              <span className={styles.taskEmoji}>{task.emoji}</span>
              <div className={styles.taskInfo}>
                <div className={styles.taskTitle}>{task.title}</div>
                <div className={styles.taskDesc}>{task.description}</div>
              </div>
              {done ? (
                <span className={styles.check}>✅</span>
              ) : (
                <span className={styles.arrow}>▶️</span>
              )}
            </button>
          );
        })}
      </div>

      {completedTaskIds.length >= taskTemplates.length && (
        <div className={styles.allDone}>
          <span>🎉</span> ぜんぶ できたよ！すごい！ <span>🎉</span>
        </div>
      )}

      <NavBar />
    </div>
  );
}
