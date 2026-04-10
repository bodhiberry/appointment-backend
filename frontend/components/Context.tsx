'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

type AppContextType = {
  language: string | null;
  setLanguage: (language: string | null) => void;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

type Props = {
  children: ReactNode;
};

export const AppProvider = ({ children }: Props) => {
  const [language, setLanguage] = useState<string | null>(null);

  return (
    <AppContext.Provider value={{ language, setLanguage }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
};