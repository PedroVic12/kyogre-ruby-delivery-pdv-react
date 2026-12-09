import { useEffect, useState } from "react";

const STORAGE_KEY = "bix-rio-theme";

export function useThemeController() {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    setTheme(window.localStorage.getItem(STORAGE_KEY) === "dark" ? "dark" : "light");
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === "light" ? "dark" : "light"));
  };

  return { theme, toggleTheme };
}
