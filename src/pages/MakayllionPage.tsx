import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Copy,
  Search,
  Settings,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  MAKAYLLION_DIVES,
  OCEAN_MARKERS,
  TIER_META,
  type MakayllionAnswer,
  type RarityTier,
} from '../data/makayllionData';
import { BUDDY_META, PixelBuddy, type BuddyId } from '../components/PixelBuddy';
import { getDayIndex } from '../data/profile';
import { navigate } from '../utils/router';
import {
  copyText,
  type MakayllionDiveSave,
  type MakayllionRoundResult,
  type SaveState,
} from '../utils/storage';
import { levenshtein, normalizeText } from '../utils/fuzzy';
import { playSfx } from '../utils/itunes';

type Phase = 'surface' | 'prompt' | 'result' | 'summary';

function bearingRank(score: number): { title: string; color: string } {
  if (score >= 480) return { title: 'ONE IN A MAKAYLLION', color: '#facc15' };
  if (score >= 360) return { title: 'DEEP CUT LEGEND', color: '#c084fc' };
  if (score >= 250) return { title: 'RARE DIVER', color: '#fb7185' };
  if (score >= 150) return { title: 'SCHOOLER', color: '#38bdf8' };
  return { title: 'PLANKTON', color: '#94a3b8' };
}

function depthBgGradient(depth: number): string {
  if (depth < 200) return 'linear-gradient(180deg, #0d3b66 0%, #092746 55%, #061428 100%)';
  if (depth < 1200) return 'linear-gradient(180deg, #092746 0%, #071933 60%, #050f20 100%)';
  if (depth < 3500) return 'linear-gradient(180deg, #061428 0%, #040b18 65%, #02060f 100%)';
  return 'linear-gradient(180deg, #040814 0%, #02040a 65%, #010205 100%)';
}

export function MakayllionPage({
  save,
  updateSave,
}: {
  save: SaveState;
  updateSave: (updater: (prev: SaveState) => SaveState) => void;
}) {
  const [diveIdx, setDiveIdx] = useState(() => getDayIndex(MAKAYLLION_DIVES.length));
  const [phase, setPhase] = useState<Phase>('surface');
  const [roundIdx, setRoundIdx] = useState(0);
  const [results, setResults] = useState<MakayllionRoundResult[]>([]);
  const [input, setInput] = useState('');
  const [timeLeft, setTimeLeft] = useState(25);
  const [errorMsg, setErrorMsg] = useState('');
  const [shake, setShake] = useState(false);
  const [typoSuggestion, setTypoSuggestion] = useState<{ raw: string; match: MakayllionAnswer } | null>(null);
  const [showWardrobe, setShowWardrobe] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [expandedCatchId, setExpandedCatchId] = useState<string | null>(null);
  const [catchSearch, setCatchSearch] = useState('');
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const dive = MAKAYLLION_DIVES[diveIdx];
  const prompt = dive.prompts[roundIdx] || dive.prompts[0];
  const relaxed = save.settings.relaxedTimer;
  const buddy = save.settings.selectedBuddy;

  const totalScore = results.reduce((s, r) => s + r.points, 0);
  const totalDepth = results.reduce((s, r) => s + r.depth, 0);
  const lastResult = results[results.length - 1];

  const savedDive: MakayllionDiveSave | undefined = save.makayllion[dive.id];

  // Start timer on prompt phase
  useEffect(() => {
    if (phase !== 'prompt' || relaxed) return;
    setTimeLeft(25);
    const t = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(t);
          finishRound({
            promptId: prompt.id,
            answer: '(time out)',
            tier: 'miss',
            points: 0,
            depth: 0,
            comment: 'The radar ran dry before you could dive!',
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [phase, roundIdx, dive.id, relaxed]);

  useEffect(() => {
    if (phase === 'prompt') {
      inputRef.current?.focus();
    }
  }, [phase, roundIdx]);

  const finishRound = (res: MakayllionRoundResult) => {
    playSfx(res.points > 0 ? 'dive' : 'wrong', save.settings.soundEnabled);
    setResults((prev) => {
      const next = [...prev, res];
      if (next.length >= dive.prompts.length) {
        const sc = next.reduce((s, r) => s + r.points, 0);
        const dp = next.reduce((s, r) => s + r.depth, 0);
        updateSave((st) => ({
          ...st,
          makayllion: {
            ...st.makayllion,
            [dive.id]: { completed: true, totalScore: sc, totalDepth: dp, results: next },
          },
        }));
      }
      return next;
    });
    setInput('');
    setTypoSuggestion(null);
    setErrorMsg('');
    setPhase('result');
  };

  const matchAnswer = (raw: string): { exact?: MakayllionAnswer; fuzzy?: MakayllionAnswer } => {
    const norm = normalizeText(raw);
    if (!norm) return {};
    for (const ans of prompt.answers) {
      const cands = [ans.canonical, ...(ans.aliases || [])].map(normalizeText);
      if (cands.includes(norm)) return { exact: ans };
    }
    let best: { ans: MakayllionAnswer; dist: number } | null = null;
    for (const ans of prompt.answers) {
      const cands = [ans.canonical, ...(ans.aliases || [])].map(normalizeText);
      for (const c of cands) {
        const dist = levenshtein(norm, c);
        const maxDist = c.length <= 5 ? 1 : 2;
        if (dist <= maxDist && (!best || dist < best.dist)) {
          best = { ans, dist };
        }
      }
    }
    return best ? { fuzzy: best.ans } : {};
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    // Confirming a previous typo correction preview
    if (typoSuggestion && normalizeText(input) === normalizeText(typoSuggestion.match.canonical)) {
      const meta = TIER_META[typoSuggestion.match.tier];
      finishRound({
        promptId: prompt.id,
        answer: typoSuggestion.match.canonical,
        tier: typoSuggestion.match.tier,
        points: meta.points,
        depth: meta.depth,
        comment: meta.blurb,
      });
      return;
    }

    const { exact, fuzzy } = matchAnswer(input);
    if (exact) {
      const meta = TIER_META[exact.tier];
      finishRound({
        promptId: prompt.id,
        answer: exact.canonical,
        tier: exact.tier,
        points: meta.points,
        depth: meta.depth,
        comment: meta.blurb,
      });
      return;
    }
    if (fuzzy) {
      setTypoSuggestion({ raw: input.trim(), match: fuzzy });
      setInput(fuzzy.canonical);
      setErrorMsg('');
      return;
    }

    // Reject in-place while clock keeps ticking
    playSfx('wrong', save.settings.soundEnabled);
    setErrorMsg(`"${input.trim()}": no echo. try again`);
    setShake(true);
    window.setTimeout(() => setShake(false), 380);
  };

  const startDive = (idx = diveIdx) => {
    setDiveIdx(idx);
    setResults([]);
    setRoundIdx(0);
    setInput('');
    setErrorMsg('');
    setTypoSuggestion(null);
    setPhase('prompt');
  };

  const nearestMarker = useMemo(() => {
    return OCEAN_MARKERS.reduce((best, m) =>
      Math.abs(m.depth - totalDepth) < Math.abs(best.depth - totalDepth) ? m : best
    );
  }, [totalDepth]);

  const handleCopySummary = async () => {
    const dots = results
      .map((r) => {
        if (r.tier === 'makayllion') return '💎';
        if (r.tier === 'deep-cut') return '🟣';
        if (r.tier === 'rare') return '🩷';
        if (r.tier === 'schooler') return '🔵';
        if (r.tier === 'miss') return '⚫';
        return '⚪';
      })
      .join('');
    const txt = [
      `🌊 MAKAYLLION · ${dive.title}`,
      `${dots}`,
      `Score: ${totalScore} / 700 · Depth: -${totalDepth.toLocaleString()}m`,
      `Rank: ${bearingRank(totalScore).title}`,
    ].join('\n');
    if (await copyText(txt)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const pctTimer = (timeLeft / 25) * 100;
  const displayResults = phase === 'summary' && results.length === 0 && savedDive ? savedDive.results : results;
  const displayScore = phase === 'summary' && results.length === 0 && savedDive ? savedDive.totalScore : totalScore;
  const displayDepth = phase === 'summary' && results.length === 0 && savedDive ? savedDive.totalDepth : totalDepth;

  return (
    <div
      className="min-h-screen relative overflow-hidden text-zinc-100 select-none"
      style={{ background: phase === 'surface' ? '#0b192c' : depthBgGradient(displayDepth) }}
    >
      {/* Subtle CRT scanline overlay */}
      <div className="crt-scanlines pointer-events-none fixed inset-0 z-40 opacity-50" />

      {/* Top HUD */}
      <header className="relative z-20 max-w-5xl mx-auto px-4 pt-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => (phase === 'surface' ? navigate('/') : setPhase('surface'))}
            className="pixel-btn inline-flex items-center gap-1.5 px-3 py-2 bg-[#0b1426]/90 border border-cyan-400/50 text-cyan-200 font-[var(--font-pixel)] text-[10px] hover:bg-[#13223d] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> {phase === 'surface' ? 'HUB' : 'SURFACE'}
          </button>

          {phase !== 'surface' && (
            <div className="pixel-box bg-[#0b1426]/90 border border-cyan-400/40 px-3 py-1.5">
              <div className="text-[9px] font-[var(--font-pixel)] text-cyan-300/70">DEPTH</div>
              <div className="text-sm font-mono font-bold text-cyan-300">-{displayDepth.toLocaleString()}m</div>
            </div>
          )}
        </div>

        {/* 7-pip progress bar */}
        {phase !== 'surface' && (
          <div className="hidden sm:flex flex-col items-center gap-1">
            <div className="flex gap-1">
              {dive.prompts.map((p, i) => {
                const res = displayResults[i];
                const bg = res
                  ? res.tier === 'miss'
                    ? '#475569'
                    : TIER_META[res.tier].color
                  : i === roundIdx && phase === 'prompt'
                    ? '#fb4b7f'
                    : '#1e293b';
                return (
                  <div
                    key={p.id}
                    className="w-5 h-3 border border-cyan-200/30 transition-all"
                    style={{ background: bg }}
                  />
                );
              })}
            </div>
            <div className="text-[9px] font-mono tracking-widest text-cyan-200/70 uppercase">
              PROMPT {Math.min(roundIdx + 1, 7)} OF 7
            </div>
          </div>
        )}

        <div className="flex items-center gap-2">
          {phase !== 'surface' && (
            <div className="pixel-box bg-[#0b1426]/90 border border-pink-400/40 px-3 py-1.5 text-right">
              <div className="text-[9px] font-[var(--font-pixel)] text-pink-300/70">SCORE</div>
              <div className="text-sm font-mono font-bold text-pink-400">{displayScore}</div>
            </div>
          )}
          <button
            onClick={() =>
              updateSave((s) => ({ ...s, settings: { ...s.settings, soundEnabled: !s.settings.soundEnabled } }))
            }
            className="pixel-btn p-2 bg-[#0b1426]/90 border border-slate-500/50 text-cyan-200 cursor-pointer"
            aria-label="Toggle sound"
          >
            {save.settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="pixel-btn p-2 bg-[#0b1426]/90 border border-slate-500/50 text-cyan-200 cursor-pointer"
            aria-label="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* SURFACE SCREEN */}
      {phase === 'surface' && (
        <main className="relative z-10 min-h-[calc(100vh-64px)] flex flex-col">
          {/* Sky half */}
          <div className="relative h-56 sm:h-64 bg-gradient-to-b from-[#bae6fd] to-[#e0f2fe] overflow-hidden flex items-end justify-center">
            {/* Pixel Sun */}
            <div className="absolute top-8 right-10 sm:right-20 w-14 h-14 bg-[#fde047] shadow-[0_0_0_6px_#fef08a]" />
            {/* Drifting Pixel Clouds */}
            <div className="cloud-drift-1 absolute top-10 left-0 w-24 h-7 bg-white/90 shadow-[12px_-8px_0_0_rgba(255,255,255,0.9)]" />
            <div className="cloud-drift-2 absolute top-20 left-0 w-20 h-6 bg-white/80 shadow-[10px_-6px_0_0_rgba(255,255,255,0.8)]" />

            {/* Bobbing Pixel Boat */}
            <div className="boat-bob relative -mb-2 flex flex-col items-center">
              <div className="flex items-start">
                <div className="w-2 h-14 bg-[#0f172a]" />
                <div className="w-10 h-6 bg-[#fb4b7f] mt-1" />
              </div>
              <div className="w-32 h-6 bg-[#0f172a] border-t-4 border-slate-600 relative">
                <div className="w-12 h-6 bg-[#1e293b] border-2 border-slate-500 absolute -top-6 left-9" />
              </div>
              <div className="w-24 h-3 bg-[#020617]" />
            </div>
          </div>

          {/* Ocean half */}
          <div className="flex-1 bg-gradient-to-b from-[#0c3559] via-[#071b33] to-[#030916] px-4 py-10 flex flex-col items-center">
            <h1
              className="font-[var(--font-pixel)] text-3xl sm:text-5xl text-cyan-200 tracking-wider text-center"
              style={{ textShadow: '4px 4px 0 #fb4b7f' }}
            >
              MAKAYLLION
            </h1>
            <p className="font-mono text-xs sm:text-sm text-cyan-100/80 mt-3 text-center max-w-md tracking-wide">
              7 prompts. Rare answers sink you deeper. Obvious ones barely count.
              <br />
              <span className="text-pink-400 font-semibold">one in a makayllion.</span>
            </p>

            {/* Pack Selector */}
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {MAKAYLLION_DIVES.map((d, idx) => (
                <button
                  key={d.id}
                  onClick={() => setDiveIdx(idx)}
                  className={`pixel-btn px-3.5 py-2 font-mono text-xs font-bold border cursor-pointer transition ${
                    idx === diveIdx
                      ? 'bg-cyan-400/20 border-cyan-300 text-cyan-100'
                      : 'bg-[#0b1426] border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  Dive #{d.number}
                  {save.makayllion[d.id]?.completed && ' ✓'}
                </button>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => startDive(diveIdx)}
                className="pixel-btn px-8 py-3.5 bg-[#fb4b7f] hover:bg-[#f43f5e] text-white font-[var(--font-pixel)] text-xs sm:text-sm tracking-wider shadow-lg cursor-pointer"
              >
                BEGIN DESCENT ▼
              </button>
              {savedDive?.completed && (
                <button
                  onClick={() => {
                    setResults(savedDive.results);
                    setPhase('summary');
                  }}
                  className="pixel-btn px-5 py-3.5 bg-[#0b1426] border border-cyan-400/60 text-cyan-200 font-[var(--font-pixel)] text-xs cursor-pointer"
                >
                  VIEW LOG
                </button>
              )}
              <button
                onClick={() => setShowWardrobe(true)}
                className="pixel-btn px-4 py-3.5 bg-[#0b1426] border border-purple-400/50 text-purple-200 font-[var(--font-pixel)] text-xs cursor-pointer"
              >
                BUDDY
              </button>
            </div>

            <div className="mt-8 flex items-center gap-4">
              <PixelBuddy buddy={buddy} size={52} className="float-krill" />
              <div className="text-left text-xs font-mono">
                <div className="text-cyan-300 font-bold">{BUDDY_META[buddy].name}</div>
                <div className="text-slate-400">{BUDDY_META[buddy].desc}</div>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* ACTIVE PROMPT PHASE */}
      {phase === 'prompt' && (
        <main className="relative z-10 min-h-[calc(100vh-80px)] flex flex-col items-center justify-center px-4 py-8">
          {/* Ambient swimming fish silhouettes */}
          <div className="pointer-events-none fixed inset-0 overflow-hidden opacity-25">
            <div className="fish-swim absolute top-[32%] text-2xl" style={{ animationDuration: '22s' }}>🐟</div>
            <div className="fish-swim absolute top-[62%] text-xl" style={{ animationDuration: '28s', animationDelay: '-9s' }}>🐠</div>
            <div className="fish-swim absolute top-[48%] text-sm" style={{ animationDuration: '19s', animationDelay: '-4s' }}>· · ·</div>
          </div>

          {/* Right depth ruler */}
          <div className="hidden md:flex fixed right-5 top-28 bottom-24 w-16 flex-col justify-between items-end border-r border-cyan-300/30 pr-2 font-mono text-[10px] text-cyan-200/50 pointer-events-none">
            <span>0m</span>
            <span>-1750m</span>
            <span>-3500m</span>
            <span>-5250m</span>
            <span>-7000m</span>
            <div
              className="absolute right-full mr-2 -translate-y-1/2 px-1.5 py-0.5 bg-pink-500 text-white text-[9px] font-bold whitespace-nowrap"
              style={{ top: `${Math.min(100, (totalDepth / 7000) * 100)}%` }}
            >
              YOU ◄
            </div>
          </div>

          {/* Prompt Card */}
          <div className="pixel-box w-full max-w-xl bg-[#0b1426]/95 border-2 border-cyan-400/50 p-6 sm:p-8 text-center shadow-2xl">
            <div className="text-[11px] font-[var(--font-pixel)] text-pink-400 tracking-widest">
              PROMPT {roundIdx + 1} OF 7 · {prompt.category}
            </div>
            <h2 className="mt-3 text-2xl sm:text-3xl font-bold text-white leading-snug">
              {prompt.prompt}
            </h2>
            <p className="mt-2 font-mono text-xs text-cyan-300/75 tracking-wider">
              ▼ rarer answers sink deeper ▼
            </p>
          </div>

          <div className="my-5">
            <PixelBuddy buddy={buddy} size={56} className="float-krill" />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className={`w-full max-w-xl flex items-center gap-3 ${shake ? 'shake-x' : ''}`}
          >
            {/* Circular radar timer */}
            <div
              className="w-12 h-12 rounded-full shrink-0 flex items-center justify-center font-mono font-bold text-sm border-2 border-cyan-400/60"
              style={{
                background: relaxed
                  ? '#0b1426'
                  : `conic-gradient(#22d3ee ${pctTimer * 3.6}deg, rgba(15,23,42,0.85) 0deg)`,
              }}
            >
              <div className="w-9 h-9 rounded-full bg-[#0b1426] flex items-center justify-center text-cyan-200">
                {relaxed ? '∞' : timeLeft}
              </div>
            </div>

            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setErrorMsg('');
                if (typoSuggestion && normalizeText(e.target.value) !== normalizeText(typoSuggestion.match.canonical)) {
                  setTypoSuggestion(null);
                }
              }}
              placeholder="type one answer…"
              className="flex-1 bg-[#0b1426]/95 border-2 border-cyan-400/70 px-4 py-3 text-white font-mono text-sm sm:text-base focus:outline-none focus:border-cyan-200"
            />

            <button
              type="submit"
              disabled={!input.trim()}
              className="pixel-btn px-5 py-3 bg-[#fb4b7f] hover:bg-[#f43f5e] disabled:opacity-40 text-white font-[var(--font-pixel)] text-xs cursor-pointer"
            >
              DIVE
            </button>
          </form>

          {typoSuggestion && (
            <div className="mt-3 text-xs font-mono text-amber-300 bg-[#0b1426]/90 px-3 py-1.5 border border-amber-400/40">
              “{typoSuggestion.raw}” → “{typoSuggestion.match.canonical}” — hit DIVE again to confirm · or edit
            </div>
          )}
          {errorMsg && (
            <div className="mt-3 text-xs font-mono text-rose-400 bg-[#0b1426]/90 px-3 py-1.5 border border-rose-500/40">
              {errorMsg}
            </div>
          )}
        </main>
      )}

      {/* RESULT / PLUNGE PHASE */}
      {phase === 'result' && lastResult && (() => {
        const meta = lastResult.tier === 'miss' ? null : TIER_META[lastResult.tier];
        const color = meta?.color || '#64748b';
        return (
          <main className="relative z-10 min-h-[calc(100vh-80px)] flex flex-col items-center justify-center px-4 py-8 plunge-in">
            <div className="text-[11px] font-mono text-cyan-200/70 mb-3 tracking-widest uppercase">
              {nearestMarker.label}
            </div>

            <div
              className="pixel-box w-full max-w-md bg-[#0b1426]/95 border-2 p-7 text-center shadow-2xl"
              style={{ borderColor: color }}
            >
              <div className="text-5xl mb-3">{meta?.emoji || '💨'}</div>
              <div
                className="font-[var(--font-pixel)] text-sm sm:text-base tracking-widest"
                style={{ color }}
              >
                {meta?.label || 'NO CATCH'}
              </div>
              <div className="mt-2 text-2xl font-bold text-white">{lastResult.answer}</div>
              <div className="mt-2 font-mono text-sm text-cyan-300">
                +{lastResult.points} PTS · sink {lastResult.depth}m
              </div>
              <p className="mt-3 text-xs text-slate-300 leading-relaxed">{lastResult.comment}</p>

              {/* Show the gem if they didn't find it */}
              {lastResult.tier !== 'makayllion' && (() => {
                const gem = prompt.answers.find((a) => a.tier === 'makayllion');
                return gem ? (
                  <div className="mt-4 pt-3 border-t border-white/10 text-[11px] font-mono text-amber-300/90">
                    💎 1-in-a-Makayllion gem: <strong>{gem.canonical}</strong>
                  </div>
                ) : null;
              })()}
            </div>

            <button
              onClick={() => {
                if (roundIdx + 1 >= dive.prompts.length) {
                  setPhase('summary');
                } else {
                  setRoundIdx((i) => i + 1);
                  setPhase('prompt');
                }
              }}
              className="mt-6 pixel-btn px-8 py-3 bg-[#fb4b7f] hover:bg-[#f43f5e] text-white font-[var(--font-pixel)] text-xs cursor-pointer"
            >
              {roundIdx + 1 >= dive.prompts.length ? 'SURFACE ▲' : 'DESCEND ▼'}
            </button>
          </main>
        );
      })()}

      {/* SUMMARY / DIVE LOG PHASE */}
      {phase === 'summary' && (
        <main className="relative z-10 max-w-3xl mx-auto px-4 py-8 space-y-6">
          <div className="pixel-box bg-[#0b1426]/95 border-2 border-cyan-400/50 p-6 text-center">
            <div className="text-[11px] font-[var(--font-pixel)] text-cyan-300 tracking-widest">
              {dive.title} · COMPLETE
            </div>
            <div className="mt-3 flex items-baseline justify-center gap-6">
              <div>
                <div className="text-4xl sm:text-5xl font-mono font-bold text-pink-400">{displayScore}</div>
                <div className="text-[10px] font-mono text-slate-400">/ 700 PTS</div>
              </div>
              <div>
                <div className="text-3xl sm:text-4xl font-mono font-bold text-cyan-300">
                  -{displayDepth.toLocaleString()}m
                </div>
                <div className="text-[10px] font-mono text-slate-400">TOTAL DEPTH</div>
              </div>
            </div>
            <div
              className="mt-3 font-[var(--font-pixel)] text-xs sm:text-sm"
              style={{ color: bearingRank(displayScore).color }}
            >
              {bearingRank(displayScore).title}
            </div>

            {/* 7-column Plunge Chart */}
            <div className="mt-6 pt-4 border-t border-white/10">
              <div className="text-[10px] font-mono text-slate-400 mb-3">DIVE LOG · DEEPER = RARER</div>
              <div className="grid grid-cols-7 gap-2 h-32 items-start">
                {displayResults.map((r, idx) => {
                  const colHeightPct = Math.max(8, (r.points / 100) * 100);
                  const colColor = r.tier === 'miss' ? '#475569' : TIER_META[r.tier].color;
                  const emoji = r.tier === 'miss' ? '×' : TIER_META[r.tier].emoji;
                  return (
                    <div key={idx} className="flex flex-col items-center h-full">
                      <div className="w-0.5 rounded-b" style={{ height: `${colHeightPct}%`, background: colColor }} />
                      <div className="text-base leading-none mt-1">{emoji}</div>
                      <div className="text-[9px] font-mono text-slate-400 mt-0.5">{r.points}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                onClick={handleCopySummary}
                className="pixel-btn px-6 py-2.5 bg-[#fb4b7f] hover:bg-[#f43f5e] text-white font-[var(--font-pixel)] text-xs inline-flex items-center gap-2 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'COPIED!' : 'COPY RESULT'}
              </button>
              <button
                onClick={() => startDive((diveIdx + 1) % MAKAYLLION_DIVES.length)}
                className="pixel-btn px-5 py-2.5 bg-[#0f2440] border border-cyan-400/50 text-cyan-200 font-[var(--font-pixel)] text-xs cursor-pointer"
              >
                NEXT DIVE ∞
              </button>
            </div>
          </div>

          {/* THE CATCH expandable directory */}
          <div className="pixel-box bg-[#0b1426]/95 border border-slate-700 p-5">
            <h3 className="font-[var(--font-pixel)] text-xs text-cyan-300 mb-3 tracking-widest">
              THE CATCH — TAP ANY PROMPT TO EXPLORE
            </h3>
            <div className="space-y-2">
              {dive.prompts.map((p, idx) => {
                const res = displayResults[idx];
                const isOpen = expandedCatchId === p.id;
                const filtered = p.answers.filter((a) =>
                  normalizeText(a.canonical).includes(normalizeText(catchSearch))
                );
                return (
                  <div key={p.id} className="border border-slate-700/80 rounded-lg overflow-hidden">
                    <button
                      onClick={() => {
                        setExpandedCatchId(isOpen ? null : p.id);
                        setCatchSearch('');
                      }}
                      className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-white/5 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">{p.prompt}</div>
                        <div className="text-[11px] font-mono text-slate-400">
                          You picked: <span className="text-cyan-300">{res?.answer || '—'}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className="text-xs font-mono font-bold"
                          style={{ color: res && res.tier !== 'miss' ? TIER_META[res.tier].color : '#94a3b8' }}
                        >
                          +{res?.points || 0}
                        </span>
                        <ChevronDown className={`w-4 h-4 transition ${isOpen ? 'rotate-180' : ''}`} />
                      </div>
                    </button>
                    {isOpen && (
                      <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-800 space-y-2">
                        <div className="relative">
                          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input
                            type="text"
                            value={catchSearch}
                            onChange={(e) => setCatchSearch(e.target.value)}
                            placeholder="search valid answers..."
                            className="w-full pl-8 pr-3 py-1.5 bg-black/40 border border-slate-700 rounded text-xs font-mono text-white focus:outline-none"
                          />
                        </div>
                        <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto">
                          {filtered
                            .sort((a, b) => TIER_META[b.tier].points - TIER_META[a.tier].points)
                            .map((a) => (
                              <span
                                key={a.canonical}
                                className="text-[11px] px-2 py-0.5 rounded bg-slate-900 border font-mono"
                                style={{ borderColor: `${TIER_META[a.tier].color}66`, color: TIER_META[a.tier].color }}
                              >
                                {TIER_META[a.tier].emoji} {a.canonical} ({TIER_META[a.tier].points})
                              </span>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      )}

      {/* Wardrobe Modal */}
      {showWardrobe && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="pixel-box w-full max-w-md bg-[#0b1426] border-2 border-purple-400/60 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-[var(--font-pixel)] text-xs text-purple-300">CHOOSE YOUR DIVE BUDDY</h3>
              <button onClick={() => setShowWardrobe(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {(Object.keys(BUDDY_META) as BuddyId[]).map((id) => (
                <button
                  key={id}
                  onClick={() => {
                    updateSave((s) => ({ ...s, settings: { ...s.settings, selectedBuddy: id } }));
                    setShowWardrobe(false);
                  }}
                  className={`p-3 rounded-xl border text-center cursor-pointer transition ${
                    buddy === id ? 'border-cyan-300 bg-cyan-400/10' : 'border-slate-700 hover:bg-white/5'
                  }`}
                >
                  <PixelBuddy buddy={id} size={48} className="mx-auto mb-2" />
                  <div className="text-xs font-bold text-white">{BUDDY_META[id].name}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{BUDDY_META[id].desc}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="pixel-box w-full max-w-sm bg-[#0b1426] border-2 border-cyan-400/60 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-[var(--font-pixel)] text-xs text-cyan-300">SETTINGS</h3>
              <button onClick={() => setShowSettings(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <label className="flex items-center justify-between text-xs font-mono cursor-pointer">
              <span>Relaxed mode (no 25s timer)</span>
              <input
                type="checkbox"
                checked={relaxed}
                onChange={() =>
                  updateSave((s) => ({ ...s, settings: { ...s.settings, relaxedTimer: !s.settings.relaxedTimer } }))
                }
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
