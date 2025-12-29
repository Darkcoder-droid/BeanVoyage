"use client";

import { cn } from "@/lib/utils";

interface NeonMugLogoProps extends React.SVGProps<SVGSVGElement> {
  // no custom props needed for now
}

export function NeonMugLogo({ className, ...props }: NeonMugLogoProps) {
  return (
    <div className="relative w-48 h-48 md:w-56 md:h-56">
      <svg
        viewBox="0 0 100 100"
        className={cn("w-full h-full", className)}
        {...props}
      >
        {/* Smoke animation */}
        <g className="smoke-plume">
          <path d="M 45 40 Q 50 30 55 40 T 65 40" stroke="hsl(var(--accent))" fill="transparent" strokeWidth="1" strokeDasharray="3 3" />
          <path d="M 48 38 Q 52 28 57 38 T 68 38" stroke="hsl(var(--primary))" fill="transparent" strokeWidth="1" />
          <path d="M 50 42 Q 55 35 60 42 T 70 42" stroke="hsl(var(--accent))" fill="transparent" strokeWidth="0.5" />
        </g>
        
        {/* Mug shape */}
        <path
          d="M25,45 C25,65 75,65 75,45 L75,80 C75,90 25,90 25,80 Z"
          stroke="hsl(var(--primary))"
          strokeWidth="3"
          fill="transparent"
          style={{
            filter: `drop-shadow(0 0 5px hsl(var(--primary))) drop-shadow(0 0 10px hsl(var(--primary)))`,
            animation: 'neon-flicker 4s infinite linear'
          }}
        />
        {/* Mug handle */}
        <path
          d="M75,55 C85,55 85,75 75,75"
          stroke="hsl(var(--accent))"
          strokeWidth="2"
          fill="transparent"
          style={{
            filter: `drop-shadow(0 0 5px hsl(var(--accent)))`,
            animation: 'neon-flicker 4s infinite linear reverse' // Reverse animation for handle
          }}
        />
      </svg>
    </div>
  );
}
