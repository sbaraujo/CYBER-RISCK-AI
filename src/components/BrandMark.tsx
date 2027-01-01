import React from 'react';

export const BrandLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="flex items-center gap-2.5 select-none">
    <svg viewBox="0 0 40 40" className="h-8 w-8 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="sygmaGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      <path
        d="M20 3L34 8.5V19.5C34 28.2 28 34.8 20 37.2C12 34.8 6 28.2 6 19.5V8.5L20 3Z"
        fill="#0B1931"
        stroke="url(#sygmaGrad)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <circle cx="20" cy="19.5" r="5" fill="none" stroke="#22D3EE" strokeWidth="2" />
      <circle cx="20" cy="19.5" r="1.8" fill="#3B82F6" />
      <path d="M20 11.5V14.5M20 24.5V27.5M12.5 19.5H15M25 19.5H27.5" stroke="#22D3EE" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
    {!compact && (
      <div className="leading-tight">
        <div className="font-display text-sm font-bold tracking-wide text-slate-100 whitespace-nowrap">
          SYGMA <span className="text-cyan-400">CYBERRISK</span>
        </div>
        <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-slate-400">
          AI Intelligence
        </div>
      </div>
    )}
  </div>
);

/**
 * Custom architectural SVG Digital Globe & Connected Risk Network visual
 * for the opening landing / sign-in experience.
 */
export const CyberGlobeVisual: React.FC = () => (
  <svg viewBox="0 0 560 440" className="h-full w-full" aria-label="Global cyber risk intelligence network">
    <defs>
      <radialGradient id="globeGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.24" />
        <stop offset="55%" stopColor="#2563EB" stopOpacity="0.08" />
        <stop offset="100%" stopColor="#070D19" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.7" />
        <stop offset="100%" stopColor="#2563EB" stopOpacity="0.2" />
      </linearGradient>
    </defs>

    {/* Soft background aura */}
    <circle cx="280" cy="220" r="210" fill="url(#globeGlow)" />

    {/* Outer orbital rings */}
    <ellipse cx="280" cy="220" rx="220" ry="72" fill="none" stroke="url(#ringGrad)" strokeWidth="1" strokeDasharray="4 6" transform="rotate(-14 280 220)" />
    <ellipse cx="280" cy="220" rx="195" ry="62" fill="none" stroke="#1f3356" strokeWidth="1" transform="rotate(18 280 220)" />

    {/* Main globe sphere wireframe */}
    <circle cx="280" cy="220" r="142" fill="#091326" fillOpacity="0.75" stroke="#1e3a5f" strokeWidth="1.4" />
    <ellipse cx="280" cy="220" rx="142" ry="44" fill="none" stroke="#1c3556" strokeWidth="1" />
    <ellipse cx="280" cy="220" rx="142" ry="92" fill="none" stroke="#1c3556" strokeWidth="0.9" />
    <ellipse cx="280" cy="220" rx="92" ry="142" fill="none" stroke="#1c3556" strokeWidth="0.9" />
    <ellipse cx="280" cy="220" rx="44" ry="142" fill="none" stroke="#1c3556" strokeWidth="1" />
    <line x1="138" y1="220" x2="422" y2="220" stroke="#234169" strokeWidth="1" />
    <line x1="280" y1="78" x2="280" y2="362" stroke="#234169" strokeWidth="1" />

    {/* Connected cyber infrastructure arcs (Brazil / Portugal / Europe / Cloud Nodes) */}
    <g fill="none" strokeWidth="1.6" strokeLinecap="round">
      <path d="M210 278 Q 280 170 326 168" stroke="#22D3EE" strokeOpacity="0.85" />
      <path d="M210 278 Q 190 185 244 134" stroke="#3B82F6" strokeOpacity="0.75" />
      <path d="M326 168 Q 372 192 382 238" stroke="#22D3EE" strokeOpacity="0.7" />
      <path d="M244 134 Q 305 110 348 136" stroke="#3B82F6" strokeOpacity="0.6" />
      <path d="M210 278 Q 290 315 352 262" stroke="#DC2626" strokeOpacity="0.65" strokeDasharray="3 4" />
    </g>

    {/* Network nodes */}
    {[
      { x: 210, y: 278, c: '#22D3EE', label: 'BR / ANPD' },
      { x: 326, y: 168, c: '#22D3EE', label: 'PT / RGPD' },
      { x: 244, y: 134, c: '#3B82F6', label: 'NIST ZTA' },
      { x: 382, y: 238, c: '#3B82F6', label: 'ISO 27001' },
      { x: 352, y: 262, c: '#EF4444', label: 'OT / SCADA' },
    ].map((node) => (
      <g key={node.label}>
        <circle cx={node.x} cy={node.y} r="9" fill={node.c} fillOpacity="0.16" />
        <circle cx={node.x} cy={node.y} r="3.8" fill={node.c} />
        <text
          x={node.x + 12}
          y={node.y + 3}
          fill="#cbd5e1"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
          fontWeight="600"
        >
          {node.label}
        </text>
      </g>
    ))}

    {/* Architectural callout cards inside SVG frame */}
    <g transform="translate(24, 34)">
      <rect width="142" height="50" rx="8" fill="#0b1529" stroke="#1f3356" />
      <text x="12" y="20" fill="#64748b" fontSize="9" fontFamily="JetBrains Mono, monospace">MATRIX ENGINE</text>
      <text x="12" y="38" fill="#22d3ee" fontSize="13" fontFamily="JetBrains Mono, monospace" fontWeight="700">R = P × I (5×5)</text>
    </g>

    <g transform="translate(390, 340)">
      <rect width="148" height="50" rx="8" fill="#0b1529" stroke="#1f3356" />
      <text x="12" y="20" fill="#64748b" fontSize="9" fontFamily="JetBrains Mono, monospace">KNOWLEDGE BASE</text>
      <text x="12" y="38" fill="#e2e8f0" fontSize="13" fontFamily="JetBrains Mono, monospace" fontWeight="700">24 Cap. · 952 pp.</text>
    </g>
  </svg>
);
