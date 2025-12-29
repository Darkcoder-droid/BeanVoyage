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
        {/* Simplified Mug */}
        <g>
          {/* Coffee Mug */}
          <g>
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
