
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function WelcomePage() {
  return (
    <div className="flex flex-col items-center justify-center text-center min-h-[calc(100vh-200px)]">
      {/* Custom Magic Mug SVG Logo - Refined Attempt */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 100 100"
        className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 text-primary mb-8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Saucer - refined fill and stroke */}
        <ellipse cx="50" cy="80" rx="35" ry="8" fill="currentColor" fillOpacity="0.15" strokeWidth="1.5"/>

        {/* Mug Body */}
        <path d="M25 75C25 55 30 40 50 40C70 40 75 55 75 75" />
        
        {/* Mug Top Rim */}
        <ellipse cx="50" cy="40" rx="25" ry="7" strokeWidth="2.5"/>

        {/* Handle with Heart */}
        <path d="M75 50C85 45 90 50 90 60C90 70 85 75 75 70" />
        {/* Heart on handle */}
        <path d="M88 58C88 56 86 55 84 56C82 57 82 59 84 60C86 61 88 60 88 58Z" strokeWidth="1.5" fill="currentColor" />
        
        {/* Steam Swirl - refined path for a more fluid 'S' curve */}
        <path d="M43 33 C 38 20, 55 16, 58 26 C 61 36, 50 42, 48 30" strokeWidth="2.5"/>

        {/* Sparkles (4-point diamonds) - refined stroke */}
        <path d="M30 15 L33 20 L30 25 L27 20 Z" fill="currentColor" strokeWidth="0.5"/>
        <path d="M22 10 L24 13 L22 16 L20 13 Z" fill="currentColor" strokeWidth="0.5"/>
        <path d="M38 8 L40 11 L38 14 L36 11 Z" fill="currentColor" strokeWidth="0.5"/>
      </svg>

      <h1 className="text-5xl font-bold mb-4 text-primary">Welcome to Magic Mug!</h1>
      <p className="text-xl text-muted-foreground mb-8 max-w-md">
        snpsu special
      </p>
      <Link href="/auth" passHref>
        <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
          Get Started
        </Button>
      </Link>
    </div>
  );
}
