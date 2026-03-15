import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import type { Screen } from '../../types';
import { playTap } from '../../utils/sound';
import styles from './NavBar.module.css';

const navItems: { screen: Screen; emoji: string; activeEmoji: string }[] = [
  { screen: 'village', emoji: '🏡', activeEmoji: '🌈' },
  { screen: 'task', emoji: '✋', activeEmoji: '⭐' },
  { screen: 'album', emoji: '📷', activeEmoji: '📸' },
  { screen: 'inventory', emoji: '🎒', activeEmoji: '💝' },
  { screen: 'room', emoji: '🏠', activeEmoji: '✨' },
];

export function NavBar() {
  const screen = useGameStore((s) => s.screen);
  const setScreen = useGameStore((s) => s.setScreen);
  const [tappedIdx, setTappedIdx] = useState<number | null>(null);

  return (
    <nav className={styles.nav}>
      {navItems.map((item, i) => {
        const isActive = screen === item.screen;
        return (
          <button
            key={item.screen}
            className={`${styles.navBtn} ${isActive ? styles.active : ''} ${tappedIdx === i ? styles.tapped : ''}`}
            onClick={() => {
              playTap();
              setTappedIdx(i);
              setTimeout(() => setTappedIdx(null), 400);
              setScreen(item.screen);
            }}
          >
            <span className={styles.emoji}>
              {isActive ? item.activeEmoji : item.emoji}
            </span>
            {isActive && <span className={styles.activeDot} />}
          </button>
        );
      })}
    </nav>
  );
}
