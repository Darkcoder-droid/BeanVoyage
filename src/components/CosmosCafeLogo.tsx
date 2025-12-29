"use client";

import { cn } from "@/lib/utils";

interface CosmosCafeLogoProps extends React.SVGProps<SVGSVGElement> {
  // no custom props needed for now
}

export function CosmosCafeLogo({ className, ...props }: CosmosCafeLogoProps) {
  return (
    <div className="relative w-56 h-56 md:w-64 md:h-64 mb-4">
      <svg
        viewBox="0 0 150 150"
        className={cn("w-full h-full", className)}
        {...props}
      >
        {/* Twinkling Stars */}
        <g>
            <circle className="star" cx="20" cy="30" r="2" fill="hsl(var(--secondary))" />
            <circle className="star" cx="130" cy="50" r="1.5" fill="hsl(var(--secondary))" />
            <circle className="star" cx="40" cy="110" r="1" fill="white" />
            <circle className="star" cx="115" cy="120" r="2.5" fill="hsl(var(--accent))" />
            <circle className="star" cx="75" cy="15" r="1.5" fill="white" />
        </g>

        {/* Floating Mug Group */}
        <g className="animate-float">
          {/* Planetary Ring */}
          <ellipse 
            cx="75" 
            cy="75" 
            rx="60" 
            ry="20" 
            className="animate-orbit" 
            fill="none" 
            stroke="hsl(var(--accent))" 
            strokeWidth="2"
            style={{
                filter: `drop-shadow(0 0 6px hsl(var(--accent)))`
            }}
          />

          {/* Coffee Mug */}
          <g transform="translate(0, 5)">
            <path
              d="M45,45 C45,70 105,70 105,45 L105,95 C105,105 45,105 45,95 Z"
              stroke="hsl(var(--primary))"
              strokeWidth="4"
              fill="hsl(var(--background))"
              style={{
                filter: `drop-shadow(0 0 8px hsl(var(--primary)))`
              }}
            />
            {/* Mug Handle */}
            <path
              d="M105,60 C120,60 120,85 105,85"
              stroke="hsl(var(--primary))"
              strokeWidth="4"
              fill="transparent"
              style={{
                filter: `drop-shadow(0 0 8px hsl(var(--primary)))`
              }}
            />
             {/* Coffee surface */}
            <ellipse cx="75" cy="45" rx="30" ry="8" fill="hsl(var(--background))" stroke="hsl(var(--primary))" strokeWidth="2" />
          </g>
        </g>
      </svg>
    </div>
  );
}
