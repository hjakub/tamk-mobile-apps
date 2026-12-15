import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface ConversionHistoryItem {
  id: string;
  amount: string;
  fromCurrency: string;
  toCurrency: string;
  converted: string;
  rate: number;
  timestamp: string;
}

interface HistoryState {
  history: ConversionHistoryItem[];
  addEntry: (entry: ConversionHistoryItem) => void;
  deleteEntry: (id: string) => void;
  clearHistory: () => void;
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set) => ({
      history: [],
      addEntry: (entry) =>
        set((state) => ({
          history: [entry, ...state.history],
        })),
      deleteEntry: (id) =>
        set((state) => ({
          history: state.history.filter((item) => item.id !== id),
        })),
      clearHistory: () => set({ history: [] }),
    }),
    {
      name: 'rate-converter-history',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);