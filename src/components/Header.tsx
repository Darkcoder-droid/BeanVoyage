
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
    const loggedInStatus = localStorage.getItem('magicmug-isLoggedIn') === 'true';
    setIsLoggedIn(loggedInStatus);
    if (loggedInStatus) {
      const storedUser = localStorage.getItem('magicmug-user');
      if (storedUser) {
        const profile: UserProfile = JSON.parse(storedUser);
        setUserName(profile.name);
      }
    } else {
      setUserName(null);
    }
  }, []); // Runs on mount and when client-side navigation might occur

  // Listen to storage changes to update header dynamically (e.g., after login/logout)
  useEffect(() => {
    const handleStorageChange = () => {
      const loggedInStatus = localStorage.getItem('magicmug-isLoggedIn') === 'true';
      setIsLoggedIn(loggedInStatus);
      if (loggedInStatus) {
        const storedUser = localStorage.getItem('magicmug-user');
        if (storedUser) {
          const profile: UserProfile = JSON.parse(storedUser);
          setUserName(profile.name);
        }
      } else {
        setUserName(null);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    // Also check on focus in case login happened in another tab
    window.addEventListener('focus', handleStorageChange); 
    
    // Initial check in case of direct navigation or refresh
    handleStorageChange();


    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleStorageChange);
    };
  }, []);


  const handleLogout = () => {
    localStorage.removeItem('magicmug-isLoggedIn');
    localStorage.removeItem('magicmug-user');
    // localStorage.removeItem('magicmug-cart'); // Cart can persist optionally
    setIsLoggedIn(false);
    setUserName(null);
    router.push('/auth');
    // Manually trigger a storage event for other tabs or components listening
    window.dispatchEvent(new Event("storage"));
  };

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
          {isLoggedIn ? (
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2">
                  <UserCircle size={24} />
                  <span className="hidden sm:inline">Hey, {userName ? userName.split(' ')[0] : 'User'}!</span>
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
