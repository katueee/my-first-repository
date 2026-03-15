import type { ReactNode } from 'react';
import { StatusBar } from './StatusBar';
import { NavBar } from './NavBar';
import styles from './GameLayout.module.css';

interface GameLayoutProps {
  children: ReactNode;
  className?: string;
}

/** StatusBar + NavBar 付きの共通レイアウト */
export function GameLayout({ children, className }: GameLayoutProps) {
  return (
    <div className={`${styles.layout} ${className ?? ''}`}>
      <StatusBar />
      {children}
      <NavBar />
    </div>
  );
}
