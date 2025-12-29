"use client";

import { cn } from "@/lib/utils";

interface MagicMugLogoProps extends React.SVGProps<SVGSVGElement> {
  // no custom props needed for now
}

export function MagicMugLogo({ className, ...props }: MagicMugLogoProps) {
  return (
    <svg
      viewBox="0 0 150 150"
      className={cn("w-full h-full", className)}
      {...props}
    >
      <style>
        {`
          @keyframes flicker {
            0%, 18%, 22%, 25%, 53%, 57%, 100% {
              filter: drop-shadow(0 0 5px hsl(var(--primary))) drop-shadow(0 0 10px hsl(var(--primary)));
              opacity: 1;
            }
            20%, 24%, 55% {
              filter: none;
              opacity: 0.8;
            }
          }
          .mug-path {
            animation: flicker 3s infinite linear;
          }
        `}
      </style>
      <g className="mug-path">
        {/* Coffee Mug */}
        <path
          d="M45,45 C45,70 105,70 105,45 L105,95 C105,105 45,105 45,95 Z"
          stroke="hsl(var(--primary))"
          strokeWidth="4"
          fill="hsl(var(--background))"
        />
        {/* Mug Handle */}
        <path
          d="M105,60 C120,60 120,85 105,85"
          stroke="hsl(var(--primary))"
          strokeWidth="4"
          fill="transparent"
        />
        {/* Coffee surface */}
        <ellipse cx="75" cy="45" rx="30" ry="8" fill="hsl(var(--background))" stroke="hsl(var(--primary))" strokeWidth="2" />
      </g>
    </svg>
  );
}
