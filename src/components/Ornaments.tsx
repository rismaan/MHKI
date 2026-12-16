import React from 'react';

export function MhkiEmblem({className = 'h-14 w-14'}: {className?: string}) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      role="img"
      aria-label="Logo Masyarakat Hukum Kesehatan Indonesia (MHKI)"
    >
      {/* Outer white base */}
      <circle cx="60" cy="60" r="58" fill="#ffffff" />

      {/* Top crimson arc & bottom royal blue arc matching MHKI insignia */}
      <path
        d="M 10 60 A 50 50 0 0 1 110 60"
        fill="none"
        stroke="#c8232c"
        strokeWidth="12"
      />
      <path
        d="M 110 60 A 50 50 0 0 1 10 60"
        fill="none"
        stroke="#0a4da2"
        strokeWidth="12"
      />

      {/* Inner clean border */}
      <circle cx="60" cy="60" r="42" fill="#ffffff" stroke="#0a4da2" strokeWidth="1.5" />

      {/* Curved text paths */}
      <defs>
        <path id="mhkiTopArc" d="M 18 60 A 42 42 0 0 1 102 60" />
        <path id="mhkiBottomArc" d="M 15 62 A 45 45 0 0 0 105 62" />
      </defs>
      <text
        fill="#ffffff"
        fontSize="6.4"
        fontWeight="700"
        letterSpacing="0.5"
        textAnchor="middle"
      >
        <textPath href="#mhkiTopArc" startOffset="50%">
          MASYARAKAT HUKUM KESEHATAN INDONESIA
        </textPath>
      </text>
      <text
        fill="#ffffff"
        fontSize="5.8"
        fontWeight="700"
        letterSpacing="0.45"
        textAnchor="middle"
      >
        <textPath href="#mhkiBottomArc" startOffset="50%">
          INDONESIA HEALTH LAW SOCIETY
        </textPath>
      </text>

      {/* Center Staff of Asclepius + Scales of Justice */}
      {/* Horizontal balance beam */}
      <path
        d="M 32 45 Q 46 42 60 45 Q 74 42 88 45"
        fill="none"
        stroke="#0a4da2"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Left scale */}
      <line x1="34" y1="45" x2="27" y2="69" stroke="#0a4da2" strokeWidth="1.3" />
      <line x1="34" y1="45" x2="41" y2="69" stroke="#0a4da2" strokeWidth="1.3" />
      <path
        d="M 25 69 Q 34 77 43 69 Z"
        fill="#0a4da2"
        fillOpacity="0.15"
        stroke="#0a4da2"
        strokeWidth="1.6"
      />
      {/* Right scale */}
      <line x1="86" y1="45" x2="79" y2="69" stroke="#0a4da2" strokeWidth="1.3" />
      <line x1="86" y1="45" x2="93" y2="69" stroke="#0a4da2" strokeWidth="1.3" />
      <path
        d="M 77 69 Q 86 77 95 69 Z"
        fill="#0a4da2"
        fillOpacity="0.15"
        stroke="#0a4da2"
        strokeWidth="1.6"
      />

      {/* Central pillar/staff */}
      <line x1="60" y1="27" x2="60" y2="91" stroke="#0a4da2" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="60" cy="26" r="2.6" fill="#c8232c" />
      {/* Base pedestal */}
      <path d="M 48 91 L 72 91 M 52 87 L 68 87" stroke="#0a4da2" strokeWidth="2.2" strokeLinecap="round" />

      {/* Serpent coiled around staff */}
      <path
        d="M 55 37 C 66 40 67 48 56 52 C 48 55 49 63 60 66 C 69 69 68 77 56 81"
        fill="none"
        stroke="#c8232c"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="53.5" cy="36.5" r="2" fill="#c8232c" />
    </svg>
  );
}

export function FloralRosette({
  className = 'h-6 w-6',
  petalFill = '#fffaf2',
  petalStroke = '#d4a843',
  accentColor = '#d4a843',
}: {
  className?: string;
  petalFill?: string;
  petalStroke?: string;
  accentColor?: string;
}) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <g>
        {[60, 180, 300].map((angle) => (
          <g key={`outer-${angle}`} transform={`rotate(${angle} 50 50)`}>
            <path
              d="M50 50 C45 40 44.5 20 50 3 C55.5 20 55 40 50 50Z"
              fill={petalFill}
              stroke={petalStroke}
              strokeWidth="1.2"
            />
            <path d="M50 46 L50 10" stroke={petalStroke} strokeOpacity="0.6" strokeWidth="0.7" />
          </g>
        ))}
        {[0, 120, 240].map((angle) => (
          <g key={`inner-${angle}`} transform={`rotate(${angle} 50 50)`}>
            <path
              d="M50 50 C40 40 40 22 50 7 C60 22 60 40 50 50Z"
              fill={petalFill}
              stroke={petalStroke}
              strokeWidth="1.2"
            />
            <path d="M50 46 L50 13" stroke={petalStroke} strokeOpacity="0.6" strokeWidth="0.7" />
            <circle cx="47.5" cy="30" r="0.9" fill={petalStroke} />
            <circle cx="52.5" cy="34" r="0.9" fill={petalStroke} />
          </g>
        ))}
        {[30, 90, 150, 210, 270, 330].map((angle) => (
          <g key={`stamen-${angle}`} transform={`rotate(${angle} 50 50)`}>
            <path d="M50 50 Q51.5 40 50 31" stroke={accentColor} strokeWidth="0.8" fill="none" />
            <ellipse cx="50" cy="29.5" rx="1.4" ry="2.6" fill={accentColor} />
          </g>
        ))}
        <circle cx="50" cy="50" r="3" fill={accentColor} />
      </g>
    </svg>
  );
}

export function OrnamentalDivider({light = false}: {light?: boolean}) {
  return (
    <div className="flex items-center justify-center gap-2.5" aria-hidden="true">
      <span className="h-px w-14 bg-gradient-to-r from-transparent to-gold/80" />
      <FloralRosette
        className="h-6 w-6"
        petalFill={light ? '#fffaf2' : '#ffffff'}
        petalStroke={light ? '#d4a843' : '#b88b2a'}
        accentColor={light ? '#d4a843' : '#9e741e'}
      />
      <span className="h-px w-14 bg-gradient-to-l from-transparent to-gold/80" />
    </div>
  );
}

export function CornerGarland({
  mirrored = false,
  className = '',
}: {
  mirrored?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      style={mirrored ? {transform: 'scaleX(-1)'} : undefined}
      aria-hidden="true"
    >
      <path
        d="M4 116 C20 92 30 70 46 52 C56 41 66 34 76 30"
        stroke="#d4a843"
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M30 76 C38 70 44 62 50 58"
        stroke="#d4a843"
        strokeWidth="1.2"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M22 88 C10 80 6 66 10 54 C18 64 24 76 22 88Z"
        fill="#d4a843"
        fillOpacity="0.35"
        stroke="#d4a843"
        strokeWidth="1"
      />
      <path
        d="M40 64 C44 50 54 42 66 42 C58 50 50 58 40 64Z"
        fill="#d4a843"
        fillOpacity="0.35"
        stroke="#d4a843"
        strokeWidth="1"
      />
      <g transform="rotate(-35 52 56)">
        <path
          d="M52 58 C47 50 47 40 52 30 C57 40 57 50 52 58Z"
          fill="#fffaf2"
          stroke="#d4a843"
          strokeWidth="1"
        />
        <path d="M52 54 L52 36" stroke="#e8c77a" strokeWidth="0.6" />
      </g>
      <g transform="translate(60 2) scale(0.48)">
        <FloralRosette className="h-[100px] w-[100px]" />
      </g>
    </svg>
  );
}

export const LATTICE_PATTERN_STYLE: React.CSSProperties = {
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Cg fill='none' stroke='%23d4a843' stroke-width='0.9'%3E%3Cg transform='translate(16 16)'%3E%3Cpath d='M0 0C-3-5-3-11 0-15C3-11 3-5 0 0Z'/%3E%3Cpath d='M0 0C-3-5-3-11 0-15C3-11 3-5 0 0Z' transform='rotate(60)'/%3E%3Cpath d='M0 0C-3-5-3-11 0-15C3-11 3-5 0 0Z' transform='rotate(120)'/%3E%3Cpath d='M0 0C-3-5-3-11 0-15C3-11 3-5 0 0Z' transform='rotate(180)'/%3E%3Cpath d='M0 0C-3-5-3-11 0-15C3-11 3-5 0 0Z' transform='rotate(240)'/%3E%3Cpath d='M0 0C-3-5-3-11 0-15C3-11 3-5 0 0Z' transform='rotate(300)'/%3E%3C/g%3E%3Ccircle cx='48' cy='48' r='1.4' fill='%23d4a843'/%3E%3Ccircle cx='48' cy='16' r='0.9' fill='%23d4a843'/%3E%3Ccircle cx='16' cy='48' r='0.9' fill='%23d4a843'/%3E%3C/g%3E%3C/svg%3E")`,
};
