"use client";

import { Moon, Sun } from "lucide-react";
import { useMounted, useTheme } from "./theme-provider";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const mounted = useMounted();

  const label = !mounted ? "Theme" : theme === "dark" ? "Light" : "Dark";
  const next = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`.trim()}
      onClick={toggleTheme}
      aria-label={mounted ? `Switch to ${next} mode` : "Toggle theme"}
    >
      {mounted && theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
      <span>{label}</span>
    </button>
  );
}
