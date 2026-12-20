import React from 'react';
import { BODY_ZONE_LABELS } from '../data/i18n';
import type { BodyZoneId, Language, Severity } from '../types/injury';

interface BodyMapProps {
  lang: Language;
  selectedZone: BodyZoneId | null;
  onSelectZone: (zone: BodyZoneId) => void;
  highlightedSeverity?: Severity;
  compact?: boolean;
}

interface ZoneHotspot {
  id: BodyZoneId;
  cx: number;
  cy: number;
  labelX: number;
  labelY: number;
  align: 'start' | 'end';
}

const HOTSPOTS: ZoneHotspot[] = [
  { id: 'head', cx: 150, cy: 42, labelX: 220, labelY: 42, align: 'start' },
  { id: 'shoulder', cx: 192, cy: 96, labelX: 235, labelY: 96, align: 'start' },
  { id: 'groin', cx: 150, cy: 208, labelX: 65, labelY: 208, align: 'end' },
  { id: 'quadriceps', cx: 128, cy: 256, labelX: 60, labelY: 256, align: 'end' },
  { id: 'hamstring', cx: 173, cy: 266, labelX: 238, labelY: 266, align: 'start' },
  { id: 'knee', cx: 130, cy: 318, labelX: 60, labelY: 318, align: 'end' },
  { id: 'calf', cx: 172, cy: 368, labelX: 238, labelY: 368, align: 'start' },
  { id: 'ankle', cx: 132, cy: 422, labelX: 62, labelY: 422, align: 'end' },
];

const SEVERITY_COLORS: Record<Severity, string> = {
  low: '#10b981',
  moderate: '#f59e0b',
  high: '#f97316',
  critical: '#ef4444',
};

export const BodyMap: React.FC<BodyMapProps> = ({
  lang,
  selectedZone,
  onSelectZone,
  highlightedSeverity = 'moderate',
  compact = false,
}) => {
  const activeColor = SEVERITY_COLORS[highlightedSeverity];

  return (
    <div className={`body-map-wrapper ${compact ? 'body-map-compact' : ''}`}>
      <svg
        viewBox="0 0 300 465"
        className="body-map-svg"
        role="img"
        aria-label={lang === 'tr' ? 'İnteraktif Sporcu Anatomi Haritası' : 'Interactive Athlete Anatomy Map'}
      >
        <defs>
          <radialGradient id="bodyGlow" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="rgba(16, 185, 129, 0.14)" />
            <stop offset="100%" stopColor="rgba(16, 185, 129, 0)" />
          </radialGradient>
          <linearGradient id="silhouetteFill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <filter id="glowFilter" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle telemetry background grid */}
        <circle cx="150" cy="230" r="140" fill="url(#bodyGlow)" />
        <line x1="150" y1="15" x2="150" y2="450" stroke="rgba(148,163,184,0.08)" strokeDasharray="3 4" />
        <line x1="30" y1="210" x2="270" y2="210" stroke="rgba(148,163,184,0.08)" strokeDasharray="3 4" />

        {/* Stylized Athlete Silhouette */}
        <g
          fill="url(#silhouetteFill)"
          stroke="rgba(148, 163, 184, 0.35)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        >
          {/* Head & Neck */}
          <ellipse cx="150" cy="44" rx="20" ry="24" />
          <path d="M141 67 L141 80 L159 80 L159 67 Z" />

          {/* Torso & Shoulders */}
          <path d="M108 88 C118 80 134 78 150 78 C166 78 182 80 192 88 C201 94 205 104 204 116 L195 168 L184 202 C175 212 162 216 150 216 C138 216 125 212 116 202 L105 168 L96 116 C95 104 99 94 108 88 Z" />

          {/* Left Arm */}
          <path d="M102 96 L82 152 L73 205 C71 213 79 216 83 209 L96 160 L107 120 Z" />
          {/* Right Arm */}
          <path d="M198 96 L218 152 L227 205 C229 213 221 216 217 209 L204 160 L193 120 Z" />

          {/* Left Leg */}
          <path d="M116 202 L147 215 L144 316 L142 418 L124 418 L119 318 L112 240 Z" />
          {/* Right Leg */}
          <path d="M184 202 L153 215 L156 316 L158 418 L176 418 L181 318 L188 240 Z" />

          {/* Feet / Boots */}
          <path d="M124 418 L142 418 L144 434 L115 436 C110 436 111 428 117 425 Z" />
          <path d="M158 418 L176 418 L183 425 C189 428 190 436 185 436 L156 434 Z" />
        </g>

        {/* Subtle Anatomical Muscle Contour Lines */}
        <g stroke="rgba(148,163,184,0.16)" strokeWidth="1" fill="none">
          <path d="M126 118 Q150 132 174 118" />
          <line x1="150" y1="126" x2="150" y2="188" />
          <circle cx="131" cy="318" r="10" strokeDasharray="2 2" />
          <circle cx="169" cy="318" r="10" strokeDasharray="2 2" />
        </g>

        {/* Interactive Hotspots */}
        {HOTSPOTS.map((spot) => {
          const isSelected = selectedZone === spot.id;
          const color = isSelected ? activeColor : '#38bdf8';

          return (
            <g
              key={spot.id}
              className="body-hotspot"
              onClick={() => onSelectZone(spot.id)}
              style={{ cursor: 'pointer' }}
            >
              {/* Leader line */}
              {!compact && (
                <line
                  x1={spot.cx}
                  y1={spot.cy}
                  x2={spot.align === 'start' ? spot.labelX - 5 : spot.labelX + 5}
                  y2={spot.labelY}
                  stroke={isSelected ? color : 'rgba(148, 163, 184, 0.3)'}
                  strokeWidth={isSelected ? 1.5 : 1}
                />
              )}

              {/* Pulsing Radar Ring when selected */}
              {isSelected && (
                <>
                  <circle
                    cx={spot.cx}
                    cy={spot.cy}
                    r="16"
                    fill="none"
                    stroke={color}
                    strokeWidth="1.5"
                    className="pulse-ring"
                  />
                  <circle
                    cx={spot.cx}
                    cy={spot.cy}
                    r="11"
                    fill={color}
                    fillOpacity="0.22"
                  />
                </>
              )}

              {/* Clickable Target Circle */}
              <circle
                cx={spot.cx}
                cy={spot.cy}
                r={isSelected ? 7 : 5.5}
                fill={isSelected ? color : '#0f172a'}
                stroke={color}
                strokeWidth={isSelected ? 2.5 : 1.8}
                filter={isSelected ? 'url(#glowFilter)' : undefined}
              />

              {/* Label */}
              {!compact && (
                <text
                  x={spot.labelX}
                  y={spot.labelY + 4}
                  textAnchor={spot.align}
                  fontSize="10.5"
                  fontWeight={isSelected ? 700 : 500}
                  fill={isSelected ? '#f8fafc' : '#94a3b8'}
                  className="body-hotspot-label"
                >
                  {BODY_ZONE_LABELS[spot.id][lang].split(' ')[0]}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
