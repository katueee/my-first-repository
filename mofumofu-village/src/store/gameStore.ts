import { create } from 'zustand';
import type { Animal, PlacedFurniture, Player, RewardType, Screen, SaveData, Settings } from '../types';
import { initialAnimals } from '../data/animals';
import { getFurnitureById } from '../data/furniture';
import { getTodayDateString } from '../data/constants';
import { setSoundEnabled } from '../utils/sound';

const SAVE_KEY = 'mofumofu-village-save';
const SAVE_VERSION = 2;

const defaultPlayer: Player = {
  hearts: 5,
  stars: 0,
  ownedFurniture: ['flower', 'cushion'],
  completedTaskIds: [],
  tutorialDone: false,
};

const defaultSettings: Settings = {
  soundEnabled: true,
};

function loadSave(): SaveData | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data: SaveData = JSON.parse(raw);
    // v1 → v2 マイグレーション
    if (data.version === 1) {
      data.lastTaskDate = '';
      data.settings = defaultSettings;
      data.version = 2;
    }
    if (data.version !== SAVE_VERSION) return null;
    return data;
  } catch {
    return null;
  }
}

/** 報酬ポップアップの表示データ */
interface RewardPopupData {
  type: RewardType;
  amount: number;
  emoji: string;
}

interface GameState {
  // 状態
  screen: Screen;
  player: Player;
  animals: Animal[];
  placedFurniture: PlacedFurniture[];
  currentDay: number;
  lastTaskDate: string;
  settings: Settings;
  activeTaskId: string | null;
  showReward: RewardPopupData | null;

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
  refreshDailyTasks: () => void;

  // 家具配置
  placeFurniture: (furnitureId: string, x: number, y: number) => void;
  removePlacedFurniture: (index: number) => void;
  moveFurniture: (index: number, x: number, y: number) => void;

  // 設定
  toggleSound: () => void;

  // 報酬演出
  showRewardPopup: (type: RewardType, amount: number, emoji: string) => void;
  hideRewardPopup: () => void;

  // セーブ
  save: () => void;
  resetGame: () => void;
}

export const useGameStore = create<GameState>((set, get) => {
  const saved = loadSave();

  // 初回ロード時にサウンド設定を適用
  const initialSettings = saved?.settings ?? defaultSettings;
  setSoundEnabled(initialSettings.soundEnabled);

  // 初回ロード時に既存の動物リストに新しい動物を追加（v1→v2移行対応）
  const mergeAnimals = (savedAnimals: Animal[]): Animal[] => {
    const result = [...savedAnimals];
    for (const animal of initialAnimals) {
      if (!result.find((a) => a.id === animal.id)) {
        result.push({ ...animal });
      }
    }
    return result;
  };

  return {
    screen: 'title',
    player: saved?.player ?? defaultPlayer,
    animals: saved ? mergeAnimals(saved.animals) : initialAnimals.map((a) => ({ ...a })),
    placedFurniture: saved?.placedFurniture ?? [],
    currentDay: saved?.currentDay ?? 1,
    lastTaskDate: saved?.lastTaskDate ?? '',
    settings: initialSettings,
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
      if (!getFurnitureById(id)) return;
      set((s) => ({
        player: { ...s.player, ownedFurniture: [...s.player.ownedFurniture, id] },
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
        player: { ...s.player, completedTaskIds: [...s.player.completedTaskIds, taskId] },
      }));
      get().save();
    },

    refreshDailyTasks: () => {
      const today = getTodayDateString();
      const state = get();
      if (state.lastTaskDate !== today) {
        set((s) => ({
          player: { ...s.player, completedTaskIds: [] },
          currentDay: s.currentDay + (s.lastTaskDate ? 1 : 0),
          lastTaskDate: today,
        }));
        get().save();
      }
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

    toggleSound: () => {
      set((s) => {
        const newEnabled = !s.settings.soundEnabled;
        setSoundEnabled(newEnabled);
        return { settings: { ...s.settings, soundEnabled: newEnabled } };
      });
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
        lastTaskDate: state.lastTaskDate,
        settings: state.settings,
        lastSaved: new Date().toISOString(),
        version: SAVE_VERSION,
      };
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
      } catch {
        // storage full
      }
    },

    resetGame: () => {
      localStorage.removeItem(SAVE_KEY);
      setSoundEnabled(true);
      set({
        screen: 'title',
        player: defaultPlayer,
        animals: initialAnimals.map((a) => ({ ...a })),
        placedFurniture: [],
        currentDay: 1,
        lastTaskDate: '',
        settings: defaultSettings,
        activeTaskId: null,
        showReward: null,
      });
    },
  };
});
