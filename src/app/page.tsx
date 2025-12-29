
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BeanVoyageLogo } from '@/components/BeanVoyageLogo';

export default function WelcomePage() {
  return (
    <div className="flex flex-col items-center justify-center text-center min-h-[calc(100vh-200px)]">
      
      <div className="w-64 h-64 md:w-72 md:h-72 mb-4">
        <BeanVoyageLogo />
      </div>

      <h1 
        className="text-5xl font-bold mb-4 text-primary"
        style={{
            filter: `drop-shadow(0 0 8px hsl(var(--accent))) drop-shadow(0 0 20px hsl(var(--primary)))`
        }}
      >
        Welcome to Bean Voyage
      </h1>
      <p className="text-xl text-muted-foreground mb-8 max-w-md">
        Your cosmic journey from bean to mug begins here.
      </p>
      <Link href="/auth" passHref>
        <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground text-lg shadow-[0_0_15px_hsl(var(--accent))] hover:shadow-[0_0_25px_hsl(var(--accent))] transition-shadow">
          Start Your Voyage
        </Button>
      </Link>
    </div>
  );
}
