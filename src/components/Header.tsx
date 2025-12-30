
"use client";

import Link from 'next/link';
import { ShoppingCart, User, LogOut, UserCircle, Coffee, ShieldCheck } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { useEffect, useState, useCallback } from 'react';
import type { UserProfile } from '@/lib/types';
import { useRouter, usePathname } from 'next/navigation';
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
import { JourneyLogo } from './JourneyLogo';


export function Header() {
  const { totalItems } = useCart();
  const router = useRouter();
  const pathname = usePathname(); 
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);

  const updateAuthState = useCallback(() => {
    const userLoggedIn = localStorage.getItem('magicmug-isLoggedIn') === 'true';
    const adminLoggedIn = localStorage.getItem('magicmug-isAdminLoggedIn') === 'true';
    
    setIsLoggedIn(userLoggedIn);
    setIsAdmin(adminLoggedIn);

    if (userLoggedIn) {
      const storedUser = localStorage.getItem('magicmug-currentUser');
      if (storedUser) {
        try {
          const profile: UserProfile = JSON.parse(storedUser);
          setUserName(profile.name);
        } catch (error) {
          console.error("Failed to parse user profile from localStorage in Header", error);
          // Clear invalid data
          localStorage.removeItem('magicmug-currentUser');
          localStorage.removeItem('magicmug-isLoggedIn');
          setIsLoggedIn(false);
          setUserName(null);
        }
      }
    } else {
        setUserName(null);
    }
  }, []); 

  useEffect(() => {
    updateAuthState(); 

    const handleStorageChange = (event: StorageEvent) => {
      if (['magicmug-isLoggedIn', 'magicmug-isAdminLoggedIn', 'magicmug-currentUser'].includes(event.key || '')) {
        updateAuthState();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('focus', updateAuthState); // Re-check on focus

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', updateAuthState);
    };
  }, [pathname, updateAuthState]); 

  const handleLogout = () => {
    localStorage.removeItem('magicmug-isLoggedIn');
    localStorage.removeItem('magicmug-isAdminLoggedIn');
    localStorage.removeItem('magicmug-currentUser');
    
    // Use the update function to ensure state changes are picked up
    updateAuthState();

    // Dispatch storage events to notify other tabs/components
    window.dispatchEvent(new StorageEvent('storage', { key: 'magicmug-isLoggedIn' }));
    window.dispatchEvent(new StorageEvent('storage', { key: 'magicmug-isAdminLoggedIn' }));
    window.dispatchEvent(new StorageEvent('storage', { key: 'magicmug-currentUser' }));

    router.push('/auth');
  };

  return (
    <header className="bg-card shadow-lg shadow-accent/10 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2 text-2xl font-bold text-primary" style={{filter: `drop-shadow(0 0 4px hsl(var(--accent)))`}}>
          <div className="w-8 h-8">
            <JourneyLogo stage='bean' isStatic={true} />
          </div>
          <span>Bean Voyage</span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          {isLoggedIn && (
            <Link href="/menu" legacyBehavior passHref>
              <Button variant="ghost" className="px-2 sm:px-4">Menu</Button>
            </Link>
          )}

          {isLoggedIn && (
            <Link href="/cart" legacyBehavior passHref>
              <Button variant="ghost" className="relative px-2 sm:px-3">
                <ShoppingCart size={24} />
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center shadow-[0_0_8px_hsl(var(--accent))]">
                    {totalItems}
                  </span>
                )}
              </Button>
            </Link>
          )}
          
          <ThemeToggle />
          <LanguageToggle /> 

          {isLoggedIn && !isAdmin && (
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
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {isAdmin && (
             <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center gap-2 px-2 sm:px-3">
                        <ShieldCheck size={24} />
                        <span className="hidden sm:inline">Admin</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>Admin Panel</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <Link href="/cafe/dashboard" passHref legacyBehavior>
                        <DropdownMenuItem className="cursor-pointer">
                            <Coffee className="mr-2 h-4 w-4" />
                            <span>Dashboard</span>
                        </DropdownMenuItem>
                    </Link>
                     <Link href="/cafe/menu" passHref legacyBehavior>
                        <DropdownMenuItem className="cursor-pointer">
                            <User className="mr-2 h-4 w-4" />
                            <span>Manage Menu</span>
                        </DropdownMenuItem>
                    </Link>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive">
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Logout</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
          )}
          
          {!isLoggedIn && !isAdmin && (
             <Link href="/auth" legacyBehavior passHref>
              <Button variant="outline" className="px-3 sm:px-4">Login</Button>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

    