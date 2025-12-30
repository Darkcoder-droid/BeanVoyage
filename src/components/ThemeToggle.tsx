
"use client";

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Moon, Sun } from 'lucide-react';

export function ThemeToggle() {
  // Initialize state with a default that won't cause a flash on server.
  const [theme, setThemeState] = useState<'light' | 'dark' | null>(null);

  useEffect(() => {
    // This effect runs only on the client, after hydration.
    const storedTheme = localStorage.getItem('magicmug-theme') as 'light' | 'dark' | null;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = storedTheme || (prefersDark ? 'dark' : 'light');
    setMode(initialTheme, false); // Set mode without saving, as it's already saved or derived.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setMode = (newTheme: 'light' | 'dark', save = true) => {
    setThemeState(newTheme);
    if (save) {
      localStorage.setItem('magicmug-theme', newTheme);
    }
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
    }
  };

  const toggleTheme = () => {
    if (theme) {
      setMode(theme === 'light' ? 'dark' : 'light');
    }
  };

  // Render nothing on the server to avoid hydration mismatch.
  if (theme === null) {
    return <div className="h-9 w-9" />; // Placeholder to prevent layout shift
  }

  return (
    <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
      {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
    </Button>
  );
}
