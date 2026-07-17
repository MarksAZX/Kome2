import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
  activeProfileId: string | null;
  setActiveProfileId: (id: string | null) => void;
  isCreatingProfile: boolean;
  activeTab: 'home' | 'food' | 'stats' | 'settings' | 'workout';
  setActiveTab: (tab: 'home' | 'food' | 'stats' | 'settings' | 'workout') => void;
  isLoadingAPI: boolean;
  setIsLoadingAPI: (val: boolean) => void;
  isLoadingDB: boolean;
  setIsLoadingDB: (val: boolean) => void;
  setIsCreatingProfile: (val: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      activeProfileId: null,
      setActiveProfileId: (id) => set({ activeProfileId: id }),
      isCreatingProfile: false,
      activeTab: 'home',
      setActiveTab: (tab) => set({ activeTab: tab }),
      isLoadingAPI: false,
      setIsLoadingAPI: (val) => set({ isLoadingAPI: val }),
      isLoadingDB: false,
      setIsLoadingDB: (val) => set({ isLoadingDB: val }),
      setIsCreatingProfile: (val) => set({ isCreatingProfile: val }),
    }),
    {
      name: 'kome-app-store',
      partialize: (state) => ({ activeProfileId: state.activeProfileId, activeTab: state.activeTab }), // only persist this
    }
  )
);
