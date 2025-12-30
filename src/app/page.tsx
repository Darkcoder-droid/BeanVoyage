
"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { JourneyLogo } from '@/components/JourneyLogo';
import { ArrowDown, LogOut, Sun, Moon } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

export default function WelcomePage() {
  const router = useRouter();
  const [scrollPosition, setScrollPosition] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const journeyStage = scrollPosition > 150 ? 'mug' : 'bean';

  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Set initial theme based on localStorage or system preference
  useEffect(() => {
    const storedTheme = localStorage.getItem('magicmug-theme') as 'light' | 'dark' | null;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = storedTheme || (prefersDark ? 'dark' : 'light');
    setTheme(initialTheme);
  }, []);

  // Apply theme to the document
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
    }
    localStorage.setItem('magicmug-theme', theme);
  }, [theme]);


  useEffect(() => {
    const userLoggedIn = localStorage.getItem('magicmug-isLoggedIn') === 'true';
    setIsLoggedIn(userLoggedIn);

    const handleScroll = () => {
      setScrollPosition(window.scrollY);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('magicmug-isLoggedIn');
    localStorage.removeItem('magicmug-isAdminLoggedIn');
    localStorage.removeItem('magicmug-currentUser');
    window.dispatchEvent(new StorageEvent('storage', { key: 'magicmug-isLoggedIn' }));
    setIsLoggedIn(false);
    // No need to push, just update state and let the page re-render
  };

  if (isLoggedIn) {
     return (
      <div className="flex flex-col items-center justify-center text-center h-[60vh]">
        <div className="w-48 h-48 mb-6">
           <JourneyLogo stage='mug' isStatic={true} />
        </div>
        <h1 className="text-4xl font-bold mb-4 text-primary">You are already logged in.</h1>
        <p className="text-lg text-muted-foreground mb-8 max-w-md">
          You can continue browsing the menu or log out to return to the welcome screen.
        </p>
        <div className="flex gap-4">
           <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="lg">
                    <LogOut className="mr-2 h-5 w-5" /> Logout
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure you want to log out?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Logging out will end your current session and you will need to sign in again to access your profile and cart.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Stay Logged In</AlertDialogCancel>
                  <AlertDialogAction onClick={handleLogout} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">
                    Confirm Logout
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          <Link href="/menu">
            <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
              Go to Menu
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative text-center">
      {/* Spacer to allow for scrolling */}
      <div className="h-[200vh]">
        
        {/* Sticky Container for the animation and text */}
        <div className="sticky top-[10vh] h-[80vh] flex flex-col items-center justify-center">

          {/* Logo */}
          <div className={cn(
            "w-64 h-64 md:w-72 md:h-72 mb-4 transition-opacity duration-1000",
            journeyStage === 'mug' ? 'opacity-100' : 'opacity-100'
          )}>
            <JourneyLogo stage={journeyStage} />
          </div>

          {/* Text content that fades in/out */}
          <div className="relative w-full h-48">
            {/* Initial Text */}
            <div className={cn(
              "absolute inset-0 flex flex-col items-center justify-start transition-opacity duration-700",
              journeyStage === 'bean' ? 'opacity-100' : 'opacity-0'
            )}>
              <h1 
                className="text-5xl font-bold mb-4 text-primary"
                style={{ filter: `drop-shadow(0 0 8px hsl(var(--accent) / 0.5))` }}
              >
                Welcome to Bean Voyage
              </h1>
              <p className="text-xl text-muted-foreground mb-6 max-w-md">
                Your journey from bean to mug begins now.
              </p>

              {/* Cozy Theme Toggle */}
              <div
                className="flex items-center space-x-3 bg-card/50 backdrop-blur-sm p-3 rounded-full border border-border mb-6"
                onClick={(e) => e.stopPropagation()} // Stop click from bubbling up
              >
                <Sun className={cn("h-5 w-5 transition-colors", theme === 'light' ? 'text-accent' : 'text-muted-foreground')} />
                <Switch
                  id="theme-toggle"
                  checked={theme === 'dark'}
                  onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                  aria-label="Toggle between light and dark mode"
                />
                <Moon className={cn("h-5 w-5 transition-colors", theme === 'dark' ? 'text-accent' : 'text-muted-foreground')} />
              </div>


              <div className="flex flex-col items-center animate-bounce">
                <span className="text-sm text-accent">Scroll to Begin</span>
                <ArrowDown className="h-6 w-6 text-accent" />
              </div>
            </div>

            {/* Final Text & Button */}
            <div className={cn(
              "absolute inset-0 flex flex-col items-center justify-start transition-opacity duration-700",
              journeyStage === 'mug' ? 'opacity-100' : 'opacity-0'
            )}>
              <h1 
                className="text-5xl font-bold mb-4 text-primary"
                style={{ filter: `drop-shadow(0 0 8px hsl(var(--accent) / 0.5))` }}
              >
                Your Mug Awaits
              </h1>
              <p className="text-xl text-muted-foreground mb-8 max-w-md">
                You've arrived. Let's get you signed in.
              </p>
              <Link href="/auth" passHref>
                <Button 
                  size="lg" 
                  className="bg-accent hover:bg-accent/90 text-accent-foreground text-lg shadow-[0_0_15px_hsl(var(--accent))] hover:shadow-[0_0_25px_hsl(var(--accent))] transition-all"
                >
                  Enter the Cafe
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
