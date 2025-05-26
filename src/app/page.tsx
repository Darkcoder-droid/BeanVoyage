
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import Image from 'next/image';

export default function WelcomePage() {
  return (
    <div className="flex flex-col items-center justify-center text-center min-h-[calc(100vh-200px)]">
      <Image 
        src="https://placehold.co/300x300.png" 
        alt="BrewBuddy Logo" 
        width={200} 
        height={200} 
        className="mb-8 rounded-full shadow-lg"
        data-ai-hint="coffee cup logo" 
      />
      <h1 className="text-5xl font-bold mb-4 text-primary">Welcome to BrewBuddy!</h1>
      <p className="text-xl text-muted-foreground mb-8 max-w-md">
        Your personal coffee assistant for Starbucks India. Get menu suggestions based on your allergies and enjoy your favorite brew.
      </p>
      <Link href="/auth" passHref>
        <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
          Get Started
        </Button>
      </Link>
    </div>
  );
}
