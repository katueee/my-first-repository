import { useState, useCallback } from 'react';
import { useGameStore } from '../../store/gameStore';
import { furnitureList } from '../../data/furniture';
import { playTap, playSuccess } from '../../utils/sound';
import { StatusBar } from '../common/StatusBar';
import { NavBar } from '../common/NavBar';
import styles from './RoomScreen.module.css';

const GRID_COLS = 4;
const GRID_ROWS = 4;

/** おへや画面 - 大きなグリッド、アイコンボタン、わかりやすい操作 */
export function RoomScreen() {
  const player = useGameStore((s) => s.player);
  const placedFurniture = useGameStore((s) => s.placedFurniture);
  const placeFurnitureAction = useGameStore((s) => s.placeFurniture);
  const removePlacedFurniture = useGameStore((s) => s.removePlacedFurniture);
  const moveFurniture = useGameStore((s) => s.moveFurniture);

  const [mode, setMode] = useState<'view' | 'place' | 'remove'>('view');
  const [selectedFurnitureId, setSelectedFurnitureId] = useState<string | null>(null);
  const [selectedPlacedIdx, setSelectedPlacedIdx] = useState<number | null>(null);

  // 未配置の所持家具
  const placedIds = placedFurniture.map((pf) => pf.furnitureId);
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

  const getFurnitureAt = useCallback((x: number, y: number) => {
    return placedFurniture.findIndex((pf) => pf.x === x && pf.y === y);
  }, [placedFurniture]);

  const handleCellClick = (x: number, y: number) => {
    const existingIdx = getFurnitureAt(x, y);

    if (mode === 'place' && selectedFurnitureId) {
      if (existingIdx !== -1) return;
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
      </div>

      {/* ツールバー - アイコンのみ、大きなボタン */}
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
          ➕
        </button>
        <button
          className={`${styles.toolBtn} ${mode === 'remove' ? styles.toolActive : ''}`}
          onClick={() => {
            playTap();
            setMode(mode === 'remove' ? 'view' : 'remove');
            setSelectedPlacedIdx(null);
          }}
        >
          📦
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
                  <span className={styles.paletteEmoji}>{f.emoji}</span>
                  {count > 1 && <span className={styles.paletteCount}>×{count}</span>}
                </button>
              );
            })
          ) : (
            <div className={styles.paletteEmpty}>🚫</div>
          )}
        </div>
      )}

      {/* お部屋グリッド - 大きなセル */}
      <div className={styles.roomArea}>
        <div className={styles.grid}>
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
                    mode === 'place' && selectedFurnitureId && isEmpty ? styles.cellPlaceable : ''
                  } ${
                    mode === 'remove' && !isEmpty ? styles.cellRemovable : ''
                  } ${
                    selectedPlacedIdx === pfIdx && pfIdx !== -1 ? styles.cellSelected : ''
                  }`}
                  onClick={() => handleCellClick(x, y)}
                >
                  {furniture && (
                    <span className={styles.cellEmoji}>{furniture.emoji}</span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* 操作ヒント */}
      {selectedPlacedIdx !== null && (
        <div className={styles.hintBar}>👆</div>
      )}
      {mode === 'place' && selectedFurnitureId && (
        <div className={styles.hintBar}>👇</div>
      )}

      <NavBar />
    </div>
  );
}
