import React, { createContext, useContext, useState } from 'react';
import { mockStores } from '@/data/mockData';
import type { Store } from '@/types';

interface StoreContextType {
  selectedStore: string; // 'all' or store id
  setSelectedStore: (id: string) => void;
  stores: Store[];
}

const StoreContext = createContext<StoreContextType | null>(null);

export const useStoreContext = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStoreContext must be used within StoreProvider');
  return ctx;
};

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedStore, setSelectedStore] = useState<string>('all');

  return (
    <StoreContext.Provider value={{ selectedStore, setSelectedStore, stores: mockStores }}>
      {children}
    </StoreContext.Provider>
  );
};
