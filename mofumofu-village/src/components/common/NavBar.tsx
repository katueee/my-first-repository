import { useGameStore } from '../../store/gameStore';
import type { Screen } from '../../types';
import { playTap } from '../../utils/sound';
import styles from './NavBar.module.css';

const navItems: { screen: Screen; emoji: string; label: string }[] = [
  { screen: 'village', emoji: '🏡', label: 'むら' },
  { screen: 'task', emoji: '✋', label: 'おてつだい' },
  { screen: 'inventory', emoji: '🎒', label: 'もちもの' },
  { screen: 'room', emoji: '🏠', label: 'おへや' },
];

export function NavBar() {
  const screen = useGameStore((s) => s.screen);
  const setScreen = useGameStore((s) => s.setScreen);

  return (
    <nav className={styles.nav}>
      {navItems.map((item) => (
        <button
          key={item.screen}
          className={`${styles.navBtn} ${screen === item.screen ? styles.active : ''}`}
          onClick={() => {
            playTap();
            setScreen(item.screen);
          }}
        >
          <span className={styles.emoji}>{item.emoji}</span>
          <span className={styles.label}>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
