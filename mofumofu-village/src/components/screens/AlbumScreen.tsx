import { useMemo } from 'react';
import { useGameStore } from '../../store/gameStore';
import { albumEntries } from '../../data/album';
import { initialAnimals } from '../../data/animals';
import { GameLayout } from '../common/GameLayout';
import styles from './AlbumScreen.module.css';

/** アルバム画面 - 友好度に応じた思い出を表示 */
export function AlbumScreen() {
  const animals = useGameStore((s) => s.animals);

  const entries = useMemo(() => {
    return albumEntries.map((entry) => {
      const animal = entry.animalId
        ? animals.find((a) => a.id === entry.animalId)
        : null;
      const animalDef = entry.animalId
        ? initialAnimals.find((a) => a.id === entry.animalId)
        : null;
      const unlocked = animal ? animal.friendshipLevel >= entry.threshold : false;
      return { ...entry, unlocked, animalEmoji: animalDef?.emoji ?? '' };
    });
  }, [animals]);

  const unlockedCount = entries.filter((e) => e.unlocked).length;

  return (
    <GameLayout className={styles.bg}>
      <div className={styles.header}>
        <span className={styles.headerEmoji}>📷</span>
      </div>

      <div className={styles.counter}>
        <span className={styles.counterText}>
          {unlockedCount} / {entries.length}
        </span>
      </div>

      <div className={styles.grid}>
        {entries.map((entry) => (
          <div
            key={entry.id}
            className={`${styles.card} ${entry.unlocked ? styles.unlocked : styles.locked}`}
          >
            {entry.unlocked ? (
              <>
                <span className={styles.cardEmoji}>{entry.emoji}</span>
                <span className={styles.cardAnimal}>{entry.animalEmoji}</span>
                <span className={styles.cardTitle}>{entry.title}</span>
              </>
            ) : (
              <>
                <span className={styles.lockIcon}>🔒</span>
                <span className={styles.cardAnimal}>{entry.animalEmoji}</span>
              </>
            )}
          </div>
        ))}
      </div>
    </GameLayout>
  );
}
