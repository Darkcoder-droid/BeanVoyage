"use client";

import { cn } from "@/lib/utils";

interface JourneyLogoProps extends React.SVGProps<SVGSVGElement> {
  stage: 'bean' | 'mug';
  isStatic?: boolean;
}

export function JourneyLogo({ className, stage, isStatic = false, ...props }: JourneyLogoProps) {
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
            0%, 100% { opacity: 0.5; }
            50% { opacity: 1; }
          }
          @keyframes ring-rotate {
            0% { transform: rotateY(75deg) rotateZ(-10deg); }
            100% { transform: rotateY(75deg) rotateZ(350deg); }
          }
           @keyframes steam {
            0% { transform: translateY(0) scaleY(1); opacity: 0.6; }
            50% { transform: translateY(-20px) scaleY(1.2); opacity: 0.3; }
            100% { transform: translateY(-40px) scaleY(1.5); opacity: 0; }
          }
          .floating-bean {
            animation: ${isStatic ? 'none' : 'float 6s ease-in-out infinite'};
            filter: drop-shadow(0 5px 15px hsl(var(--accent) / 0.3));
          }
          .star {
            animation: ${isStatic ? 'none' : 'twinkle 2s ease-in-out infinite'};
          }
          .star-1 { animation-delay: 0s; }
          .star-2 { animation-delay: 0.5s; }
          .star-3 { animation-delay: 1s; }
          .star-4 { animation-delay: 1.5s; }
          .ring {
            animation: ${isStatic ? 'none' : 'ring-rotate 15s linear infinite'};
            transform-origin: center;
            transform-box: fill-box;
          }
          .steam-path {
            animation: ${isStatic ? 'none' : 'steam 4s ease-out infinite'};
            stroke: hsl(var(--primary));
            stroke-width: 1.5;
            fill: none;
            opacity: 0;
          }
          .steam-1 { animation-delay: 0s; }
          .steam-2 { animation-delay: 1.5s; }
          .steam-3 { animation-delay: 2.5s; }
        `}
      </style>
      
      {/* Stars - only visible in bean stage */}
      <g style={{ opacity: stage === 'bean' ? 1 : 0, transition: 'opacity 0.5s' }}>
        <circle cx="50" cy="50" r="2" fill="hsl(var(--primary))" className="star star-1" />
        <circle cx="150" cy="80" r="1.5" fill="hsl(var(--primary))" className="star star-2" />
        <circle cx="60" cy="160" r="1" fill="hsl(var(--primary))" className="star star-3" />
        <circle cx="160" cy="140" r="2" fill="hsl(var(--primary))" className="star star-4" />
      </g>

      {/* Bean */}
      <g className="floating-bean" style={{ opacity: stage === 'bean' ? 1 : 0, transition: 'opacity 0.5s' }}>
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
        <path 
          d="M100,60 C125,60 140,80 140,100 C140,120 125,140 100,140 C75,140 60,120 60,100 C60,80 75,60 100,60 Z"
          fill="hsl(var(--background))"
          stroke="hsl(var(--accent))"
          strokeWidth="3"
        />
        <path 
          d="M100,60 C95,90 95,110 100,140"
          stroke="hsl(var(--accent))"
          strokeWidth="2"
          fill="none"
        />
      </g>
      
      {/* Mug */}
      <g style={{ opacity: stage === 'mug' ? 1 : 0, transition: 'opacity 0.5s ease-in-out 0.3s' }}>
        {/* Steam */}
        <path d="M90 80 C 95 70, 85 60, 90 50" className="steam-path steam-1" />
        <path d="M105 80 C 100 70, 110 60, 105 50" className="steam-path steam-2" />
        <path d="M120 80 C 125 70, 115 60, 120 50" className="steam-path steam-3" />
        
        {/* Mug Body */}
        <path
          d="M65 90 H 135 V 140 C 135 145, 130 150, 125 150 H 75 C 70 150, 65 145, 65 140 Z"
          stroke="hsl(var(--primary))"
          strokeWidth="3"
          fill="hsl(var(--background))"
        />
        {/* Mug Handle */}
        <path
          d="M135 105 H 145 C 155 105, 155 125, 145 125 H 135"
          stroke="hsl(var(--primary))"
          strokeWidth="3"
          fill="none"
        />
        {/* Coffee inside */}
         <ellipse cx="100" cy="90" rx="35" ry="8" fill="hsl(var(--primary))" fillOpacity="0.2" />
      </g>
    </svg>
  );
}
