"use client";

import { cn } from "@/lib/utils";

interface BeanVoyageLogoProps extends React.SVGProps<SVGSVGElement> {
  // no custom props needed for now
}

export function BeanVoyageLogo({ className, ...props }: BeanVoyageLogoProps) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={cn("w-full h-full", className)}
      {...props}
    >
      <style>
        {`
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
          }
          @keyframes twinkle {
            0%, 100% { opacity: 0.7; }
            50% { opacity: 1; }
          }
          @keyframes ring-rotate {
            0% { transform: rotateY(75deg) rotateZ(-10deg); }
            100% { transform: rotateY(75deg) rotateZ(350deg); }
          }
          .floating-bean {
            animation: float 6s ease-in-out infinite;
            filter: drop-shadow(0 5px 15px hsl(var(--accent) / 0.4));
          }
          .star {
            animation: twinkle 2s ease-in-out infinite;
          }
          .star-1 { animation-delay: 0s; }
          .star-2 { animation-delay: 0.5s; }
          .star-3 { animation-delay: 1s; }
          .star-4 { animation-delay: 1.5s; }
          .ring {
            animation: ring-rotate 15s linear infinite;
            transform-origin: center;
            transform-box: fill-box;
          }
        `}
      </style>
      
      {/* Stars */}
      <circle cx="50" cy="50" r="2" fill="hsl(var(--primary))" className="star star-1" />
      <circle cx="150" cy="80" r="1.5" fill="hsl(var(--primary))" className="star star-2" />
      <circle cx="60" cy="160" r="1" fill="hsl(var(--primary))" className="star star-3" />
      <circle cx="160" cy="140" r="2" fill="hsl(var(--primary))" className="star star-4" />

      <g className="floating-bean">
        {/* Ring */}
        <ellipse 
          cx="100" 
          cy="100" 
          rx="60" 
          ry="20" 
          stroke="hsl(var(--accent))" 
          strokeWidth="2"
          fill="none"
          className="ring"
        />
        
        {/* Coffee Bean */}
        <path 
          d="M100,60 C125,60 140,80 140,100 C140,120 125,140 100,140 C75,140 60,120 60,100 C60,80 75,60 100,60 Z"
          fill="hsl(var(--background))"
          stroke="hsl(var(--primary))"
          strokeWidth="2.5"
        />
        <path 
          d="M100,60 C95,90 95,110 100,140"
          stroke="hsl(var(--primary))"
          strokeWidth="2"
          fill="none"
        />
      </g>
    </svg>
  );
}
