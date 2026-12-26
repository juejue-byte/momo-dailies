import type { MediaEntry } from '../data/momoguessrData';

export function MediaSceneCard({
  entry,
  variant = 0,
  className = '',
}: {
  entry: MediaEntry;
  variant?: 0 | 1 | 2;
  className?: string;
}) {
  const [c1, c2, c3] = entry.palette;
  const gradId = `scene-${entry.id}-${variant}`;

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-white/10 ${className}`}
      style={{
        background: `linear-gradient(135deg, ${c1} 0%, ${c2} 58%, ${c3} 100%)`,
      }}
    >
      <svg viewBox="0 0 640 360" className="w-full h-full block" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id={gradId} cx={variant === 1 ? '75%' : '35%'} cy="35%" r="65%">
            <stop offset="0%" stopColor={c3} stopOpacity="0.65" />
            <stop offset="60%" stopColor={c2} stopOpacity="0.2" />
            <stop offset="100%" stopColor={c1} stopOpacity="0.9" />
          </radialGradient>
        </defs>
        <rect width="640" height="360" fill={`url(#${gradId})`} />

        {/* Subtle atmospheric stars/particles */}
        <circle cx="95" cy="70" r="2.5" fill="#fff" opacity="0.65" />
        <circle cx="210" cy="48" r="1.8" fill="#fff" opacity="0.5" />
        <circle cx="480" cy="65" r="2.2" fill="#fff" opacity="0.6" />
        <circle cx="560" cy="115" r="1.6" fill="#fff" opacity="0.45" />
        <circle cx="340" cy="95" r="1.4" fill="#fff" opacity="0.55" />

        {entry.sceneMotif === 'bathhouse' && (
          <>
            <rect x="0" y="265" width="640" height="95" fill="#09090b" opacity="0.55" />
            <path d="M160 265 L240 120 L400 120 L480 265 Z" fill="#18080a" opacity="0.88" />
            <path d="M135 125 Q320 65 505 125 L490 140 Q320 90 150 140 Z" fill={c2} opacity="0.95" />
            <rect x="275" y="170" width="90" height="95" rx="6" fill="#fbbf24" opacity="0.65" />
            {[110, 195, 445, 530].map((x) => (
              <g key={x}>
                <line x1={x} y1="150" x2={x} y2="265" stroke="#18080a" strokeWidth="4" />
                <ellipse cx={x} cy="195" rx="14" ry="20" fill="#ef4444" opacity="0.9" />
                <ellipse cx={x} cy="195" rx="8" ry="12" fill="#fde68a" opacity="0.65" />
              </g>
            ))}
          </>
        )}

        {entry.sceneMotif === 'comet' && (
          <>
            <path d="M80 40 Q290 125 560 210" stroke="#fff" strokeWidth="5" fill="none" opacity="0.9" />
            <path d="M80 40 Q290 125 560 210" stroke={c3} strokeWidth="18" fill="none" opacity="0.28" />
            <circle cx="520" cy="195" r="14" fill="#fff" />
            <circle cx="520" cy="195" r="32" fill={c3} opacity="0.4" />
            <path d="M0 300 Q160 225 320 275 T640 245 L640 360 L0 360 Z" fill="#09090b" opacity="0.72" />
            <path d="M0 320 Q190 270 390 305 T640 290 L640 360 L0 360 Z" fill="#0f172a" opacity="0.88" />
          </>
        )}

        {entry.sceneMotif === 'wall' && (
          <>
            <rect x="0" y="130" width="640" height="230" fill="#292524" opacity="0.9" />
            {[0, 80, 160, 240, 320, 400, 480, 560].map((x) => (
              <line key={x} x1={x} y1="130" x2={x} y2="360" stroke="#0c0a09" strokeWidth="2" opacity="0.5" />
            ))}
            <path d="M235 130 Q320 28 405 130 Z" fill="#7f1d1d" opacity="0.75" />
            <circle cx="320" cy="95" r="46" fill={c3} opacity="0.18" />
            <line x1="120" y1="360" x2="290" y2="110" stroke="#f5f5f4" strokeWidth="2" opacity="0.65" />
            <line x1="520" y1="360" x2="360" y2="105" stroke="#f5f5f4" strokeWidth="2" opacity="0.65" />
          </>
        )}

        {(entry.sceneMotif === 'curses' || entry.sceneMotif === 'chainsaw') && (
          <>
            <circle cx="320" cy="180" r="110" fill={c2} opacity="0.35" />
            <circle cx="320" cy="180" r="72" fill="none" stroke={c3} strokeWidth="5" opacity="0.8" />
            <path d="M180 310 L270 110 L320 220 L380 85 L465 310 Z" fill="#09090b" opacity="0.8" />
            <line x1="0" y1="295" x2="640" y2="295" stroke={c3} strokeWidth="3" opacity="0.55" />
          </>
        )}

        {(entry.sceneMotif === 'forest' || entry.sceneMotif === 'flowers') && (
          <>
            <path d="M0 285 Q180 235 340 275 T640 250 L640 360 L0 360 Z" fill="#06281e" opacity="0.8" />
            <circle cx="320" cy="175" r="88" fill={c3} opacity="0.2" />
            {[120, 210, 420, 510].map((x, idx) => (
              <rect key={x} x={x} y={90 + idx * 14} width={28} height={270} rx="12" fill="#09090b" opacity="0.45" />
            ))}
            {[160, 260, 360, 470].map((x, idx) => (
              <circle key={x} cx={x} cy={290 + (idx % 2) * 14} r="10" fill={c3} opacity="0.85" />
            ))}
          </>
        )}

        {(entry.sceneMotif === 'spy' || entry.sceneMotif === 'guitar' || entry.sceneMotif === 'cyberpunk' || entry.sceneMotif === 'spider') && (
          <>
            <polygon points="0,360 190,80 390,360" fill={c1} opacity="0.65" />
            <polygon points="270,360 470,55 640,360" fill="#09090b" opacity="0.58" />
            <rect x="220" y="95" width="200" height="170" rx="18" fill="none" stroke={c3} strokeWidth="4" opacity="0.8" />
            <circle cx="320" cy="180" r="46" fill={c2} opacity="0.6" />
            <circle cx="320" cy="180" r="18" fill={c3} opacity="0.95" />
          </>
        )}

        {(entry.sceneMotif === 'bebop' || entry.sceneMotif === 'city' || entry.sceneMotif === 'ocean' || entry.sceneMotif === 'bison' || entry.sceneMotif === 'castle') && (
          <>
            <circle cx="480" cy="120" r="68" fill={c3} opacity="0.42" />
            <rect x="60" y="210" width="44" height="150" fill="#09090b" opacity="0.6" />
            <rect x="115" y="165" width="58" height="195" fill="#09090b" opacity="0.72" />
            <rect x="190" y="230" width="75" height="130" fill="#09090b" opacity="0.55" />
            <rect x="440" y="190" width="60" height="170" fill="#09090b" opacity="0.65" />
            <rect x="520" y="140" width="52" height="220" fill="#09090b" opacity="0.75" />
            <path d="M0 285 Q160 250 320 285 T640 285 L640 360 L0 360 Z" fill={c1} opacity="0.9" />
          </>
        )}

        {(entry.sceneMotif === 'notebook' || entry.sceneMotif === 'alchemy' || entry.sceneMotif === 'ninja' || entry.sceneMotif === 'lightning' || entry.sceneMotif === 'volleyball' || entry.sceneMotif === 'robot' || entry.sceneMotif === 'time') && (
          <>
            <circle cx="320" cy="180" r="120" fill="none" stroke={c3} strokeWidth="2.5" strokeDasharray="10 8" opacity="0.7" />
            <circle cx="320" cy="180" r="84" fill="none" stroke={c3} strokeWidth="2" opacity="0.85" />
            <polygon points="320,86 402,226 238,226" fill="none" stroke={c3} strokeWidth="3" opacity="0.8" />
            <polygon points="320,274 402,134 238,134" fill="none" stroke={c2} strokeWidth="2.5" opacity="0.65" />
            <circle cx="320" cy="180" r="22" fill={c3} opacity="0.85" />
          </>
        )}

        {/* Cinematic letterbox glow */}
        <rect width="640" height="360" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
      </svg>

      {/* Subtle corner badge */}
      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-sm text-[11px] font-mono tracking-wider text-white/90 uppercase">
        {variant === 0 ? 'Frame 01 · Scene' : variant === 1 ? 'Frame 02 · Detail' : 'Frame 03 · Quote'}
      </div>

      {/* Clue quote overlay on variant 2 */}
      {variant === 2 && (
        <div className="absolute inset-0 flex items-center justify-center p-6 bg-black/45 backdrop-blur-[2px]">
          <p className="text-center font-medium text-lg md:text-xl text-white drop-shadow-lg max-w-md italic">
            {entry.iconicQuote}
          </p>
        </div>
      )}
    </div>
  );
}

export function CharacterPortraitCard({ entry }: { entry: MediaEntry }) {
  const [c1, c2, c3] = entry.palette;
  const initials = entry.popularCharacter
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className="relative aspect-[3/4] rounded-xl overflow-hidden border border-white/10 flex flex-col items-center justify-center p-4 text-center"
      style={{
        background: `radial-gradient(circle at 35% 25%, ${c3}55 0%, ${c2}aa 48%, ${c1} 100%)`,
      }}
    >
      {/* Stylized anime silhouette avatar */}
      <div className="w-20 h-20 rounded-full border-2 border-white/30 bg-black/35 backdrop-blur-sm flex items-center justify-center shadow-xl mb-3">
        <span className="font-[var(--font-pixel)] text-2xl text-white tracking-wider">
          {initials}
        </span>
      </div>
      <div className="space-y-1">
        <div className="text-[11px] uppercase tracking-wider text-white/80 font-mono">
          {entry.year} · {entry.genres[0]}
        </div>
        <div className="text-xs font-medium text-white/95 leading-snug">
          {entry.characterHints[0]}
        </div>
        <div className="text-[11px] text-white/75 leading-snug">
          {entry.characterHints[1]}
        </div>
      </div>
    </div>
  );
}
