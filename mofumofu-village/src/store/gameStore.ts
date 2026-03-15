import { create } from 'zustand';
import type { Animal, PlacedFurniture, Player, Screen, SaveData } from '../types';
import { initialAnimals } from '../data/animals';
import { furnitureList } from '../data/furniture';

const SAVE_KEY = 'mofumofu-village-save';
const SAVE_VERSION = 1;

/** デフォルトプレイヤー */
const defaultPlayer: Player = {
  hearts: 5,
  stars: 0,
  ownedFurniture: ['flower', 'cushion'],
  completedTaskIds: [],
  tutorialDone: false,
};

/** セーブデータの読み込み */
function loadSave(): SaveData | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data: SaveData = JSON.parse(raw);
    if (data.version !== SAVE_VERSION) return null;
    return data;
  } catch {
    return null;
  }
}

interface GameState {
  screen: Screen;
  player: Player;
  animals: Animal[];
  placedFurniture: PlacedFurniture[];
  currentDay: number;
  activeTaskId: string | null;
  showReward: { type: string; amount: number; emoji: string } | null;

  // 画面遷移
  setScreen: (screen: Screen) => void;

  // プレイヤー操作
  addHearts: (n: number) => void;
  addStars: (n: number) => void;
  addFurniture: (id: string) => void;
  finishTutorial: () => void;

  // 動物操作
  addFriendship: (animalId: string, amount: number) => void;

  // タスク操作
  setActiveTask: (taskId: string | null) => void;
  completeTask: (taskId: string) => void;

  // 家具配置
  placeFurniture: (furnitureId: string, x: number, y: number) => void;
  removePlacedFurniture: (index: number) => void;
  moveFurniture: (index: number, x: number, y: number) => void;

  // 報酬演出
  showRewardPopup: (type: string, amount: number, emoji: string) => void;
  hideRewardPopup: () => void;

  // セーブ
  save: () => void;
  resetGame: () => void;
}

export const useGameStore = create<GameState>((set, get) => {
  const saved = loadSave();

  return {
    screen: 'title',
    player: saved?.player ?? defaultPlayer,
    animals: saved?.animals ?? initialAnimals.map(a => ({ ...a })),
    placedFurniture: saved?.placedFurniture ?? [],
    currentDay: saved?.currentDay ?? 1,
    activeTaskId: null,
    showReward: null,

    setScreen: (screen) => set({ screen }),

    addHearts: (n) => {
      set((s) => ({ player: { ...s.player, hearts: s.player.hearts + n } }));
      get().save();
    },

    addStars: (n) => {
      set((s) => ({ player: { ...s.player, stars: s.player.stars + n } }));
      get().save();
    },

    addFurniture: (id) => {
      const furniture = furnitureList.find(f => f.id === id);
      if (!furniture) return;
      set((s) => ({
        player: {
          ...s.player,
          ownedFurniture: [...s.player.ownedFurniture, id],
        },
      }));
      get().save();
    },

    finishTutorial: () => {
      set((s) => ({ player: { ...s.player, tutorialDone: true } }));
      get().save();
    },

    addFriendship: (animalId, amount) => {
      set((s) => ({
        animals: s.animals.map((a) =>
          a.id === animalId
            ? { ...a, friendshipLevel: Math.min(100, a.friendshipLevel + amount) }
            : a
        ),
      }));
      get().save();
    },

    setActiveTask: (taskId) => set({ activeTaskId: taskId }),

    completeTask: (taskId) => {
      set((s) => ({
        player: {
          ...s.player,
          completedTaskIds: [...s.player.completedTaskIds, taskId],
        },
      }));
      get().save();
    },

    placeFurniture: (furnitureId, x, y) => {
      set((s) => ({
        placedFurniture: [...s.placedFurniture, { furnitureId, x, y }],
      }));
      get().save();
    },

    removePlacedFurniture: (index) => {
      set((s) => ({
        placedFurniture: s.placedFurniture.filter((_, i) => i !== index),
      }));
      get().save();
    },

    moveFurniture: (index, x, y) => {
      set((s) => ({
        placedFurniture: s.placedFurniture.map((pf, i) =>
          i === index ? { ...pf, x, y } : pf
        ),
      }));
      get().save();
    },

    showRewardPopup: (type, amount, emoji) => set({ showReward: { type, amount, emoji } }),
    hideRewardPopup: () => set({ showReward: null }),

    save: () => {
      const state = get();
      const saveData: SaveData = {
        player: state.player,
        animals: state.animals,
        placedFurniture: state.placedFurniture,
        currentDay: state.currentDay,
        lastSaved: new Date().toISOString(),
        version: SAVE_VERSION,
      };
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
      } catch {
        // storage full - silently fail
      }
    },

    resetGame: () => {
      localStorage.removeItem(SAVE_KEY);
      set({
        screen: 'title',
        player: defaultPlayer,
        animals: initialAnimals.map(a => ({ ...a })),
        placedFurniture: [],
        currentDay: 1,
        activeTaskId: null,
        showReward: null,
      });
    },
  };
});
