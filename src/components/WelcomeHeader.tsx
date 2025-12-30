
"use client";

import { ThemeToggle } from './ThemeToggle';

export function WelcomeHeader() {
  return (
    <header className="absolute top-0 right-0 p-4 z-10">
        <ThemeToggle />
    </header>
  );
}
