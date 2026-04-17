"use client";

import { useThemeStore } from "@/stores/theme";
import { useEffect } from "react";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { theme, isDarkMode } = useThemeStore();

  useEffect(() => {
    // Add theme class to body
    document.body.className = `theme-${theme} ${isDarkMode ? 'dark' : ''}`;
  }, [theme, isDarkMode]);

  return <>{children}</>;
}
