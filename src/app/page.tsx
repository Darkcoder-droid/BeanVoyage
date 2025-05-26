
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Coffee } from 'lucide-react';

export default function WelcomePage() {
  return (
    <div className="flex flex-col items-center justify-center text-center min-h-[calc(100vh-200px)]">
      <Coffee
        className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 text-primary mb-8"
        strokeWidth={1.5} 
      />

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
