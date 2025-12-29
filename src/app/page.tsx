"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { JourneyLogo } from '@/components/JourneyLogo';
import { ArrowDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function WelcomePage() {
  const [scrollPosition, setScrollPosition] = useState(0);
  const journeyStage = scrollPosition > 150 ? 'mug' : 'bean';

  useEffect(() => {
    const handleScroll = () => {
      setScrollPosition(window.scrollY);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
              <p className="text-xl text-muted-foreground mb-8 max-w-md">
                Your journey from bean to mug begins now.
              </p>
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
