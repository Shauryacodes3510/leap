import React, { createContext, useContext } from 'react';

// This context has been refactored to support a permanent dark theme.
// The `useTheme` hook now provides a static 'dark' value, removing the need for a context provider.
// This resolves crashes in components that were still calling `useTheme`.

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // This is now a pass-through component as theme is globally managed by a class on the html tag.
  // It's kept for compatibility in case it's still imported somewhere in the tree.
  return <>{children}</>;
};

export const useTheme = (): ThemeContextType => {
  // Always return 'dark' as the theme is locked.
  // Provide a no-op for toggleTheme to prevent errors in any component that might still call it.
  return {
    theme: 'dark',
    toggleTheme: () => {
        console.warn("Theme is permanently locked to dark mode. Toggle has no effect.");
    },
  };
};