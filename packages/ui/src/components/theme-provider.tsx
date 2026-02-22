import { useEffect } from "react";
import { useSettingsStore } from "@/stores/settings";

type Theme = "dark" | "light" | "system";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { appearance } = useSettingsStore();

  // Initialize store and load theme
  useEffect(() => {
    const root = window.document.documentElement;

    root.classList.remove("light", "dark");

    if (appearance.theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
        .matches
        ? "dark"
        : "light";

      root.classList.add(systemTheme);
      return;
    }

    root.classList.add(appearance.theme);
  }, [appearance.theme]);

  return children;
}
