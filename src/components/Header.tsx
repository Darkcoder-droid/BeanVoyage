
"use client";

import Link from 'next/link';
import { ShoppingCart, Coffee } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';

export function Header() {
  const { totalItems } = useCart();

  return (
    <header className="bg-card shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2 text-2xl font-bold text-primary">
          <Coffee size={28} />
          <span>Magic Mug</span>
        </Link>
        <nav className="flex items-center gap-4">
          <Link href="/menu" legacyBehavior passHref>
            <Button variant="ghost">Menu</Button>
          </Link>
          <Link href="/cart" legacyBehavior passHref>
            <Button variant="ghost" className="relative">
              <ShoppingCart size={24} />
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Button>
          </Link>
          <Link href="/auth" legacyBehavior passHref>
            <Button variant="outline">Login/Signup</Button>
          </Link>
        </nav>
      </div>
    </header>
  );
}
