import { create } from 'zustand';
import type { FamilyWithMembers } from '@family-os/shared';

interface FamilyState {
  currentFamily: FamilyWithMembers | null;
  families: FamilyWithMembers[];
  setCurrentFamily: (family: FamilyWithMembers) => void;
  setFamilies: (families: FamilyWithMembers[]) => void;
  clear: () => void;
}

export const useFamilyStore = create<FamilyState>((set) => ({
  currentFamily: null,
  families: [],

  setCurrentFamily: (family) => set({ currentFamily: family }),
  setFamilies: (families) => set({ families }),
  clear: () => set({ currentFamily: null, families: [] }),
}));
