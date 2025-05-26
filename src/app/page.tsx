
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import Image from 'next/image';

export default function WelcomePage() {
  return (
    <div className="flex flex-col items-center justify-center text-center min-h-[calc(100vh-200px)]">
      <Image
        src="https://placehold.co/200x200.png"
        alt="Magic Mug Logo"
        width={200}
        height={200}
        className="mb-8 shadow-lg"
        data-ai-hint="magic mug logo"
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
