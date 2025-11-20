import { ReactNode } from 'react';

interface LogoProps {
  className?: string;
  width?: number | string;
  height?: number | string;
}

export default function Logo({ className = '', width = 200, height = 100 }: LogoProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 400 200"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#C7B9FF" />
          <stop offset="40%" stopColor="#F4C7DF" />
          <stop offset="100%" stopColor="#A9D4FF" />
        </linearGradient>

        <radialGradient id="orbGrad" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="45%" stopColor="#F4C7DF" stopOpacity="0.9" />
          <stop offset="80%" stopColor="#C7B9FF" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#A9D4FF" stopOpacity="1" />
        </radialGradient>

        <radialGradient id="orbGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F4C7DF" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#F4C7DF" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="textGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#C7B9FF" />
          <stop offset="50%" stopColor="#F4C7DF" />
          <stop offset="100%" stopColor="#FFD7B5" />
        </linearGradient>

        <filter id="cardShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="12" stdDeviation="18" floodColor="#111827" floodOpacity="0.25" />
        </filter>
      </defs>

      <rect
        x="20"
        y="20"
        width="360"
        height="160"
        rx="32"
        fill="url(#bgGrad)"
        fillOpacity="0.95"
        filter="url(#cardShadow)"
      />

      <circle
        cx="100"
        cy="100"
        r="52"
        fill="url(#orbGlow)"
        opacity="0.8"
      />

      <circle
        cx="100"
        cy="100"
        r="38"
        fill="url(#orbGrad)"
      />

      <circle
        cx="100"
        cy="100"
        r="26"
        fill="none"
        stroke="#FAFAFA"
        strokeWidth="2.4"
        strokeOpacity="0.9"
        strokeDasharray="4 6"
      />
      <circle
        cx="100"
        cy="100"
        r="16"
        fill="none"
        stroke="#FAFAFA"
        strokeWidth="2"
        strokeOpacity="0.9"
      />

      <circle
        cx="128"
        cy="86"
        r="4"
        fill="#F6C76E"
        fillOpacity="0.95"
      />

      <text
        x="160"
        y="100"
        fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Inter', sans-serif"
        fontSize="32"
        fontWeight="700"
        fill="url(#textGrad)"
        letterSpacing="0.04em"
      >
        Hammie
      </text>

      <text
        x="160"
        y="128"
        fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Inter', sans-serif"
        fontSize="18"
        fontWeight="500"
        fill="#1F2937"
        fillOpacity="0.78"
        letterSpacing="0.22em"
        
      >
        STUDIO
      </text>
    </svg>
  );
}

