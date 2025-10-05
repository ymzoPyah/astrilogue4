import React, { createContext, useContext, ReactNode } from 'react';
import { useAppLogic } from './hooks';
import type { AppLogic } from './hooks';

const AppContext = createContext<AppLogic | null>(null);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const appLogic = useAppLogic();
    return (
        <AppContext.Provider value={appLogic}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};
