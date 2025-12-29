
"use client";

import Link from 'next/link';
import { ShoppingCart, User, LogOut, UserCircle } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { useEffect, useState, useCallback } from 'react';
import type { UserProfile } from '@/lib/types';
import { useRouter, usePathname } from 'next/navigation'; // Import usePathname
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';
import { CosmosCafeLogo } from './CosmosCafeLogo';


export function Header() {
  const { totalItems } = useCart();
  const router = useRouter();
  const pathname = usePathname(); // Get current pathname
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);

  const updateAuthState = useCallback(() => {
    const currentIsLoggedInStorage = localStorage.getItem('magicmug-isLoggedIn') === 'true';
    let determinedIsLoggedIn = false;
    let determinedUserName: string | null = null;

    if (currentIsLoggedInStorage) {
      const storedUser = localStorage.getItem('magicmug-user');
      if (storedUser) {
        try {
          const profile: UserProfile = JSON.parse(storedUser);
          determinedUserName = profile.name;
          determinedIsLoggedIn = true;
        } catch (error) {
          console.error("Failed to parse user profile from localStorage in Header", error);
          localStorage.removeItem('magicmug-user');
          localStorage.removeItem('magicmug-isLoggedIn');
          determinedIsLoggedIn = false; 
          determinedUserName = null;
        }
      } else {
        localStorage.removeItem('magicmug-isLoggedIn');
        determinedIsLoggedIn = false;
      }
    }
    
    setIsLoggedIn(determinedIsLoggedIn);
    setUserName(determinedUserName);
  }, [setIsLoggedIn, setUserName]); // Dependencies for useCallback

  useEffect(() => {
    updateAuthState(); // Call on mount and when pathname changes

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'magicmug-isLoggedIn' || event.key === 'magicmug-user') {
        updateAuthState();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('focus', updateAuthState); // Re-check on focus

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', updateAuthState);
    };
  }, [pathname, updateAuthState]); // Add pathname and updateAuthState (from useCallback) to dependency array

  const handleLogout = () => {
    setIsLoggedIn(false); 
    setUserName(null);   
    const oldUserName = localStorage.getItem('magicmug-user');
    localStorage.removeItem('magicmug-isLoggedIn');
    localStorage.removeItem('magicmug-user');
    
    // Dispatch storage events to notify other tabs/components if necessary
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'magicmug-isLoggedIn', 
      oldValue: 'true',
      newValue: null,
      storageArea: localStorage,
    }));
    if (oldUserName) {
        window.dispatchEvent(new StorageEvent('storage', {
          key: 'magicmug-user',
          oldValue: oldUserName, 
          newValue: null,
          storageArea: localStorage,
        }));
    }

    router.push('/auth');
  };

  return (
    <header className="bg-card shadow-lg shadow-primary/10 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2 text-2xl font-bold text-primary" style={{filter: `drop-shadow(0 0 4px hsl(var(--primary)))`}}>
          <svg viewBox="0 0 100 100" className="w-8 h-8">
            <g transform="translate(0, 10)">
                <path d="M25,35 C25,55 75,55 75,35 L75,70 C75,80 25,80 25,70 Z" stroke="hsl(var(--primary))" strokeWidth="6" fill="transparent" />
                <ellipse cx="50" cy="35" rx="30" ry="8" stroke="hsl(var(--accent))" strokeWidth="4" fill="transparent" />
            </g>
          </svg>
          <span>The Daily Grind</span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          {isLoggedIn && (
            <>
              <Link href="/menu" legacyBehavior passHref>
                <Button variant="ghost" className="px-2 sm:px-4">Menu</Button>
              </Link>
              <Link href="/cart" legacyBehavior passHref>
                <Button variant="ghost" className="relative px-2 sm:px-3">
                  <ShoppingCart size={24} />
                  {totalItems > 0 && (
                    <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center shadow-[0_0_8px_hsl(var(--primary))]">
                      {totalItems}
                    </span>
                  )}
                </Button>
              </Link>
            </>
          )}
          
          <ThemeToggle />
          <LanguageToggle /> 

          {isLoggedIn ? (
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 px-2 sm:px-3">
                  <UserCircle size={24} />
                  {userName && <span className="hidden sm:inline">Hey, {userName}!</span>}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <Link href="/profile" passHref legacyBehavior>
                  <DropdownMenuItem className="cursor-pointer">
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                </Link>
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href="/auth" legacyBehavior passHref>
              <Button variant="outline" className="px-3 sm:px-4">Login/Signup</Button>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
