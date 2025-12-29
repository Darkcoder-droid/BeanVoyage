
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { NeonMugLogo } from '@/components/NeonMugLogo';

export default function WelcomePage() {
  return (
    <div className="flex flex-col items-center justify-center text-center min-h-[calc(100vh-200px)]">
      
      <NeonMugLogo />

      <h1 
        className="text-5xl font-bold mb-4 text-primary animate-neon-flicker"
        style={{
          color: 'hsl(var(--primary-foreground))'
        }}
      >
        Welcome to Neon Mug!
      </h1>
      <p className="text-xl text-muted-foreground mb-8 max-w-md">
        Your daily brew, reimagined.
      </p>
      <Link href="/auth" passHref>
        <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground text-lg shadow-[0_0_15px_hsl(var(--primary))] hover:shadow-[0_0_25px_hsl(var(--primary))] transition-shadow">
          Get Started
        </Button>
      </Link>
    </div>
  );
}
