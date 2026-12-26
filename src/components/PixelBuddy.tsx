export type BuddyId = 'krill' | 'squid' | 'angler' | 'mantis';

export const BUDDY_META: Record<BuddyId, { name: string; color: string; desc: string }> = {
  krill: { name: 'Momo Krill', color: '#fb4b7f', desc: 'Classic glowing pink diver buddy.' },
  squid: { name: 'Rare Squid', color: '#f97316', desc: 'Zooms straight through the twilight zone.' },
  angler: { name: 'Deep Angler', color: '#c084fc', desc: 'Carries its own neon lantern.' },
  mantis: { name: 'Prism Mantis', color: '#22d3ee', desc: 'Sees 16 colors of good taste.' },
};

export function PixelBuddy({
  buddy = 'krill',
  size = 56,
  className = '',
}: {
  buddy?: BuddyId;
  size?: number;
  className?: string;
}) {
  const color = BUDDY_META[buddy].color;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      className={className}
      style={{ imageRendering: 'pixelated', filter: `drop-shadow(0 0 10px ${color}aa)` }}
    >
      {buddy === 'krill' && (
        <>
          <rect x="6" y="3" width="4" height="2" fill={color} />
          <rect x="5" y="5" width="6" height="2" fill="#ff85a2" />
          <rect x="4" y="7" width="6" height="2" fill={color} />
          <rect x="5" y="9" width="5" height="2" fill={color} />
          <rect x="7" y="11" width="4" height="2" fill="#e11d48" />
          <rect x="10" y="12" width="3" height="2" fill="#fda4af" />
          <rect x="9" y="4" width="1" height="1" fill="#09090b" />
          <rect x="10" y="2" width="3" height="1" fill="#fda4af" />
          <rect x="3" y="8" width="2" height="1" fill="#fda4af" />
          <rect x="3" y="10" width="2" height="1" fill="#fda4af" />
        </>
      )}
      {buddy === 'squid' && (
        <>
          <rect x="6" y="1" width="4" height="2" fill={color} />
          <rect x="4" y="3" width="8" height="5" fill="#fb923c" />
          <rect x="5" y="8" width="6" height="2" fill={color} />
          <rect x="5" y="5" width="1" height="2" fill="#09090b" />
          <rect x="10" y="5" width="1" height="2" fill="#09090b" />
          <rect x="4" y="10" width="2" height="4" fill="#fdba74" />
          <rect x="7" y="10" width="2" height="5" fill="#fdba74" />
          <rect x="10" y="10" width="2" height="4" fill="#fdba74" />
        </>
      )}
      {buddy === 'angler' && (
        <>
          <rect x="8" y="1" width="1" height="3" fill="#e9d5ff" />
          <rect x="10" y="1" width="2" height="2" fill="#fde047" />
          <rect x="9" y="2" width="1" height="1" fill="#fde047" />
          <rect x="3" y="5" width="9" height="6" fill={color} />
          <rect x="2" y="7" width="1" height="3" fill="#7e22ce" />
          <rect x="9" y="6" width="2" height="2" fill="#fef08a" />
          <rect x="10" y="7" width="1" height="1" fill="#09090b" />
          <rect x="8" y="10" width="4" height="1" fill="#ffffff" />
          <rect x="4" y="11" width="7" height="2" fill="#9333ea" />
        </>
      )}
      {buddy === 'mantis' && (
        <>
          <rect x="4" y="3" width="8" height="3" fill="#22d3ee" />
          <rect x="3" y="6" width="10" height="3" fill="#ec4899" />
          <rect x="4" y="9" width="8" height="2" fill="#a3e635" />
          <rect x="5" y="11" width="6" height="2" fill="#facc15" />
          <rect x="5" y="2" width="2" height="2" fill="#ffffff" />
          <rect x="9" y="2" width="2" height="2" fill="#ffffff" />
          <rect x="6" y="2" width="1" height="1" fill="#09090b" />
          <rect x="10" y="2" width="1" height="1" fill="#09090b" />
          <rect x="1" y="7" width="2" height="3" fill="#38bdf8" />
          <rect x="13" y="7" width="2" height="3" fill="#38bdf8" />
        </>
      )}
    </svg>
  );
}
