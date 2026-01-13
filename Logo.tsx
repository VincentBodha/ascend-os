
import React from 'react';

interface Props {
  size?: number;
  className?: string;
  glow?: boolean;
}

const Logo: React.FC<Props> = ({ size = 32, className = "", glow = true }) => {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="logoGradient" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#6366f1" /> {/* Indigo-500 */}
          <stop offset="100%" stopColor="#22d3ee" /> {/* Cyan-400 */}
        </linearGradient>
        {glow && (
            <filter id="neonGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                </feMerge>
            </filter>
        )}
      </defs>
      
      {/* The Base Triangle (Outer Hull) */}
      <path 
        d="M50 10 L10 90 H90 L50 10Z" 
        stroke="url(#logoGradient)" 
        strokeWidth="6" 
        strokeLinejoin="round"
        fill="none"
        filter={glow ? "url(#neonGlow)" : ""}
      />
      
      {/* The Inner Circuit (The 'A' Crossbar transformed into an upward arrow) */}
      <path 
        d="M35 65 L50 50 L65 65" 
        stroke="white" 
        strokeWidth="6" 
        strokeLinecap="round" 
        strokeLinejoin="round"
        filter={glow ? "url(#neonGlow)" : ""}
      />

      {/* The Central Node (The Core) */}
      <circle 
        cx="50" 
        cy="35" 
        r="4" 
        fill="white"
        filter={glow ? "url(#neonGlow)" : ""}
      />
      
      {/* Data Lines (Tech detail) */}
      <rect x="46" y="85" width="8" height="15" fill="black" /> 
    </svg>
  );
};

export default Logo;
