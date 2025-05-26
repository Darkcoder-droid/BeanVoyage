
"use client";

import Link from 'next/link';
import { ShoppingCart, Coffee, User, LogOut, UserCircle } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import type { UserProfile } from '@/lib/types';
import { useRouter } from 'next/navigation';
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


export function Header() {
  const { totalItems } = useCart();
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);

  useEffect(() => {
    const updateAuthState = () => {
      const currentIsLoggedInStorage = localStorage.getItem('magicmug-isLoggedIn') === 'true';
      let determinedIsLoggedIn = currentIsLoggedInStorage;
      let determinedUserName: string | null = null;

      if (currentIsLoggedInStorage) {
        const storedUser = localStorage.getItem('magicmug-user');
        if (storedUser) {
          try {
            const profile: UserProfile = JSON.parse(storedUser);
            determinedUserName = profile.name;
            // determinedIsLoggedIn remains true
          } catch (error) {
            console.error("Failed to parse user profile from localStorage in Header", error);
            localStorage.removeItem('magicmug-user');
            localStorage.removeItem('magicmug-isLoggedIn');
            determinedIsLoggedIn = false; // Mark as logged out due to error
            determinedUserName = null;
          }
        } else {
          // 'magicmug-isLoggedIn' is 'true', but no 'magicmug-user'. This is an inconsistent state.
          localStorage.removeItem('magicmug-isLoggedIn'); // Clean up inconsistent state
          determinedIsLoggedIn = false; // Force logout
          determinedUserName = null;
        }
      } else {
        // currentIsLoggedInStorage is false, so user is not logged in
        determinedIsLoggedIn = false;
        determinedUserName = null;
      }

      setIsLoggedIn(determinedIsLoggedIn);
      setUserName(determinedUserName);
    };

    updateAuthState(); // Initial check

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'magicmug-isLoggedIn' || event.key === 'magicmug-user') {
        updateAuthState();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    
    // Re-check auth state when the window gains focus, useful for tab switching
    window.addEventListener('focus', updateAuthState); 

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', updateAuthState);
    };
  }, []); 

  const handleLogout = () => {
    localStorage.removeItem('magicmug-isLoggedIn');
    localStorage.removeItem('magicmug-user');
    setIsLoggedIn(false);
    setUserName(null);
    router.push('/auth');
    // Dispatch storage event so other tabs/components also react to logout
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'magicmug-isLoggedIn', 
      oldValue: 'true',
      newValue: null,
      storageArea: localStorage,
    }));
  };

  return (
    <header className="bg-card shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2 text-2xl font-bold text-primary">
          <Coffee size={28} />
          <span>Magic Mug</span>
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
                    <span className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center">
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
                  {userName && <span className="hidden sm:inline">Hey, {userName.split(' ')[0]}!</span>}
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
