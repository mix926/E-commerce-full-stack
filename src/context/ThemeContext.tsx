'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

/**
 * Theme contract:
 *  - 'light' renders Pattern 1 (Cloud White · Cobalt · Sunshine) via the `:root` tokens.
 *  - 'dark'  renders Pattern 2 (Charcoal · Sage · Tangerine) via the `.dark` tokens.
 * The root <html> element carries exactly one of these states at all times:
 * `.dark` present => Pattern 2, absent => Pattern 1. Nothing in between exists.
 */

const STORAGE_KEY = 'theme';

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (t: Theme) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'light',
  toggleTheme: () => {},
  setTheme: () => {},
  isDark: false,
});

function applyTheme(t: Theme) {
  const root = document.documentElement;
  // Strict switch: dark => Pattern 2 class set, light => Pattern 1 (class removed).
  root.classList.toggle('dark', t === 'dark');
  // Keep native UI (scrollbars, form controls) aligned with the active pattern.
  root.style.colorScheme = t;
}

function persistTheme(t: Theme) {
  try {
    localStorage.setItem(STORAGE_KEY, t);
  } catch {
    // Private mode / storage disabled — the in-memory + DOM state still switch patterns.
  }
}

function readStoredTheme(): Theme | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'dark' || saved === 'light' ? saved : null;
  } catch {
    return null;
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // The inline bootstrap script in the root layout has already applied the
  // correct `.dark` class before hydration, so seed state from the DOM. This
  // keeps React, the DOM, and the active pattern in agreement with no flash
  // and no revert to a default state.
  const [theme, setThemeState] = useState<Theme>('light');

  useEffect(() => {
    const fromDom: Theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    // DOM wins: it was resolved (storage > OS preference) by the bootstrap script.
    const resolved: Theme =
      fromDom === 'dark'
        ? 'dark'
        : (readStoredTheme() ?? (prefersDark ? 'dark' : 'light'));
    if (resolved !== fromDom) applyTheme(resolved);
    // One-shot reconciliation with the pre-paint bootstrap state; not a
    // cascading-render pattern. Paint is already correct before hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setThemeState(resolved);
  }, []);

  function setTheme(next: Theme) {
    applyTheme(next);
    persistTheme(next);
    setThemeState(next);
  }

  function toggleTheme() {
    // Flip strictly between the two pattern states.
    setThemeState((prev) => {
      const next: Theme = prev === 'light' ? 'dark' : 'light';
      applyTheme(next);
      persistTheme(next);
      return next;
    });
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme, isDark: theme === 'dark' }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
