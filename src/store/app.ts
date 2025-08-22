
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface AppState {
  currentShopId: string | null;
  setCurrentShopId: (shopId: string | null) => void;
  theme: 'light' | 'dark' | 'system';
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  isLocked: boolean;
  setIsLocked: (isLocked: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      currentShopId: null,
      setCurrentShopId: (shopId) => set({ currentShopId: shopId }),
      theme: 'system',
      setTheme: (theme) => set({ theme }),
      isSidebarOpen: true,
      toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
      isLocked: true,
      setIsLocked: (isLocked) => set({ isLocked }),
    }),
    {
      name: 'shop-manager-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ ...state, isLocked: true }), // Always start locked
    }
  )
);
