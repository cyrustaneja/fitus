'use client';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

export default function FitUsLogo({ size = 'md', showText = true, className = '' }: LogoProps) {
  const iconDimensions = {
    sm: { box: 'w-7 h-7', iconSize: 18, text: 'text-base' },
    md: { box: 'w-9 h-9', iconSize: 22, text: 'text-xl' },
    lg: { box: 'w-13 h-13', iconSize: 32, text: 'text-3xl' },
  }[size];

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {/* Iconic Dynamic Glyph */}
      <div
        className={`${iconDimensions.box} rounded-2xl flex items-center justify-center shadow-sm relative overflow-hidden shrink-0 transition-transform active:scale-95`}
        style={{
          background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 50%, #6366F1 100%)',
        }}
      >
        {/* Ambient Glow */}
        <div className="absolute inset-0 bg-white/10 backdrop-blur-xs" />
        
        {/* Custom Intertwined Athletic Pulse SVG */}
        <svg
          width={iconDimensions.iconSize}
          height={iconDimensions.iconSize}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative z-10 text-white"
        >
          {/* Stylized Modern Athletic "F" & Infinity Pulse */}
          <path
            d="M5 4.5H18.5C19.3284 4.5 20 5.17157 20 6C20 6.82843 19.3284 7.5 18.5 7.5H9.5V11H16C16.8284 11 17.5 11.6716 17.5 12.5C17.5 13.3284 16.8284 14 16 14H9.5V19.5C9.5 20.3284 8.82843 21 8 21C7.17157 21 6.5 20.3284 6.5 19.5V6C6.5 5.17157 7.17157 4.5 8 4.5"
            fill="currentColor"
          />
          {/* Energy Surge Dot */}
          <circle cx="19" cy="18.5" r="2.5" fill="#38BDF8" />
        </svg>
      </div>

      {/* Brand Wordmark */}
      {showText && (
        <div className="flex items-baseline font-heading tracking-tight">
          <span className={`font-black text-slate-900 ${iconDimensions.text}`}>Fit</span>
          <span className={`font-black text-indigo-600 ${iconDimensions.text}`}>Us</span>
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 ml-0.5 mb-1 animate-pulse" />
        </div>
      )}
    </div>
  );
}
