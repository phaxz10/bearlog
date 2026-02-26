"use client";

import { useCallback, useEffect, useState } from "react";

export type Theme = "light" | "dark";

function isTheme(value: string | null | undefined): value is Theme {
  return value === "light" || value === "dark";
}

function applyTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
  // biome-ignore lint/suspicious/noDocumentCookie: Theme must be readable in server-side layout rendering.
  document.cookie = `theme=${theme}; path=/; max-age=31536000; samesite=lax`;
}

function resolveInitialTheme(): Theme {
  const htmlTheme = document.documentElement.getAttribute("data-theme");
  if (isTheme(htmlTheme)) {
    return htmlTheme;
  }

  const savedTheme = localStorage.getItem("theme");
  if (isTheme(savedTheme)) {
    return savedTheme;
  }

  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  return prefersDark ? "dark" : "light";
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const resolvedTheme = resolveInitialTheme();
    setThemeState(resolvedTheme);
    applyTheme(resolvedTheme);
    setMounted(true);

    const observer = new MutationObserver(() => {
      const nextTheme = document.documentElement.getAttribute("data-theme");
      if (isTheme(nextTheme)) {
        setThemeState(nextTheme);
      }
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemThemeChange = () => {
      const savedTheme = localStorage.getItem("theme");
      if (!isTheme(savedTheme)) {
        const nextTheme: Theme = mediaQuery.matches ? "dark" : "light";
        setThemeState(nextTheme);
        applyTheme(nextTheme);
      }
    };

    mediaQuery.addEventListener("change", handleSystemThemeChange);

    return () => {
      observer.disconnect();
      mediaQuery.removeEventListener("change", handleSystemThemeChange);
    };
  }, []);

  const setTheme = useCallback((nextTheme: Theme) => {
    setThemeState(nextTheme);
    applyTheme(nextTheme);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  return { theme, mounted, setTheme, toggleTheme };
}
