import React from 'react';

export function CharacterPortrait({ speakerId, size = 72 }) {
  const configs = {
    arjun: {
      bg: 'from-sky-950 via-slate-900 to-black',
      border: 'border-sky-400/70',
      glow: 'shadow-[0_0_18px_rgba(56,189,248,0.35)]',
    },
    kael: {
      bg: 'from-amber-950 via-zinc-900 to-black',
      border: 'border-amber-400/70',
      glow: 'shadow-[0_0_18px_rgba(245,158,11,0.3)]',
    },
    elena: {
      bg: 'from-teal-950 via-slate-900 to-black',
      border: 'border-teal-400/70',
      glow: 'shadow-[0_0_18px_rgba(45,212,191,0.3)]',
    },
    malakor: {
      bg: 'from-emerald-950 via-zinc-950 to-black',
      border: 'border-emerald-400/80',
      glow: 'shadow-[0_0_22px_rgba(34,197,94,0.45)]',
    },
    reyes: {
      bg: 'from-red-950 via-zinc-950 to-black',
      border: 'border-red-500/70',
      glow: 'shadow-[0_0_18px_rgba(239,68,68,0.35)]',
    },
  };

  const c = configs[speakerId] || configs.arjun;

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative shrink-0 rounded-xl overflow-hidden border-2 ${c.border} ${c.glow} bg-gradient-to-b ${c.bg}`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full">
        {speakerId === 'malakor' ? (
          <>
            {/* Emerald Arcane Aura */}
            <circle cx="50" cy="48" r="42" fill="rgba(34,197,94,0.14)">
              <animate attributeName="r" values="38;44;38" dur="2.2s" repeatCount="indefinite" />
            </circle>
            {/* Hooded Emerald Cloak */}
            <path d="M10 100 C12 62, 24 22, 50 14 C76 22, 88 62, 90 100 Z" fill="#14532d" stroke="#22c55e" strokeWidth="1.5" />
            <path d="M22 100 C24 68, 30 30, 50 22 C70 30, 76 68, 78 100 Z" fill="#052e16" />
            {/* Chrome Armored Mask */}
            <path d="M34 34 L66 34 L63 58 L50 66 L37 58 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="1.8" />
            <path d="M50 34 L50 66" stroke="#64748b" strokeWidth="1.5" />
            {/* Glowing Green Eyes */}
            <polygon points="38,42 46,44 45,47 38,46" fill="#4ade80">
              <animate attributeName="opacity" values="1;0.45;1" dur="1.6s" repeatCount="indefinite" />
            </polygon>
            <polygon points="62,42 54,44 55,47 62,46" fill="#4ade80">
              <animate attributeName="opacity" values="1;0.45;1" dur="1.6s" repeatCount="indefinite" />
            </polygon>
            {/* Mask Grill */}
            <line x1="43" y1="55" x2="57" y2="55" stroke="#334155" strokeWidth="2" />
            <line x1="45" y1="59" x2="55" y2="59" stroke="#334155" strokeWidth="2" />
            {/* Cloak Clasps */}
            <circle cx="28" cy="76" r="4.5" fill="#fbbf24" stroke="#78350f" strokeWidth="1.2" />
            <circle cx="72" cy="76" r="4.5" fill="#fbbf24" stroke="#78350f" strokeWidth="1.2" />
          </>
        ) : speakerId === 'arjun' ? (
          <>
            {/* Armored Shoulders */}
            <path d="M10 100 C14 70, 32 64, 50 64 C68 64, 86 70, 90 100 Z" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
            {/* Pulsing Arc Core */}
            <circle cx="50" cy="83" r="8" fill="#0ea5e9" opacity="0.35">
              <animate attributeName="r" values="7;10;7" dur="1.8s" repeatCount="indefinite" />
            </circle>
            <circle cx="50" cy="83" r="4.5" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1.5" />
            {/* Ironward Helmet */}
            <path d="M32 38 C32 16, 68 16, 68 38 L65 58 L50 64 L35 58 Z" fill="#334155" stroke="#94a3b8" strokeWidth="1.6" />
            <path d="M38 26 L62 26 L59 54 L41 54 Z" fill="#b91c1c" opacity="0.85" />
            {/* Glowing Cyan Visor Eyes */}
            <rect x="38" y="38" width="9" height="4" rx="1.5" fill="#7dd3fc">
              <animate attributeName="opacity" values="1;0.6;1" dur="2s" repeatCount="indefinite" />
            </rect>
            <rect x="53" y="38" width="9" height="4" rx="1.5" fill="#7dd3fc">
              <animate attributeName="opacity" values="1;0.6;1" dur="2s" repeatCount="indefinite" />
            </rect>
          </>
        ) : speakerId === 'reyes' ? (
          <>
            <path d="M14 100 C18 72, 32 66, 50 66 C68 66, 82 72, 86 100 Z" fill="#18181b" />
            <path d="M29 38 C29 14, 71 14, 71 38 L71 52 L29 52 Z" fill="#18181b" stroke="#ef4444" strokeWidth="1.5" />
            <rect x="34" y="34" width="32" height="8" rx="3" fill="#ef4444">
              <animate attributeName="opacity" values="0.95;0.35;0.95" dur="1.4s" repeatCount="indefinite" />
            </rect>
            <line x1="36" y1="38" x2="64" y2="38" stroke="#fecaca" strokeWidth="1.5" />
          </>
        ) : (
          <>
            {/* Kaelen & Lyra Animated Hero Portraits */}
            <path
              d="M12 100 C14 72, 32 66, 50 66 C68 66, 86 72, 88 100 Z"
              fill={speakerId === 'kael' ? '#9a3412' : '#0f766e'}
              stroke={speakerId === 'kael' ? '#f59e0b' : '#2dd4bf'}
              strokeWidth="1.4"
            />
            <rect x="42" y="54" width="16" height="16" rx="4" fill={speakerId === 'kael' ? '#e0b084' : '#f1c9a5'} />
            <ellipse cx="50" cy="40" rx="19" ry="22" fill={speakerId === 'kael' ? '#e0b084' : '#f1c9a5'} />
            <path
              d="M30 36 C30 16, 70 16, 70 36 C65 26, 35 26, 30 36 Z"
              fill={speakerId === 'kael' ? '#451a03' : '#7c2d12'}
            />
            <circle cx="42" cy="39" r="2.2" fill="#18181b" />
            <circle cx="58" cy="39" r="2.2" fill="#18181b" />
            <rect
              x="35"
              y="35"
              width="30"
              height="8"
              rx="3"
              fill={speakerId === 'kael' ? 'rgba(245,158,11,0.22)' : 'rgba(45,212,191,0.22)'}
              stroke={speakerId === 'kael' ? '#f59e0b' : '#2dd4bf'}
              strokeWidth="1.4"
            />
          </>
        )}
      </svg>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
    </div>
  );
}
