
"use client";

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface PaymentProcessingProps {
  onComplete: () => void;
}

export function PaymentProcessing({ onComplete }: PaymentProcessingProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          // Defer the onComplete call to the next event loop tick
          setTimeout(onComplete, 0); 
          return 100;
        }
        return prev + 20; // Simulate 5 seconds (100 / 20 = 5 intervals)
      });
    }, 1000); // Update every second

    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <div className="flex flex-col items-center justify-center space-y-4 p-8 bg-card rounded-lg shadow-xl">
      <Loader2 className="h-16 w-16 animate-spin text-primary" />
      <p className="text-xl font-semibold text-primary">Processing Payment...</p>
      <div className="w-full bg-muted rounded-full h-2.5">
        <div 
          className="bg-accent h-2.5 rounded-full transition-all duration-1000 ease-linear" 
          style={{ width: `${progress}%` }}
        ></div>
      </div>
      <p className="text-sm text-muted-foreground">{progress}% Complete</p>
    </div>
  );
}
