import React from 'react';
import { useApp } from '../context/AppContext';

interface NewmaxLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtitle?: boolean;
  variant?: 'color' | 'white';
}

export const NewmaxLogo: React.FC<NewmaxLogoProps> = ({
  className = '',
  size = 'md',
  showSubtitle = true,
  variant = 'color',
}) => {
  // Try to read warehouseConfig from AppContext
  let customLogoUrl: string | undefined;
  let customName: string | undefined;
  let customSubtitle: string | undefined;

  try {
    const app = useApp();
    if (app?.warehouseConfig) {
      customLogoUrl = app.warehouseConfig.logoUrl;
      customName = app.warehouseConfig.name;
      customSubtitle = app.warehouseConfig.subtitle;
    }
  } catch {
    // Rendered outside AppContext (e.g. standalone test)
  }

  const heightClasses = {
    sm: 'h-8',
    md: 'h-10 sm:h-11',
    lg: 'h-14 sm:h-16',
    xl: 'h-20 sm:h-24',
  };

  // If a custom logo image has been uploaded or configured by the warehouse administration
  if (customLogoUrl) {
    return (
      <div className={`inline-flex items-center select-none gap-2 ${className}`}>
        <img
          src={customLogoUrl}
          alt={customName || 'NEWMAX'}
          className={`${heightClasses[size]} w-auto object-contain`}
          referrerPolicy="no-referrer"
        />
        {showSubtitle && customName && customName !== 'NEWMAX' && (
          <div className="flex flex-col text-right">
            <span className={`font-black text-sm ${variant === 'white' ? 'text-white' : 'text-slate-900'}`}>
              {customName}
            </span>
            {customSubtitle && (
              <span className={`text-[10px] ${variant === 'white' ? 'text-cyan-200' : 'text-slate-500'}`}>
                {customSubtitle}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  const isWhite = variant === 'white';
  const blueColor = isWhite ? '#FFFFFF' : '#0072CE';
  const cyanColor = isWhite ? '#E0F2FE' : '#00B8D9';
  const waveStroke = isWhite ? '#0284C7' : '#FFFFFF';
  const badgeBg = isWhite ? '#FFFFFF' : '#00B8D9';

  return (
    <div className={`inline-flex items-center select-none ${className}`} dir="ltr">
      <svg
        viewBox="0 0 540 160"
        className={`${heightClasses[size]} w-auto object-contain transition-transform`}
        xmlns="http://www.w3.org/2000/svg"
        aria-label="NEWMAX - MEDICINES AND COSMETIC"
        style={{ direction: 'ltr', unicodeBidi: 'bidi-override' }}
      >
        {/* NEW in Medical Blue */}
        <text
          x="10"
          y="108"
          fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Montserrat', 'Arial Black', sans-serif"
          fontWeight="900"
          fontSize="96"
          fill={blueColor}
          letterSpacing="-1.5"
        >
          NEW
        </text>

        {/* Turquoise Rounded Badge for M with ECG Heartbeat Pulse */}
        <g transform="translate(242, 26)">
          {/* Badge Background */}
          <rect
            x="0"
            y="0"
            width="120"
            height="120"
            rx="20"
            ry="20"
            fill={badgeBg}
          />

          {/* White Heartbeat / ECG Wave forming 'M' */}
          <path
            d="M 12 72 L 24 72 L 34 94 L 46 16 L 60 92 L 74 16 L 86 94 L 96 72 L 108 72"
            stroke={waveStroke}
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </g>

        {/* 'AX' in Turquoise/Cyan in UPPERCASE */}
        <text
          x="372"
          y="108"
          fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Montserrat', 'Arial Black', sans-serif"
          fontWeight="900"
          fontSize="96"
          fill={cyanColor}
          letterSpacing="-1.5"
        >
          AX
        </text>

        {/* Subtitle: MEDICINES AND COSMETIC */}
        {showSubtitle && (
          <text
            x="14"
            y="146"
            fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Montserrat', sans-serif"
            fontWeight="800"
            fontSize="18"
            fill={cyanColor}
            letterSpacing="2.2"
          >
            {customSubtitle || 'MEDICINES AND COSMETIC'}
          </text>
        )}
      </svg>
    </div>
  );
};
