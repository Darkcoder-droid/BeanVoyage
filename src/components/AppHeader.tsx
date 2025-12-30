
'use client';

import { usePathname } from 'next/navigation';
import { Header } from './Header';

export function AppHeader() {
  const pathname = usePathname();

  // Don't render the header on the homepage
  if (pathname === '/') {
    return null;
  }

  return <Header />;
}
