import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { playTap } from '../../utils/sound';
import styles from './ParentSettingsScreen.module.css';

/** 親向け設定画面 */
export function ParentSettingsScreen() {
  const settings = useGameStore((s) => s.settings);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const resetGame = useGameStore((s) => s.resetGame);
  const setScreen = useGameStore((s) => s.setScreen);
  const animals = useGameStore((s) => s.animals);
  const player = useGameStore((s) => s.player);
  const currentDay = useGameStore((s) => s.currentDay);

  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={() => { playTap(); setScreen('village'); }}>
          ✕
        </button>
        <span className={styles.title}>Settings</span>
      </div>

      <div className={styles.content}>
        {/* 音設定 */}
        <div className={styles.row}>
          <span className={styles.label}>Sound</span>
          <button className={styles.toggle} onClick={() => { playTap(); toggleSound(); }}>
            {settings.soundEnabled ? '🔊 ON' : '🔇 OFF'}
          </button>
        </div>

        {/* プレイ統計 */}
        <div className={styles.section}>
          <span className={styles.sectionTitle}>Play Stats</span>
          <div className={styles.statRow}>
            <span>Day</span>
            <span>{currentDay}</span>
          </div>
          <div className={styles.statRow}>
            <span>Hearts</span>
            <span>{player.hearts}</span>
          </div>
          <div className={styles.statRow}>
            <span>Stars</span>
            <span>{player.stars}</span>
          </div>
          <div className={styles.statRow}>
            <span>Furniture</span>
            <span>{player.ownedFurniture.length}</span>
          </div>
        </div>

        {/* 友好度 */}
        <div className={styles.section}>
          <span className={styles.sectionTitle}>Friendship</span>
          {animals.map((a) => (
            <div key={a.id} className={styles.statRow}>
              <span>{a.emoji} {a.name}</span>
              <span>{a.friendshipLevel} / 100</span>
            </div>
          ))}
        </div>

        {/* リセット */}
        <div className={styles.section}>
          {!confirmReset ? (
            <button className={styles.resetBtn} onClick={() => setConfirmReset(true)}>
              Reset Game Data
            </button>
          ) : (
            <div className={styles.confirmArea}>
              <span className={styles.confirmText}>Are you sure?</span>
              <div className={styles.confirmBtns}>
                <button className={styles.confirmYes} onClick={() => { resetGame(); setScreen('title'); }}>
                  Yes
                </button>
                <button className={styles.confirmNo} onClick={() => setConfirmReset(false)}>
                  No
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
