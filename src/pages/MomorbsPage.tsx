import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  CornerDownLeft,
  Eye,
  Heart,
  HelpCircle,
  Moon,
  Share2,
  Sun,
  Trophy,
  X,
  Check,
  Copy,
} from 'lucide-react';
import {
  MOMORBS_COLORS,
  MOMORBS_PACKS,
  type MomorbsPuzzle,
} from '../data/momorbsData';
import { getDayIndex } from '../data/profile';
import { navigate } from '../utils/router';
import {
  copyText,
  type MomorbsPuzzleSave,
  type SaveState,
} from '../utils/storage';
import { normalizeText } from '../utils/fuzzy';
import { playSfx } from '../utils/itunes';

function emptyPuzzleSave(): MomorbsPuzzleSave {
  return {
    solvedIds: [],
    wrongAttempts: [],
    wrongCount: 0,
    revealed: false,
    orbs: 0,
    hearts: 3,
    locked: false,
  };
}

function getPuzzleItemCount(puzzle: MomorbsPuzzle): number {
  if (puzzle.type === 'in-other-words') return puzzle.inOtherWordsItems?.length || 1;
  if (puzzle.type === 'binary-sort') return puzzle.binarySortItems?.length || 1;
  if (puzzle.type === 'pair-match') return puzzle.pairMatchItems?.length || 1;
  return puzzle.sharedValueItems?.length || 1;
}

function OrbCircle({
  fill,
  color,
  size = 20,
}: {
  fill: number; // 0 to 1
  color: string;
  size?: number;
}) {
  const r = 8;
  const cx = 10;
  const cy = 10;
  const clamped = Math.max(0, Math.min(1, fill));
  let wedgePath = '';
  if (clamped > 0 && clamped < 1) {
    const angle = clamped * 2 * Math.PI - Math.PI / 2;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    const large = clamped > 0.5 ? 1 : 0;
    wedgePath = `M ${cx} ${cy} L ${cx} ${cy - r} A ${r} ${r} 0 ${large} 1 ${x} ${y} Z`;
  }

  return (
    <svg width={size} height={size} viewBox="0 0 20 20" className="shrink-0">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="1.8" />
      {clamped >= 1 && <circle cx={cx} cy={cy} r={r} fill={color} />}
      {clamped > 0 && clamped < 1 && <path d={wedgePath} fill={color} />}
    </svg>
  );
}

function OrbTrio({ orbs, color, size = 18 }: { orbs: number; color: string; size?: number }) {
  return (
    <div className="flex items-center gap-1">
      {[0, 1, 2].map((i) => (
        <OrbCircle key={i} fill={orbs - i} color={color} size={size} />
      ))}
    </div>
  );
}

function HeartTrio({ hearts, color, size = 16 }: { hearts: number; color: string; size?: number }) {
  return (
    <div className="flex items-center gap-1">
      {[0, 1, 2].map((i) => (
        <Heart
          key={i}
          width={size}
          height={size}
          strokeWidth={2}
          style={{
            color,
            fill: i < hearts ? color : 'transparent',
            opacity: i < hearts ? 1 : 0.45,
          }}
        />
      ))}
    </div>
  );
}

function DailySixMeter({
  puzzles,
  packSave,
}: {
  puzzles: MomorbsPuzzle[];
  packSave: Record<string, MomorbsPuzzleSave>;
}) {
  const segments: string[] = [];
  for (const p of puzzles) {
    const earned = Math.floor((packSave[p.id]?.orbs || 0) + 0.001);
    for (let i = 0; i < earned; i++) {
      segments.push(MOMORBS_COLORS[p.color].hex);
    }
  }
  const totalOrbs = puzzles.reduce((s, p) => s + (packSave[p.id]?.orbs || 0), 0);
  const won = totalOrbs >= 6;

  return (
    <div className="flex items-center justify-center gap-2">
      {[0, 1, 2, 3, 4, 5].map((idx) => {
        const filledColor = segments[idx];
        const isTrophy = idx === 5;
        return (
          <div
            key={idx}
            className="w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300"
            style={{
              background: filledColor || 'transparent',
              border: filledColor
                ? `2px solid ${filledColor}`
                : '2px dashed rgba(113,113,122,0.5)',
            }}
          >
            {isTrophy && (
              <Trophy
                className="w-3.5 h-3.5"
                style={{ color: filledColor || (won ? '#facc15' : '#9ca3af') }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function MomorbsPage({
  save,
  updateSave,
}: {
  save: SaveState;
  updateSave: (updater: (prev: SaveState) => SaveState) => void;
}) {
  const [packIdx, setPackIdx] = useState(() => getDayIndex(MOMORBS_PACKS.length));
  const [activePuzzleId, setActivePuzzleId] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [copied, setCopied] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [openSortItemId, setOpenSortItemId] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<{ text: string; ok: boolean } | null>(null);

  const dark = save.settings.darkMode;
  const pack = MOMORBS_PACKS[packIdx];
  const packSave = save.momorbs[pack.id] || {};
  const activePuzzle = pack.puzzles.find((p) => p.id === activePuzzleId) || null;
  const activeSave = activePuzzle ? packSave[activePuzzle.id] || emptyPuzzleSave() : null;

  const totalOrbs = pack.puzzles.reduce((s, p) => s + (packSave[p.id]?.orbs || 0), 0);

  const mutatePuzzle = (puzzle: MomorbsPuzzle, fn: (cur: MomorbsPuzzleSave) => MomorbsPuzzleSave) => {
    updateSave((prev) => {
      const pMap = { ...(prev.momorbs[pack.id] || {}) };
      const cur = pMap[puzzle.id] || emptyPuzzleSave();
      const next = fn({ ...cur, solvedIds: [...cur.solvedIds], wrongAttempts: [...cur.wrongAttempts] });
      const total = getPuzzleItemCount(puzzle);
      next.orbs = Math.min(3, (next.solvedIds.length / total) * 3);
      pMap[puzzle.id] = next;
      return {
        ...prev,
        momorbs: { ...prev.momorbs, [pack.id]: pMap },
      };
    });
  };

  const flashFeedback = (text: string, ok: boolean) => {
    setFeedbackMsg({ text, ok });
    window.setTimeout(() => setFeedbackMsg(null), 1600);
  };

  const recordCorrect = (puzzle: MomorbsPuzzle, itemId: string) => {
    playSfx('correct', save.settings.soundEnabled);
    mutatePuzzle(puzzle, (cur) => {
      if (cur.solvedIds.includes(itemId)) return cur;
      return { ...cur, solvedIds: [...cur.solvedIds, itemId] };
    });
  };

  const recordWrong = (puzzle: MomorbsPuzzle, wrongLabel: string) => {
    playSfx('wrong', save.settings.soundEnabled);
    mutatePuzzle(puzzle, (cur) => {
      const hearts = Math.max(0, cur.hearts - 1);
      return {
        ...cur,
        hearts,
        wrongCount: cur.wrongCount + 1,
        wrongAttempts: [...cur.wrongAttempts, wrongLabel],
        locked: hearts === 0,
      };
    });
  };

  const handleRevealPuzzle = (puzzle: MomorbsPuzzle) => {
    mutatePuzzle(puzzle, (cur) => ({ ...cur, revealed: true, locked: true }));
  };

  const handleCopyShare = async (includeHearts: boolean) => {
    const lines = [
      `Daily Momorbs — ${pack.label}`,
      `${totalOrbs >= 6 ? '🏆' : '⚪'} ${totalOrbs.toFixed(1)} / 6 orbs`,
      ...pack.puzzles.map((p) => {
        const ps = packSave[p.id] || emptyPuzzleSave();
        const dot =
          p.color === 'orange' ? '🟠' : p.color === 'green' ? '🟢' : p.color === 'blue' ? '🔵' : '🟣';
        const filled = Math.floor(ps.orbs + 0.001);
        const orbStr = dot.repeat(filled) + '⚪'.repeat(Math.max(0, 3 - filled));
        const heartStr = includeHearts
          ? '  ' + '❤️'.repeat(ps.hearts) + '🤍'.repeat(3 - ps.hearts)
          : '';
        return `${orbStr}${heartStr}`;
      }),
    ].join('\n');
    const ok = await copyText(lines);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  // Shuffled right/bottom pools memoized per puzzle
  const shuffledRight = useMemo(() => {
    if (!activePuzzle) return [];
    const items =
      activePuzzle.type === 'pair-match'
        ? activePuzzle.pairMatchItems || []
        : activePuzzle.type === 'shared-values'
          ? activePuzzle.sharedValueItems || []
          : [];
    return [...items].sort((a, b) => a.id.localeCompare(b.id) * 1.1 + (a.id.charCodeAt(a.id.length - 1) % 3) - 1);
  }, [activePuzzle?.id]);

  const tryMatchPair = (puzzle: MomorbsPuzzle, leftId: string, rightId: string) => {
    if (leftId === rightId) {
      recordCorrect(puzzle, leftId);
      flashFeedback('Matched!', true);
    } else {
      recordWrong(puzzle, `Mismatch`);
      flashFeedback('Not a match — lost 1 heart', false);
    }
    setSelectedLeft(null);
    setSelectedRight(null);
  };

  const bgClass = dark ? 'bg-[#121215] text-zinc-100' : 'bg-white text-zinc-900';
  const mutedClass = dark ? 'text-zinc-400' : 'text-zinc-500';
  const borderClass = dark ? 'border-zinc-800' : 'border-zinc-200';
  const chipBg = dark ? 'bg-zinc-900 hover:bg-zinc-800 border-zinc-700' : 'bg-white hover:bg-zinc-50 border-zinc-200';

  return (
    <div className={`min-h-screen font-[var(--font-outfit)] transition-colors ${bgClass}`}>
      <div className="max-w-[680px] mx-auto px-4 pb-16">
        {/* Top Header */}
        <header className={`sticky top-0 z-30 pt-4 pb-3 backdrop-blur-md ${dark ? 'bg-[#121215]/90' : 'bg-white/95'}`}>
          <div className="flex items-center justify-between">
            <button
              onClick={() => (activePuzzle ? setActivePuzzleId(null) : navigate('/'))}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border ${chipBg} cursor-pointer`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {activePuzzle ? 'All 4' : 'Hub'}
            </button>

            <button
              onClick={() => setActivePuzzleId(null)}
              className="flex items-center text-2xl sm:text-3xl font-extrabold tracking-tight cursor-pointer"
            >
              <span>Daily M</span>
              <span
                className="inline-block w-6 h-6 mx-0.5 rounded-full align-middle"
                style={{
                  background: 'conic-gradient(#f97316, #22c55e, #3b82f6, #a855f7, #f97316)',
                  WebkitMask: 'radial-gradient(farthest-side, transparent 58%, #000 60%)',
                  mask: 'radial-gradient(farthest-side, transparent 58%, #000 60%)',
                }}
              />
              <span>morbs</span>
            </button>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() =>
                  updateSave((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, darkMode: !prev.settings.darkMode },
                  }))
                }
                aria-label="Toggle dark mode"
                className={`p-1.5 rounded-lg border ${chipBg} cursor-pointer`}
              >
                {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setShowHelp(true)}
                aria-label="How to play"
                className={`p-1.5 rounded-lg border ${chipBg} cursor-pointer`}
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Pack switcher */}
          <div className="mt-3 flex items-center justify-center gap-4 text-xs">
            <button
              onClick={() => {
                setPackIdx((i) => (i - 1 + MOMORBS_PACKS.length) % MOMORBS_PACKS.length);
                setActivePuzzleId(null);
              }}
              className={`inline-flex items-center gap-0.5 ${mutedClass} hover:text-current cursor-pointer`}
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>
            <span className="font-semibold text-sm">{pack.label}</span>
            <button
              onClick={() => {
                setPackIdx((i) => (i + 1) % MOMORBS_PACKS.length);
                setActivePuzzleId(null);
              }}
              className={`inline-flex items-center gap-0.5 ${mutedClass} hover:text-current cursor-pointer`}
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* 6-slot Daily Orb Meter */}
          <div className="mt-3">
            <DailySixMeter puzzles={pack.puzzles} packSave={packSave} />
          </div>

          {activePuzzle && (
            <div
              className="h-1 rounded-full mt-3"
              style={{ background: MOMORBS_COLORS[activePuzzle.color].hex }}
            />
          )}
        </header>

        {/* Home Feed (4 color-bar puzzle rows) */}
        {!activePuzzle && (
          <main className="mt-4 space-y-6">
            <div className="flex items-center justify-center gap-3">
              <img
                src="./images/couple/momorbs-chibi.webp"
                alt="Chibi couple holding glowing orbs"
                className="w-24 h-24 object-contain rounded-2xl bg-white p-1 shadow-sm border border-zinc-200/80"
              />
              <div className="text-left max-w-[260px]">
                <div className="text-sm font-bold">Collect 6 orbs to win the day!</div>
                <div className={`text-xs mt-0.5 ${mutedClass}`}>
                  Pick any mix of the 4 puzzles below — 3 hearts per puzzle.
                </div>
              </div>
            </div>

            {totalOrbs >= 6 && (
              <div className={`p-4 rounded-2xl border ${borderClass} flex items-center justify-between gap-3`}
                style={{ background: dark ? '#1a241b' : '#f0fdf4' }}>
                <div className="flex items-center gap-3">
                  <img
                    src="./images/couple/momorbs-chibi.webp"
                    alt="Celebration"
                    className="w-11 h-11 rounded-xl bg-white object-contain border border-emerald-200"
                  />
                  <div>
                    <div className="font-bold text-sm flex items-center gap-1.5">
                      <Trophy className="w-4 h-4 text-amber-500" /> You won the day!
                    </div>
                    <div className={`text-xs ${mutedClass}`}>
                      {totalOrbs.toFixed(1)} / 12 total orbs earned across the 4 puzzles.
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setShowShare(true)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Share
                </button>
              </div>
            )}

            <div className="space-y-6">
              {pack.puzzles.map((p) => {
                const c = MOMORBS_COLORS[p.color];
                const ps = packSave[p.id] || emptyPuzzleSave();
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      setActivePuzzleId(p.id);
                      setSelectedLeft(null);
                      setSelectedRight(null);
                      setOpenSortItemId(null);
                    }}
                    className="w-full text-left group cursor-pointer block"
                  >
                    <div className="h-[3px] w-full rounded-full mb-3 transition-transform group-hover:scale-y-150" style={{ background: c.hex }} />
                    <div className="flex items-start justify-between gap-4 px-0.5 py-1">
                      <div>
                        <div className="flex items-baseline gap-2">
                          <h2 className="text-xl font-bold tracking-tight group-hover:underline decoration-2 underline-offset-4">
                            {p.title} {p.edition && <span className="font-semibold opacity-75">{p.edition}</span>}
                          </h2>
                          {ps.locked && (
                            <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                              {ps.revealed ? 'Revealed' : 'Locked'}
                            </span>
                          )}
                        </div>
                        <p className={`text-sm mt-1 ${mutedClass}`}>{p.description}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 shrink-0 pt-1">
                        <OrbTrio orbs={ps.orbs} color={c.hex} />
                        <HeartTrio hearts={ps.hearts} color={c.hex} />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-6 flex items-center justify-center gap-2.5">
              <button
                onClick={() => setShowShare(true)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border ${chipBg} cursor-pointer`}
              >
                <Share2 className="w-3.5 h-3.5" /> share
              </button>
              <button
                onClick={() => setShowStats(true)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border ${chipBg} cursor-pointer`}
              >
                <BarChart3 className="w-3.5 h-3.5" /> stats
              </button>
            </div>
          </main>
        )}

        {/* Active Puzzle View */}
        {activePuzzle && activeSave && (() => {
          const c = MOMORBS_COLORS[activePuzzle.color];
          return (
            <main className="mt-5">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight">
                    {activePuzzle.title} {activePuzzle.edition && <span className="opacity-70">{activePuzzle.edition}</span>}
                  </h2>
                  <p className={`text-sm mt-0.5 ${mutedClass}`}>{activePuzzle.description}</p>
                </div>
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <OrbTrio orbs={activeSave.orbs} color={c.hex} size={20} />
                  <HeartTrio hearts={activeSave.hearts} color={c.hex} size={17} />
                </div>
              </div>

              {feedbackMsg && (
                <div
                  className={`mb-4 px-3.5 py-2 rounded-xl text-xs font-semibold text-center ${
                    feedbackMsg.ok ? 'bg-emerald-500/15 text-emerald-600' : 'bg-rose-500/15 text-rose-600'
                  }`}
                >
                  {feedbackMsg.text}
                </div>
              )}

              {/* Format 1: In Other Words */}
              {activePuzzle.type === 'in-other-words' && (
                <div className="space-y-4">
                  {activePuzzle.example && (
                    <div
                      className={`p-3 rounded-xl border ${borderClass} text-xs flex flex-wrap items-center gap-2`}
                      style={{ background: dark ? '#18181b' : c.softBg }}
                    >
                      <span className="font-bold uppercase tracking-wider" style={{ color: c.hex }}>
                        Example:
                      </span>
                      <span className="font-mono font-bold">{activePuzzle.example.initials}</span>
                      <span>→</span>
                      <span className="italic">{activePuzzle.example.answer}</span>
                    </div>
                  )}

                  {activePuzzle.inOtherWordsItems?.map((item) => {
                    const solved = activeSave.solvedIds.includes(item.id) || activeSave.revealed;
                    const draft = drafts[item.id] || '';
                    const submit = () => {
                      if (solved || activeSave.locked || !draft.trim()) return;
                      const norm = normalizeText(draft);
                      const ok = item.acceptedAnswers.some((a) => normalizeText(a) === norm);
                      if (ok) {
                        recordCorrect(activePuzzle, item.id);
                        flashFeedback('Nice! Orb filling up!', true);
                      } else {
                        setDrafts((d) => ({ ...d, [item.id]: '' }));
                        recordWrong(activePuzzle, `${item.initials}: "${draft.trim()}"`);
                        flashFeedback('Not quite — lost 1 heart', false);
                      }
                    };

                    return (
                      <div key={item.id} className={`p-3.5 rounded-xl border ${borderClass}`}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                          <span className="text-sm font-medium">{item.clue}</span>
                          <span className="font-mono text-sm font-bold tracking-wider" style={{ color: c.hex }}>
                            {item.initials}
                          </span>
                        </div>
                        {solved ? (
                          <div
                            className="px-3 py-2 rounded-lg text-sm font-semibold flex items-center justify-between gap-2"
                            style={{ background: dark ? '#1e293b' : c.softBg, color: dark ? '#fde68a' : c.text }}
                          >
                            <span>{item.answer}</span>
                            <Check className="w-4 h-4 shrink-0" />
                          </div>
                        ) : (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              submit();
                            }}
                            className="flex gap-2"
                          >
                            <input
                              type="text"
                              value={draft}
                              disabled={activeSave.locked}
                              onChange={(e) => setDrafts((d) => ({ ...d, [item.id]: e.target.value }))}
                              placeholder="type expression..."
                              className={`flex-1 px-3 py-2 rounded-lg border ${borderClass} text-sm bg-transparent focus:outline-none focus:ring-2`}
                              style={{ ['--tw-ring-color' as string]: c.hex }}
                            />
                            <button
                              type="submit"
                              disabled={activeSave.locked}
                              className="px-3 rounded-lg text-white cursor-pointer disabled:opacity-40"
                              style={{ background: c.hex }}
                            >
                              <CornerDownLeft className="w-4 h-4" />
                            </button>
                          </form>
                        )}
                        {solved && <p className={`text-xs mt-2 ${mutedClass}`}>{item.note}</p>}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Format 2: Binary Sort */}
              {activePuzzle.type === 'binary-sort' && activePuzzle.categories && (
                <div className="space-y-3">
                  {(() => {
                    const items = activePuzzle.binarySortItems || [];
                    const remA = items.filter((i) => i.category === 'A' && !activeSave.solvedIds.includes(i.id)).length;
                    const remB = items.filter((i) => i.category === 'B' && !activeSave.solvedIds.includes(i.id)).length;
                    return (
                      <>
                        <div className={`grid grid-cols-2 gap-2.5 p-3 rounded-xl border ${borderClass} text-center text-xs font-semibold`}>
                          <div>
                            <div className="text-base">{activePuzzle.categories.A.emoji} {activePuzzle.categories.A.label}</div>
                            <div className={mutedClass}>{remA} left</div>
                          </div>
                          <div>
                            <div className="text-base">{activePuzzle.categories.B.emoji} {activePuzzle.categories.B.label}</div>
                            <div className={mutedClass}>{remB} left</div>
                          </div>
                        </div>

                        {items.map((item) => {
                          const solved = activeSave.solvedIds.includes(item.id) || activeSave.revealed;
                          const isOpen = openSortItemId === item.id;
                          const catInfo = item.category === 'A' ? activePuzzle.categories!.A : activePuzzle.categories!.B;
                          return (
                            <div key={item.id} className={`rounded-xl border ${borderClass} overflow-hidden`}>
                              <button
                                disabled={solved || activeSave.locked}
                                onClick={() => setOpenSortItemId(isOpen ? null : item.id)}
                                className="w-full px-4 py-3 flex items-center justify-between text-left cursor-pointer disabled:cursor-default hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
                              >
                                <span className="font-semibold text-sm">{item.label}</span>
                                {solved ? (
                                  <span
                                    className="px-2.5 py-1 rounded-full text-xs font-bold"
                                    style={{ background: dark ? '#182419' : c.softBg, color: dark ? '#86efac' : c.text }}
                                  >
                                    {catInfo.emoji} {catInfo.label}
                                  </span>
                                ) : (
                                  <span className={`text-xs ${mutedClass}`}>{isOpen ? 'Pick ↓' : 'Choose'}</span>
                                )}
                              </button>
                              {isOpen && !solved && !activeSave.locked && (
                                <div className="grid grid-cols-2 gap-2 px-4 pb-3">
                                  {(['A', 'B'] as const).map((choice) => {
                                    const info = activePuzzle.categories![choice];
                                    return (
                                      <button
                                        key={choice}
                                        onClick={() => {
                                          if (item.category === choice) {
                                            recordCorrect(activePuzzle, item.id);
                                            setOpenSortItemId(null);
                                            flashFeedback(`${item.label} → ${info.label}!`, true);
                                          } else {
                                            recordWrong(activePuzzle, item.label);
                                            flashFeedback('Wrong camp — lost 1 heart', false);
                                          }
                                        }}
                                        className={`py-2.5 rounded-xl border ${chipBg} text-xs font-bold cursor-pointer`}
                                      >
                                        {info.emoji} {info.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                              {solved && <p className={`px-4 pb-3 text-xs ${mutedClass}`}>{item.note}</p>}
                            </div>
                          );
                        })}
                      </>
                    );
                  })()}
                </div>
              )}

              {/* Format 3 & 4: Two-Pool Matching (Pair Match & Shared Values) */}
              {(activePuzzle.type === 'pair-match' || activePuzzle.type === 'shared-values') && (() => {
                const items =
                  activePuzzle.type === 'pair-match'
                    ? (activePuzzle.pairMatchItems || []).map((m) => ({
                        id: m.id,
                        top: m.left,
                        topSub: m.leftSub,
                        bottom: m.right,
                        note: m.note,
                        joiner: activePuzzle.relationHeader?.[1] || '↔',
                      }))
                    : (activePuzzle.sharedValueItems || []).map((s) => ({
                        id: s.id,
                        top: s.topClue,
                        topSub: undefined,
                        bottom: s.bottomClue,
                        note: s.note,
                        joiner: `= ${s.valueLabel} =`,
                      }));

                const solvedItems = items.filter((i) => activeSave.solvedIds.includes(i.id) || activeSave.revealed);
                const unsolvedTop = items.filter((i) => !activeSave.solvedIds.includes(i.id) && !activeSave.revealed);
                const unsolvedBottom = shuffledRight
                  .map((r) => items.find((i) => i.id === r.id)!)
                  .filter((i) => i && !activeSave.solvedIds.includes(i.id) && !activeSave.revealed);

                return (
                  <div className="space-y-5">
                    {unsolvedTop.length > 0 && (
                      <>
                        <div className="flex flex-wrap gap-2">
                          {unsolvedTop.map((i) => {
                            const active = selectedLeft === i.id;
                            return (
                              <button
                                key={i.id}
                                disabled={activeSave.locked}
                                onClick={() => {
                                  if (selectedRight) tryMatchPair(activePuzzle, i.id, selectedRight);
                                  else setSelectedLeft(active ? null : i.id);
                                }}
                                className={`px-3 py-2 rounded-xl border text-left text-xs font-semibold transition cursor-pointer disabled:opacity-40 ${
                                  active ? 'text-white shadow-sm' : chipBg
                                }`}
                                style={active ? { background: c.hex, borderColor: c.hex } : undefined}
                              >
                                <div>{i.top}</div>
                                {i.topSub && <div className="opacity-70 font-normal">{i.topSub}</div>}
                              </button>
                            );
                          })}
                        </div>

                        <div className={`text-center text-xs font-bold tracking-wide uppercase py-1 border-y ${borderClass}`} style={{ color: c.hex }}>
                          {activePuzzle.relationHeader?.join(' · ') || 'Match pairs'}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {unsolvedBottom.map((i) => {
                            const active = selectedRight === i.id;
                            return (
                              <button
                                key={i.id}
                                disabled={activeSave.locked}
                                onClick={() => {
                                  if (selectedLeft) tryMatchPair(activePuzzle, selectedLeft, i.id);
                                  else setSelectedRight(active ? null : i.id);
                                }}
                                className={`px-3 py-2 rounded-xl border text-left text-xs font-semibold transition cursor-pointer disabled:opacity-40 ${
                                  active ? 'text-white shadow-sm' : chipBg
                                }`}
                                style={active ? { background: c.hex, borderColor: c.hex } : undefined}
                              >
                                {i.bottom}
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}

                    {solvedItems.length > 0 && (
                      <div className="space-y-2.5 pt-2">
                        {solvedItems.map((i) => (
                          <div
                            key={i.id}
                            className="p-3 rounded-xl border text-xs"
                            style={{
                              background: dark ? '#18181b' : c.softBg,
                              borderColor: dark ? '#3f3f46' : c.softBorder,
                            }}
                          >
                            <div className="font-bold text-sm">
                              {i.top}{' '}
                              <span className="px-1.5 py-0.5 rounded text-[11px] font-mono" style={{ background: c.hex, color: '#fff' }}>
                                {i.joiner}
                              </span>{' '}
                              {i.bottom}
                            </div>
                            <p className={`mt-1 ${mutedClass}`}>{i.note}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Footer buttons */}
              <div className={`mt-8 pt-4 border-t ${borderClass} flex flex-wrap items-center justify-between gap-2`}>
                <div className="flex flex-wrap gap-1.5">
                  {activePuzzle.tags.map((t) => (
                    <span key={t} className={`text-[11px] px-2 py-0.5 rounded-full border ${borderClass} ${mutedClass}`}>
                      {t}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  {!activeSave.locked && (
                    <button
                      onClick={() => handleRevealPuzzle(activePuzzle)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border ${chipBg} cursor-pointer`}
                    >
                      <Eye className="w-3.5 h-3.5" /> reveal
                    </button>
                  )}
                  <button
                    onClick={() => setActivePuzzleId(null)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white cursor-pointer"
                    style={{ background: c.hex }}
                  >
                    done
                  </button>
                </div>
              </div>
            </main>
          );
        })()}
      </div>

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl p-6 shadow-2xl border ${borderClass} ${dark ? 'bg-zinc-900' : 'bg-white'}`}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold">How to play Daily Momorbs</h3>
              <button onClick={() => setShowHelp(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <ul className={`text-sm space-y-2 ${mutedClass}`}>
              <li>• Four fresh mini-puzzles per pack — Orange, Green, Blue, and Purple.</li>
              <li>• Each puzzle carries <strong className="text-current">3 orbs</strong> and <strong className="text-current">3 hearts</strong>.</li>
              <li>• Collect <strong className="text-current">6 orbs total</strong> in any combination to win the day!</li>
              <li>• Wrong guesses cost a heart. Losing all 3 hearts locks that puzzle, keeping orbs you already earned.</li>
            </ul>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {showShare && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-sm rounded-2xl p-6 shadow-2xl border ${borderClass} ${dark ? 'bg-zinc-900' : 'bg-white'}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Share Momorbs</h3>
              <button onClick={() => setShowShare(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-2">
              <button
                onClick={() => handleCopyShare(true)}
                className="w-full py-2.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy with Hearts'}
              </button>
              <button
                onClick={() => handleCopyShare(false)}
                className={`w-full py-2.5 rounded-xl border ${chipBg} text-sm font-semibold cursor-pointer`}
              >
                Copy Orbs Only
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stats Modal */}
      {showStats && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-sm rounded-2xl p-6 shadow-2xl border ${borderClass} ${dark ? 'bg-zinc-900' : 'bg-white'}`}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold">Pack Stats</h3>
              <button onClick={() => setShowStats(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="text-center py-4">
              <div className="text-4xl font-extrabold">{totalOrbs.toFixed(1)}</div>
              <div className={`text-xs ${mutedClass} mt-1`}>of 12 possible orbs earned ({pack.label})</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
