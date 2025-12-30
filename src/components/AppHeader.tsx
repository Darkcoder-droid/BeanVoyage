
'use client';

import { usePathname } from 'next/navigation';
import { Header } from './Header';

export function AppHeader() {
  const pathname = usePathname();

  // The welcome page has its own minimal header now
  if (pathname === '/') {
    return null;
  }

  return <Header />;
}
