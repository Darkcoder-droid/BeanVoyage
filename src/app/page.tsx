
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function WelcomePage() {
  return (
    <div className="flex flex-col items-center justify-center text-center min-h-[calc(100vh-200px)]">
      {/* Custom Magic Mug SVG Logo */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 100 100"
        className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 text-primary mb-8"
        fill="none"
        stroke="currentColor"
        strokeWidth="3" // Adjusted stroke width for better visibility
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Mug Body */}
        <path d="M20 35h50a10 10 0 0 1 10 10v30a10 10 0 0 1 -10 10h-50a10 10 0 0 1 -10 -10v-30a10 10 0 0 1 10 -10z" />
        {/* Mug Handle */}
        <path d="M80 45h5a5 5 0 0 1 5 5v20a5 5 0 0 1 -5 5h-5" />
        
        {/* Small Star 1 (4-point) */}
        <path 
          d="M48 15 L50 20 L52 15 L50 10 Z" 
          fill="currentColor" 
          strokeWidth="1"
        />
        {/* Small Star 2 (4-point) */}
        <path 
          d="M38 22 L40 27 L42 22 L40 17 Z" 
          fill="currentColor" 
          strokeWidth="1"
        />
         {/* Sparkle/Gleam on mug */}
        <path d="M30 45 Q35 42 40 45" strokeWidth="1.5" />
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
