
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
} from "@/components/ui/dropdown-menu"


export function Header() {
  const { totalItems } = useCart();
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);

  useEffect(() => {
    const updateAuthState = () => {
      const loggedInStatus = localStorage.getItem('magicmug-isLoggedIn') === 'true';
      setIsLoggedIn(loggedInStatus);
      if (loggedInStatus) {
        const storedUser = localStorage.getItem('magicmug-user');
        if (storedUser) {
          try {
            const profile: UserProfile = JSON.parse(storedUser);
            setUserName(profile.name);
          } catch (error) {
            console.error("Failed to parse user profile from localStorage", error);
            // Clear potentially corrupted data and log out
            localStorage.removeItem('magicmug-user');
            localStorage.removeItem('magicmug-isLoggedIn');
            setIsLoggedIn(false);
            setUserName(null);
          }
        } else {
          // If loggedInStatus is true but no user data, something is inconsistent.
          // Treat as logged out to be safe.
          setIsLoggedIn(false);
          setUserName(null);
          localStorage.removeItem('magicmug-isLoggedIn');
        }
      } else {
        setUserName(null);
      }
    };

    updateAuthState(); // Initial check on mount

    window.addEventListener('storage', updateAuthState); // Listen for changes in other tabs
    window.addEventListener('focus', updateAuthState); // Listen for changes when tab regains focus

    return () => {
      window.removeEventListener('storage', updateAuthState);
      window.removeEventListener('focus', updateAuthState);
    };
  }, []); // Empty dependency array ensures this effect runs once on mount for setup

  const handleLogout = () => {
    localStorage.removeItem('magicmug-isLoggedIn');
    localStorage.removeItem('magicmug-user');
    setIsLoggedIn(false);
    setUserName(null);
    router.push('/auth');
    // Dispatch a storage event to ensure other tabs/components update
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'magicmug-isLoggedIn', // Simulate a change to this key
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
        <nav className="flex items-center gap-4">
          {isLoggedIn && (
            <>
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
            </>
          )}
          
          {isLoggedIn ? (
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2">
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
              <Button variant="outline">Login/Signup</Button>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
