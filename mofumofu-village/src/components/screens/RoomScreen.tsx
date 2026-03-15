import { useState, useCallback, useMemo } from 'react';
import { useGameStore } from '../../store/gameStore';
import { furnitureList, furnitureCategories, getFurnitureById } from '../../data/furniture';
import { ROOM_GRID_COLS, ROOM_GRID_ROWS } from '../../data/constants';
import { playTap, playSuccess } from '../../utils/sound';
import { GameLayout } from '../common/GameLayout';
import type { FurnitureCategory } from '../../types';
import styles from './RoomScreen.module.css';

type RoomMode = 'view' | 'place' | 'remove';

/** 所持リストから配置済みを差し引いた未配置家具を [id, count][] で返す */
function getUnplacedFurniture(
  ownedIds: string[],
  placedIds: string[],
): [string, number][] {
  const remaining = [...ownedIds];
  for (const pid of placedIds) {
    const idx = remaining.indexOf(pid);
    if (idx !== -1) remaining.splice(idx, 1);
  }
  const counts = new Map<string, number>();
  remaining.forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1));
  return Array.from(counts.entries());
}

/** おへや画面 */
export function RoomScreen() {
  const ownedFurniture = useGameStore((s) => s.player.ownedFurniture);
  const placedFurniture = useGameStore((s) => s.placedFurniture);
  const placeFurnitureAction = useGameStore((s) => s.placeFurniture);
  const removePlacedFurniture = useGameStore((s) => s.removePlacedFurniture);
  const moveFurniture = useGameStore((s) => s.moveFurniture);

  const [mode, setMode] = useState<RoomMode>('view');
  const [selectedFurnitureId, setSelectedFurnitureId] = useState<string | null>(null);
  const [selectedPlacedIdx, setSelectedPlacedIdx] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<FurnitureCategory>('furniture');

  const placedIds = useMemo(() => placedFurniture.map((pf) => pf.furnitureId), [placedFurniture]);
  const unplacedFurniture = useMemo(
    () => getUnplacedFurniture(ownedFurniture, placedIds),
    [ownedFurniture, placedIds]
  );

  const filteredUnplaced = useMemo(() => {
    return unplacedFurniture.filter(([id]) => {
      const f = getFurnitureById(id);
      return f?.category === selectedCategory;
    });
  }, [unplacedFurniture, selectedCategory]);

  const getFurnitureAt = useCallback((x: number, y: number) => {
    return placedFurniture.findIndex((pf) => pf.x === x && pf.y === y);
  }, [placedFurniture]);

  const switchMode = (target: RoomMode) => {
    playTap();
    setMode(mode === target ? 'view' : target);
    setSelectedPlacedIdx(null);
    if (target === 'place') setSelectedFurnitureId(null);
  };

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
        if (existingIdx === selectedPlacedIdx) { setSelectedPlacedIdx(null); return; }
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
    <GameLayout className={styles.bg}>
      <div className={styles.header}>
        <span className={styles.headerEmoji}>🏠</span>
      </div>

      {/* ツールバー */}
      <div className={styles.toolbar}>
        <button
          className={`${styles.toolBtn} ${mode === 'place' ? styles.toolActive : ''}`}
          onClick={() => switchMode('place')}
        >
          ➕
        </button>
        <button
          className={`${styles.toolBtn} ${mode === 'remove' ? styles.toolActive : ''}`}
          onClick={() => switchMode('remove')}
        >
          📦
        </button>
      </div>

      {/* 家具パレット（カテゴリタブ付き） */}
      {mode === 'place' && (
        <>
          <div className={styles.categoryTabs}>
            {furnitureCategories.map((cat) => (
              <button
                key={cat.id}
                className={`${styles.categoryTab} ${selectedCategory === cat.id ? styles.categoryActive : ''}`}
                onClick={() => { playTap(); setSelectedCategory(cat.id); setSelectedFurnitureId(null); }}
              >
                {cat.emoji}
              </button>
            ))}
          </div>
          <FurniturePalette
            items={filteredUnplaced}
            selectedId={selectedFurnitureId}
            onSelect={(id) => { playTap(); setSelectedFurnitureId(id); }}
          />
        </>
      )}

      {/* グリッド */}
      <div className={styles.roomArea}>
        <div className={styles.grid}>
          {Array.from({ length: ROOM_GRID_ROWS }, (_, y) =>
            Array.from({ length: ROOM_GRID_COLS }, (_, x) => {
              const pfIdx = getFurnitureAt(x, y);
              const furniture = pfIdx !== -1 ? getFurnitureById(placedFurniture[pfIdx].furnitureId) : null;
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
                  {furniture && <span className={styles.cellEmoji}>{furniture.emoji}</span>}
                </button>
              );
            })
          )}
        </div>
      </div>

      {selectedPlacedIdx !== null && <div className={styles.hintBar}>👆</div>}
      {mode === 'place' && selectedFurnitureId && <div className={styles.hintBar}>👇</div>}
    </GameLayout>
  );
}

/** 家具選択パレット */
function FurniturePalette({
  items,
  selectedId,
  onSelect,
}: {
  items: [string, number][];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div className={styles.palette}>
      {items.length > 0 ? (
        items.map(([id, count]) => {
          const f = furnitureList.find((item) => item.id === id);
          if (!f) return null;
          return (
            <button
              key={id}
              className={`${styles.paletteItem} ${selectedId === id ? styles.paletteActive : ''}`}
              onClick={() => onSelect(id)}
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
  );
}
