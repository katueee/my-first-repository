import { useState, useCallback } from 'react';
import { useGameStore } from '../../store/gameStore';
import { furnitureList } from '../../data/furniture';
import { playTap, playSuccess } from '../../utils/sound';
import { StatusBar } from '../common/StatusBar';
import { NavBar } from '../common/NavBar';
import styles from './RoomScreen.module.css';

const GRID_COLS = 5;
const GRID_ROWS = 5;

/** おへや画面 - 家具配置（シンプルな1x1グリッド） */
export function RoomScreen() {
  const player = useGameStore((s) => s.player);
  const placedFurniture = useGameStore((s) => s.placedFurniture);
  const placeFurnitureAction = useGameStore((s) => s.placeFurniture);
  const removePlacedFurniture = useGameStore((s) => s.removePlacedFurniture);
  const moveFurniture = useGameStore((s) => s.moveFurniture);

  const [mode, setMode] = useState<'view' | 'place' | 'remove'>('view');
  const [selectedFurnitureId, setSelectedFurnitureId] = useState<string | null>(null);
  const [selectedPlacedIdx, setSelectedPlacedIdx] = useState<number | null>(null);

  // 配置済み家具IDリスト
  const placedIds = placedFurniture.map((pf) => pf.furnitureId);

  // 未配置の所持家具（カウント集計）
  const unplacedFurniture = (() => {
    const owned = [...player.ownedFurniture];
    for (const pid of placedIds) {
      const idx = owned.indexOf(pid);
      if (idx !== -1) owned.splice(idx, 1);
    }
    const counts = new Map<string, number>();
    owned.forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1));
    return Array.from(counts.entries());
  })();

  // セルに家具があるか
  const getFurnitureAt = useCallback((x: number, y: number) => {
    const idx = placedFurniture.findIndex((pf) => pf.x === x && pf.y === y);
    return idx;
  }, [placedFurniture]);

  const handleCellClick = (x: number, y: number) => {
    const existingIdx = getFurnitureAt(x, y);

    if (mode === 'place' && selectedFurnitureId) {
      if (existingIdx !== -1) return; // すでに家具がある
      playSuccess();
      placeFurnitureAction(selectedFurnitureId, x, y);
      setSelectedFurnitureId(null);
      setMode('view');
    } else if (mode === 'remove') {
      if (existingIdx !== -1) {
        playTap();
        removePlacedFurniture(existingIdx);
      }
    } else if (mode === 'view') {
      if (selectedPlacedIdx !== null) {
        // 移動先にタップ
        if (existingIdx !== -1 && existingIdx !== selectedPlacedIdx) return;
        if (existingIdx === selectedPlacedIdx) {
          setSelectedPlacedIdx(null);
          return;
        }
        playTap();
        moveFurniture(selectedPlacedIdx, x, y);
        setSelectedPlacedIdx(null);
      } else if (existingIdx !== -1) {
        playTap();
        setSelectedPlacedIdx(existingIdx);
      }
    }
  };

  return (
    <div className={styles.container}>
      <StatusBar />

      <div className={styles.header}>
        <span className={styles.headerEmoji}>🏠</span>
        <span className={styles.headerText}>おへや</span>
      </div>

      {/* ツールバー */}
      <div className={styles.toolbar}>
        <button
          className={`${styles.toolBtn} ${mode === 'place' ? styles.toolActive : ''}`}
          onClick={() => {
            playTap();
            setMode(mode === 'place' ? 'view' : 'place');
            setSelectedPlacedIdx(null);
            setSelectedFurnitureId(null);
          }}
        >
          ➕ おく
        </button>
        <button
          className={`${styles.toolBtn} ${mode === 'remove' ? styles.toolActive : ''}`}
          onClick={() => {
            playTap();
            setMode(mode === 'remove' ? 'view' : 'remove');
            setSelectedPlacedIdx(null);
          }}
        >
          📦 しまう
        </button>
      </div>

      {/* 家具選択パレット */}
      {mode === 'place' && (
        <div className={styles.palette}>
          {unplacedFurniture.length > 0 ? (
            unplacedFurniture.map(([id, count]) => {
              const f = furnitureList.find((item) => item.id === id);
              if (!f) return null;
              return (
                <button
                  key={id}
                  className={`${styles.paletteItem} ${selectedFurnitureId === id ? styles.paletteActive : ''}`}
                  onClick={() => {
                    playTap();
                    setSelectedFurnitureId(id);
                  }}
                >
                  <span>{f.emoji}</span>
                  {count > 1 && <span className={styles.paletteCount}>×{count}</span>}
                </button>
              );
            })
          ) : (
            <div className={styles.paletteEmpty}>
              おける かぐがないよ
            </div>
          )}
        </div>
      )}

      {/* お部屋グリッド */}
      <div className={styles.roomArea}>
        <div
          className={styles.grid}
          style={{
            gridTemplateColumns: `repeat(${GRID_COLS}, 1fr)`,
            gridTemplateRows: `repeat(${GRID_ROWS}, 1fr)`,
          }}
        >
          {Array.from({ length: GRID_ROWS }).map((_, y) =>
            Array.from({ length: GRID_COLS }).map((_, x) => {
              const pfIdx = getFurnitureAt(x, y);
              const pf = pfIdx !== -1 ? placedFurniture[pfIdx] : null;
              const furniture = pf ? furnitureList.find((f) => f.id === pf.furnitureId) : null;
              const isEmpty = pfIdx === -1;

              return (
                <button
                  key={`${x}-${y}`}
                  className={`${styles.cell} ${
                    mode === 'place' && selectedFurnitureId && isEmpty ? styles.placeable : ''
                  } ${
                    mode === 'remove' && !isEmpty ? styles.removable : ''
                  } ${
                    selectedPlacedIdx === pfIdx && pfIdx !== -1 ? styles.selected : ''
                  }`}
                  onClick={() => handleCellClick(x, y)}
                >
                  {furniture && (
                    <span className={styles.furnitureEmoji}>{furniture.emoji}</span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {selectedPlacedIdx !== null && (
        <div className={styles.moveHint}>
          タップして いどうしよう！👆
        </div>
      )}

      {mode === 'place' && selectedFurnitureId && (
        <div className={styles.moveHint}>
          おきたいところを タップ！✨
        </div>
      )}

      <NavBar />
    </div>
  );
}
