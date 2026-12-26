import { useState } from 'react';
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
  const [failed, setFailed] = useState(false);
  const src = entry.screenshots[variant] || entry.screenshots[0];
  const [c1, c2, c3] = entry.palette;

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-white/10 bg-black ${className}`}
      style={
        failed
          ? { background: `linear-gradient(135deg, ${c1} 0%, ${c2} 58%, ${c3} 100%)` }
          : undefined
      }
    >
      {!failed ? (
        <img
          key={src}
          src={src}
          referrerPolicy="no-referrer"
          alt="Anime episode screenshot clue"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover block"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center p-6 text-center text-white/90 text-sm">
          {entry.visualClues[variant]}
        </div>
      )}

      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-sm text-[11px] font-mono tracking-wider text-white/95 uppercase">
        {variant === 0 ? 'Screenshot 01' : variant === 1 ? 'Screenshot 02' : 'Screenshot 03'}
      </div>
    </div>
  );
}

export function CharacterPortraitCard({
  entry,
  characterIndex = 0,
}: {
  entry: MediaEntry;
  characterIndex?: 0 | 1 | 2;
}) {
  const [failed, setFailed] = useState(false);
  const char = entry.characters[characterIndex] || entry.characters[0];
  const [c1, c2] = entry.palette;

  return (
    <div
      className="relative aspect-[3/4] rounded-xl overflow-hidden border border-white/10 bg-zinc-900"
      style={{ background: `linear-gradient(160deg, ${c1}, ${c2})` }}
    >
      {!failed ? (
        <img
          key={char.imageUrl}
          src={char.imageUrl}
          referrerPolicy="no-referrer"
          alt="Anime character portrait clue"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-top block"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center p-4 text-center text-xs text-white/85">
          {entry.year} · {entry.genres[0]}
        </div>
      )}
    </div>
  );
}
