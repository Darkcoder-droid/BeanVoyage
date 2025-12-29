
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CosmosCafeLogo } from '@/components/CosmosCafeLogo';

export default function WelcomePage() {
  return (
    <div className="flex flex-col items-center justify-center text-center min-h-[calc(100vh-200px)]">
      
      <CosmosCafeLogo />

      <h1 
        className="text-5xl font-bold mb-4 text-primary"
        style={{
            filter: `drop-shadow(0 0 6px hsl(var(--primary))) drop-shadow(0 0 15px hsl(var(--accent)))`
        }}
      >
        Welcome to The Daily Grind
      </h1>
      <p className="text-xl text-muted-foreground mb-8 max-w-md">
        Your daily dose of sunshine in a cup.
      </p>
      <Link href="/auth" passHref>
        <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground text-lg shadow-[0_0_15px_hsl(var(--accent))] hover:shadow-[0_0_25px_hsl(var(--accent))] transition-shadow">
          Start Your Day
        </Button>
      </Link>
    </div>
  );
}
