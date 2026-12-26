import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Headphones,
  Image as ImageIcon,
  Pause,
  Play,
  RotateCcw,
  Snowflake,
  Sparkles,
  Table2,
  Trophy,
  Users,
} from 'lucide-react';
import {
  getMediaById,
  MEDIA_DB,
  MOMOGUESSR_PACKS,
} from '../data/momoguessrData';
import { CharacterPortraitCard, MediaSceneCard } from '../components/MediaArt';
import { getDayIndex } from '../data/profile';
import { navigate } from '../utils/router';
import { copyText, type MomoGuessrPackSave, type SaveState } from '../utils/storage';
import { maskTitleHangman, normalizeText } from '../utils/fuzzy';
import { fetchItunesPreview, playSfx, playSynthPreview } from '../utils/itunes';

type SubMode = 'hub' | 'visual' | 'characters' | 'opening' | 'momodle';

function emptyPackSave(): MomoGuessrPackSave {
  return {
    visualScore: null,
    visualRounds: [],
    charactersScore: null,
    charactersDone: false,
    openingScore: null,
    openingRounds: [],
    momodleScore: null,
    momodleDone: false,
    momodleWon: false,
    momodleGuesses: [],
  };
}

function allCharacterNames(): string[] {
  const set = new Set<string>();
  MEDIA_DB.forEach((m) => m.characters.forEach((c) => set.add(c.name)));
  return Array.from(set).sort();
}

function MediaAutocomplete({
  value,
  onChange,
  onSelect,
  placeholder = 'Type your answer here...',
  items = MEDIA_DB.map((m) => m.title),
}: {
  value: string;
  onChange: (v: string) => void;
  onSelect: (v: string) => void;
  placeholder?: string;
  items?: string[];
}) {
  const [open, setOpen] = useState(false);
  const filtered = useMemo(() => {
    const q = normalizeText(value);
    if (!q) return items.slice(0, 8);
    return items.filter((i) => normalizeText(i).includes(q)).slice(0, 8);
  }, [value, items]);

  return (
    <div className="relative flex-1">
      <input
        type="text"
        value={value}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 160)}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        placeholder={placeholder}
        className="w-full px-3.5 py-2.5 rounded-lg bg-[#121212] border border-zinc-700 text-sm text-white focus:outline-none focus:border-[#ee4266]"
      />
      {open && filtered.length > 0 && (
        <div className="absolute left-0 right-0 mt-1 rounded-lg bg-[#1e1e22] border border-zinc-700 shadow-2xl z-30 max-h-52 overflow-y-auto">
          {filtered.map((item) => (
            <button
              key={item}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                onSelect(item);
                setOpen(false);
              }}
              className="w-full text-left px-3.5 py-2 text-xs text-zinc-100 hover:bg-[#ee4266]/25 cursor-pointer"
            >
              {item}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function MomoGuessrPage({
  save,
  updateSave,
}: {
  save: SaveState;
  updateSave: (updater: (prev: SaveState) => SaveState) => void;
}) {
  const [packIdx, setPackIdx] = useState(() => getDayIndex(MOMOGUESSR_PACKS.length));
  const [mode, setMode] = useState<SubMode>('hub');
  const [copied, setCopied] = useState(false);

  // Visual Clues state
  const [visRound, setVisRound] = useState(0);
  const [visUnlocked, setVisUnlocked] = useState(0);
  const [visActiveTab, setVisActiveTab] = useState(0);
  const [visGuess, setVisGuess] = useState('');
  const [visResolved, setVisResolved] = useState<{ correct: boolean; score: number; guess: string } | null>(null);
  const [visRunning, setVisRunning] = useState<{ id: string; score: number; guess: string; correct: boolean; cluesUsed: number }[]>([]);

  // Characters state
  const [charRound, setCharRound] = useState(0);
  const [charInputs, setCharInputs] = useState<Record<string, { char: string; anime: string }>>({});
  const [charGraded, setCharGraded] = useState(false);
  const [charTotal, setCharTotal] = useState(0);

  // Opening audio state
  const [opRound, setOpRound] = useState(0);
  const [opHintUnlocked, setOpHintUnlocked] = useState(false);
  const [opGuess, setOpGuess] = useState('');
  const [opResolved, setOpResolved] = useState<{ correct: boolean; score: number; guess: string } | null>(null);
  const [opRunning, setOpRunning] = useState<{ id: string; score: number; guess: string; correct: boolean; unlockedHint: boolean }[]>([]);
  const [opPlaying, setOpPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Momodle state
  const [momodleUnlimited, setMomodleUnlimited] = useState(false);
  const [unlimitedTargetId, setUnlimitedTargetId] = useState(
    () => MEDIA_DB[Math.floor(Math.random() * MEDIA_DB.length)].id
  );
  const [momodleGuessText, setMomodleGuessText] = useState('');
  const [unlimitedGuesses, setUnlimitedGuesses] = useState<string[]>([]);
  const [showSummary, setShowSummary] = useState(true);

  const pack = MOMOGUESSR_PACKS[packIdx];
  const packSave = save.momoguessr[pack.id] || emptyPackSave();
  const charList = useMemo(() => allCharacterNames(), []);

  const totalScore =
    (packSave.visualScore || 0) +
    (packSave.charactersScore || 0) +
    (packSave.openingScore || 0) +
    (packSave.momodleScore || 0);

  const updatePack = (fn: (cur: MomoGuessrPackSave) => MomoGuessrPackSave) => {
    updateSave((prev) => {
      const cur = prev.momoguessr[pack.id] || emptyPackSave();
      return {
        ...prev,
        momoguessr: { ...prev.momoguessr, [pack.id]: fn({ ...cur }) },
      };
    });
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setOpPlaying(false);
  };

  useEffect(() => () => stopAudio(), []);

  const openMode = (next: SubMode) => {
    stopAudio();
    setMode(next);
    if (next === 'visual') {
      setVisRound(0);
      setVisUnlocked(0);
      setVisActiveTab(0);
      setVisGuess('');
      setVisResolved(null);
      setVisRunning([]);
    }
    if (next === 'characters') {
      setCharRound(0);
      setCharInputs({});
      setCharGraded(false);
      setCharTotal(0);
    }
    if (next === 'opening') {
      setOpRound(0);
      setOpHintUnlocked(false);
      setOpGuess('');
      setOpResolved(null);
      setOpRunning([]);
    }
  };

  const handleCopyScore = async () => {
    const txt = [
      `🎬 MomoGuessr — ${pack.label}`,
      `Visual: ${packSave.visualScore ?? '—'} / 30,000`,
      `Characters: ${packSave.charactersScore ?? '—'} / 30,000`,
      `Openings: ${packSave.openingScore ?? '—'} / 15,000`,
      `Momodle: ${packSave.momodleScore ?? '—'} / 10,000`,
      `Total: ${totalScore.toLocaleString()} / 85,000`,
    ].join('\n');
    if (await copyText(txt)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  // --- Visual Clues handlers ---
  const visEntry = getMediaById(pack.visualIds[visRound]);
  const visMaxPts = Math.max(2500, 10000 - visUnlocked * 2500);
  const submitVisualGuess = () => {
    if (!visGuess.trim() || visResolved) return;
    const raw = visGuess.trim();
    const norm = normalizeText(raw);
    const ok = [visEntry.title, ...(visEntry.altTitles || [])].some((t) => normalizeText(t) === norm);
    const score = ok ? visMaxPts : 0;
    playSfx(ok ? 'correct' : 'wrong', save.settings.soundEnabled);
    setVisResolved({ correct: ok, score, guess: raw });
    setVisGuess('');
    setVisRunning((prev) => [...prev, { id: visEntry.id, score, guess: raw, correct: ok, cluesUsed: visUnlocked }]);
  };

  // --- Opening player ---
  const opEntry = getMediaById(pack.openingIds[opRound]);
  const toggleOpeningAudio = async () => {
    if (opPlaying) {
      stopAudio();
      return;
    }
    const info = await fetchItunesPreview(opEntry.opQuery);
    if (info.previewUrl) {
      try {
        if (!audioRef.current) {
          audioRef.current = new Audio();
          audioRef.current.onended = () => setOpPlaying(false);
        }
        audioRef.current.src = info.previewUrl;
        audioRef.current.volume = 0.7;
        await audioRef.current.play();
        setOpPlaying(true);
        return;
      } catch {
        // fallback below
      }
    }
    playSynthPreview(opEntry.opTitle, 0.4);
    setOpPlaying(true);
    window.setTimeout(() => setOpPlaying(false), 1800);
  };

  const submitOpeningGuess = () => {
    if (!opGuess.trim() || opResolved) return;
    const raw = opGuess.trim();
    const norm = normalizeText(raw);
    const ok = [opEntry.title, ...(opEntry.altTitles || [])].some((t) => normalizeText(t) === norm);
    const score = ok ? (opHintUnlocked ? 2500 : 5000) : 0;
    playSfx(ok ? 'correct' : 'wrong', save.settings.soundEnabled);
    setOpResolved({ correct: ok, score, guess: raw });
    setOpGuess('');
    setOpRunning((prev) => [...prev, { id: opEntry.id, score, guess: raw, correct: ok, unlockedHint: opHintUnlocked }]);
  };

  // --- Momodle logic ---
  const targetEntry = momodleUnlimited
    ? getMediaById(unlimitedTargetId)
    : getMediaById(pack.momodleTargetId);
  const currentGuesses = momodleUnlimited ? unlimitedGuesses : packSave.momodleGuesses;
  const momodleWon = currentGuesses.includes(targetEntry.id);
  const momodleLost = !momodleWon && currentGuesses.length >= 12;

  const submitMomodle = () => {
    const q = normalizeText(momodleGuessText);
    setMomodleGuessText('');
    if (!q || momodleWon || momodleLost) return;
    const found = MEDIA_DB.find(
      (m) => normalizeText(m.title) === q || (m.altTitles || []).some((a) => normalizeText(a) === q)
    );
    if (!found || currentGuesses.includes(found.id)) {
      playSfx('wrong', save.settings.soundEnabled);
      return;
    }
    const won = found.id === targetEntry.id;
    playSfx(won ? 'correct' : 'pop', save.settings.soundEnabled);
    if (momodleUnlimited) {
      setUnlimitedGuesses((g) => [found.id, ...g]);
    } else {
      const nextGuesses = [found.id, ...packSave.momodleGuesses];
      const score = won
        ? Math.max(1000, 10000 - Math.max(0, nextGuesses.length - 3) * 500)
        : nextGuesses.length >= 12
          ? 0
          : null;
      updatePack((cur) => ({
        ...cur,
        momodleGuesses: nextGuesses,
        momodleWon: won,
        momodleDone: won || nextGuesses.length >= 12,
        momodleScore: score !== null ? score : cur.momodleScore,
      }));
    }
  };

  // Summary constraints for Momodle
  const guessedEntries = currentGuesses.map(getMediaById);
  const minYear = Math.max(...guessedEntries.filter((g) => g.year < targetEntry.year).map((g) => g.year), -Infinity);
  const maxYear = Math.min(...guessedEntries.filter((g) => g.year > targetEntry.year).map((g) => g.year), Infinity);
  const exactYear = guessedEntries.some((g) => g.year === targetEntry.year) ? targetEntry.year : null;
  const matchedTags = Array.from(
    new Set(guessedEntries.flatMap((g) => g.tags.filter((t) => targetEntry.tags.includes(t))))
  );

  return (
    <div className="min-h-screen bg-[#121212] text-zinc-100 relative overflow-x-hidden">
      {save.settings.snowEnabled && (
        <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
          {Array.from({ length: 18 }).map((_, i) => (
            <div
              key={i}
              className="snow-flake absolute text-white/60 text-xs"
              style={{
                left: `${(i * 19) % 100}%`,
                animationDuration: `${7 + (i % 6)}s`,
                animationDelay: `${-(i * 0.7)}s`,
              }}
            >
              ❄
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col lg:flex-row min-h-screen">
        {/* Left Sidebar */}
        <aside className="lg:w-64 shrink-0 bg-[#1a1a1d] border-b lg:border-b-0 lg:border-r border-white/10 p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Hub
            </button>
            <button
              onClick={() =>
                updateSave((s) => ({ ...s, settings: { ...s.settings, snowEnabled: !s.settings.snowEnabled } }))
              }
              className={`p-1.5 rounded-lg cursor-pointer ${
                save.settings.snowEnabled ? 'bg-[#ee4266]/25 text-[#ee4266]' : 'text-zinc-400 hover:text-white'
              }`}
              title="Toggle snow"
            >
              <Snowflake className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => {
              stopAudio();
              setMode('hub');
            }}
            className="text-left cursor-pointer flex items-center gap-3"
          >
            <img
              src="./images/couple/arcade-avatar.webp"
              alt="Momo & you arcade avatar"
              className="w-12 h-12 rounded-full object-cover border-2 border-[#ee4266] shadow-[0_0_16px_rgba(238,66,102,0.45)] shrink-0"
            />
            <div>
              <div className="font-[var(--font-pixel)] text-lg text-[#ee4266] tracking-wider leading-tight">
                MomoGuessr
              </div>
              <div className="text-[11px] text-zinc-400">Real screenshots &amp; portraits</div>
            </div>
          </button>

          <select
            value={packIdx}
            onChange={(e) => {
              setPackIdx(Number(e.target.value));
              setMode('hub');
            }}
            className="w-full px-2.5 py-2 rounded-lg bg-[#121212] border border-white/10 text-xs text-zinc-200 cursor-pointer"
          >
            {MOMOGUESSR_PACKS.map((p, i) => (
              <option key={p.id} value={i}>{p.label}</option>
            ))}
          </select>

          <nav className="grid grid-cols-2 lg:grid-cols-1 gap-1.5 text-xs">
            {[
              { id: 'visual', label: 'Screenshots', score: packSave.visualScore },
              { id: 'characters', label: 'Characters', score: packSave.charactersScore },
              { id: 'opening', label: 'Opening Audio', score: packSave.openingScore },
              { id: 'momodle', label: 'Momodle', score: packSave.momodleScore },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setMomodleUnlimited(false);
                  openMode(m.id as SubMode);
                }}
                className={`px-3 py-2 rounded-lg text-left transition cursor-pointer flex items-center justify-between ${
                  mode === m.id && !momodleUnlimited
                    ? 'bg-[#ee4266]/20 text-white border border-[#ee4266]/40'
                    : 'hover:bg-white/5 text-zinc-300 border border-transparent'
                }`}
              >
                <span className="font-medium">{m.label}</span>
                {m.score !== null && (
                  <span className="font-mono text-[10px] text-[#ee4266]">{m.score.toLocaleString()}</span>
                )}
              </button>
            ))}
          </nav>

          <div className="mt-auto p-3.5 rounded-xl bg-[#121212] border border-white/10">
            <div className="text-[10px] uppercase tracking-wider text-zinc-400">Today score</div>
            <div className="font-mono text-lg font-bold text-white">
              {totalScore.toLocaleString()} <span className="text-xs text-zinc-500">/ 85,000</span>
            </div>
            <button
              onClick={handleCopyScore}
              className="mt-2.5 w-full py-1.5 rounded-lg bg-[#ee4266] hover:bg-[#d93659] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied!' : 'Copy Score'}
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-5 sm:p-8 max-w-5xl mx-auto w-full">
          {/* SUB-HUB */}
          {mode === 'hub' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 space-y-4">
                <h2 className="font-[var(--font-pixel)] text-xl sm:text-2xl text-white tracking-wider">
                  GUESS THE ANIME
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    {
                      id: 'visual',
                      title: '... with a screenshot',
                      desc: '3 rounds · real episode stills & unlockable title mask',
                      icon: <ImageIcon className="w-5 h-5 text-[#ee4266]" />,
                      score: packSave.visualScore,
                      span: 'sm:col-span-2',
                    },
                    {
                      id: 'characters',
                      title: '... characters',
                      desc: '3 rounds · 4 real character portraits (name + anime)',
                      icon: <Users className="w-5 h-5 text-[#8d86c9]" />,
                      score: packSave.charactersScore,
                      span: 'sm:col-span-2',
                    },
                    {
                      id: 'opening',
                      title: '... with opening',
                      desc: '3 audio clips · unlock still hint',
                      icon: <Headphones className="w-5 h-5 text-[#4ca16c]" />,
                      score: packSave.openingScore,
                      span: '',
                    },
                    {
                      id: 'momodle',
                      title: 'Momodle',
                      desc: 'Wordle-style attribute table',
                      icon: <Table2 className="w-5 h-5 text-[#e9b44c]" />,
                      score: packSave.momodleScore,
                      span: '',
                    },
                  ].map((card) => (
                    <button
                      key={card.id}
                      onClick={() => {
                        setMomodleUnlimited(false);
                        openMode(card.id as SubMode);
                      }}
                      className={`${card.span} text-left p-5 rounded-xl bg-[#212126] hover:bg-[#2a2a31] border border-white/10 hover:border-[#ee4266]/60 transition cursor-pointer`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-bold text-base text-white">{card.title}</div>
                          <div className="text-xs text-zinc-400 mt-1">{card.desc}</div>
                        </div>
                        {card.icon}
                      </div>
                      {card.score !== null && (
                        <div className="mt-3 text-xs font-mono font-bold text-[#ee4266]">
                          Score: {card.score.toLocaleString()} ✓
                        </div>
                      )}
                    </button>
                  ))}

                  <button
                    onClick={() => {
                      setMomodleUnlimited(true);
                      setUnlimitedGuesses([]);
                      setUnlimitedTargetId(MEDIA_DB[Math.floor(Math.random() * MEDIA_DB.length)].id);
                      setMode('momodle');
                    }}
                    className="sm:col-span-2 text-left p-4 rounded-xl bg-gradient-to-r from-[#212126] to-[#2e1722] border border-[#ee4266]/30 hover:border-[#ee4266] transition cursor-pointer flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-sm text-white">Unlimited Momodle</div>
                      <div className="text-xs text-zinc-400">Random targets from your 10 watched anime</div>
                    </div>
                    <Sparkles className="w-5 h-5 text-[#ee4266]" />
                  </button>
                </div>
              </div>

              {/* Right Watchlist Card */}
              <div className="lg:col-span-4 space-y-3">
                <h2 className="font-[var(--font-pixel)] text-lg text-white tracking-wider">
                  OUR WATCHLIST
                </h2>
                <div className="rounded-xl overflow-hidden border border-white/10 bg-[#1a1a1d] divide-y divide-white/5">
                  {MEDIA_DB.map((m, idx) => (
                    <div key={m.id} className="px-3.5 py-2 flex items-center gap-2.5 text-xs">
                      <img
                        src={m.coverImage}
                        referrerPolicy="no-referrer"
                        alt=""
                        className="w-7 h-9 rounded object-cover shrink-0 bg-zinc-800"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-zinc-100 truncate">{m.title}</div>
                        <div className="text-[10px] text-zinc-400">{m.year} · {m.studio}</div>
                      </div>
                      <span className="font-mono text-[10px] text-pink-400">#{idx + 1}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VISUAL CLUES (REAL SCREENSHOTS) */}
          {mode === 'visual' && (
            <div className="max-w-2xl mx-auto space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-[var(--font-pixel)] text-lg text-white">
                  SCREENSHOT · ROUND {visRound + 1}/3
                </h2>
                <span className="px-2.5 py-1 rounded bg-[#ee4266]/20 text-[#ee4266] font-mono text-xs font-bold">
                  {visRound === 0 ? 'Easy' : visRound === 1 ? 'Medium' : 'Hard'} · {visMaxPts.toLocaleString()} pts
                </span>
              </div>

              <MediaSceneCard entry={visEntry} variant={(visActiveTab as 0 | 1 | 2)} className="aspect-video w-full" />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {[0, 1, 2].map((idx) => {
                  const locked = idx > visUnlocked && !visResolved;
                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        if (locked) {
                          setVisUnlocked(idx);
                          setVisActiveTab(idx);
                        } else {
                          setVisActiveTab(idx);
                        }
                      }}
                      className={`py-2 px-2 rounded-lg border font-semibold cursor-pointer ${
                        visActiveTab === idx && !locked
                          ? 'bg-[#ee4266] border-[#ee4266] text-white'
                          : 'bg-[#212126] border-white/10 text-zinc-200 hover:border-white/30'
                      }`}
                    >
                      {idx === 0 ? 'Shot 1 (Free)' : locked ? `Unlock Shot ${idx + 1} (-2500)` : `Shot ${idx + 1}`}
                    </button>
                  );
                })}
                <button
                  onClick={() => {
                    if (visUnlocked < 3) setVisUnlocked(3);
                  }}
                  className="py-2 px-2 rounded-lg border bg-[#212126] border-white/10 text-zinc-200 hover:border-white/30 font-semibold cursor-pointer"
                >
                  {visUnlocked >= 3 || visResolved ? 'Title Clue ✓' : 'Title Mask (-2500)'}
                </button>
              </div>

              {(visUnlocked >= 3 || visResolved) && (
                <div className="p-3 rounded-xl bg-[#212126] border border-white/10 font-mono text-amber-300 text-xs tracking-wider">
                  Mask: {maskTitleHangman(visEntry.title)}
                </div>
              )}

              {!visResolved ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitVisualGuess();
                  }}
                  className="flex gap-2"
                >
                  <MediaAutocomplete value={visGuess} onChange={setVisGuess} onSelect={(v) => setVisGuess(v)} />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#ee4266] hover:bg-[#d93659] text-white font-bold text-xs cursor-pointer"
                  >
                    GUESS
                  </button>
                </form>
              ) : (
                <div className={`p-4 rounded-xl border ${visResolved.correct ? 'bg-[#4ca16c]/15 border-[#4ca16c]' : 'bg-[#e62e2e]/15 border-[#e62e2e]'}`}>
                  <div className="flex items-center gap-4">
                    <img
                      src={visEntry.coverImage}
                      referrerPolicy="no-referrer"
                      alt={visEntry.title}
                      className="w-16 h-22 rounded-lg object-cover shrink-0 border border-white/10"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-base text-white">{visEntry.title}</div>
                      <div className="text-xs text-zinc-300">{visEntry.studio} · {visEntry.year} · ★ {visEntry.score}</div>
                      <div className="text-xs text-zinc-400 mt-1">Your guess: {visResolved.guess}</div>
                    </div>
                    <div className="font-mono font-bold text-lg shrink-0">{visResolved.score.toLocaleString()} pts</div>
                  </div>
                  <button
                    onClick={() => {
                      if (visRound + 1 < 3) {
                        setVisRound((r) => r + 1);
                        setVisUnlocked(0);
                        setVisActiveTab(0);
                        setVisGuess('');
                        setVisResolved(null);
                      } else {
                        const finalScore = visRunning.reduce((s, r) => s + r.score, 0);
                        updatePack((cur) => ({ ...cur, visualScore: finalScore, visualRounds: visRunning }));
                        setMode('hub');
                      }
                    }}
                    className="mt-4 w-full py-2.5 rounded-lg bg-white text-zinc-900 font-bold text-xs cursor-pointer"
                  >
                    {visRound + 1 < 3 ? 'Next Round →' : 'Finish & Save Score'}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* CHARACTERS MODE (REAL PORTRAITS) */}
          {mode === 'characters' && (() => {
            const slots = pack.characterRounds[charRound];
            const gradeRound = () => {
              let roundPts = 0;
              slots.forEach((slot) => {
                const key = `${slot.mediaId}-${slot.charIdx}`;
                const entry = getMediaById(slot.mediaId);
                const ch = entry.characters[slot.charIdx];
                const inp = charInputs[key] || { char: '', anime: '' };
                const charMatches = [ch.name, ...(ch.aliases || [])].some(
                  (a) => normalizeText(a) === normalizeText(inp.char)
                );
                const animeMatches = [entry.title, ...(entry.altTitles || [])].some(
                  (t) => normalizeText(t) === normalizeText(inp.anime)
                );
                if (charMatches) roundPts += 2000;
                if (animeMatches) roundPts += 500;
              });
              setCharTotal((t) => t + roundPts);
              setCharGraded(true);
              playSfx(roundPts >= 5000 ? 'correct' : 'pop', save.settings.soundEnabled);
            };
            return (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-[var(--font-pixel)] text-lg text-white">
                    CHARACTERS · ROUND {charRound + 1}/3
                  </h2>
                  <span className="font-mono text-xs text-zinc-400">2,000 name + 500 anime</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {slots.map((slot) => {
                    const key = `${slot.mediaId}-${slot.charIdx}`;
                    const entry = getMediaById(slot.mediaId);
                    const ch = entry.characters[slot.charIdx];
                    const inp = charInputs[key] || { char: '', anime: '' };
                    const charOk = [ch.name, ...(ch.aliases || [])].some(
                      (a) => normalizeText(a) === normalizeText(inp.char)
                    );
                    const animeOk = [entry.title, ...(entry.altTitles || [])].some(
                      (t) => normalizeText(t) === normalizeText(inp.anime)
                    );
                    return (
                      <div key={key} className="space-y-2">
                        <CharacterPortraitCard entry={entry} characterIndex={slot.charIdx} />
                        {!charGraded ? (
                          <>
                            <MediaAutocomplete
                              value={inp.char}
                              placeholder="Character name..."
                              items={charList}
                              onChange={(v) => setCharInputs((c) => ({ ...c, [key]: { ...inp, char: v } }))}
                              onSelect={(v) => setCharInputs((c) => ({ ...c, [key]: { ...inp, char: v } }))}
                            />
                            <MediaAutocomplete
                              value={inp.anime}
                              placeholder="Anime title..."
                              onChange={(v) => setCharInputs((c) => ({ ...c, [key]: { ...inp, anime: v } }))}
                              onSelect={(v) => setCharInputs((c) => ({ ...c, [key]: { ...inp, anime: v } }))}
                            />
                          </>
                        ) : (
                          <div className="text-xs space-y-1 p-2.5 rounded-lg bg-[#212126] border border-white/10">
                            <div className={charOk ? 'text-[#4ca16c] font-bold' : 'text-rose-400'}>
                              {charOk ? '✓' : '✗'} {ch.name}
                            </div>
                            <div className={animeOk ? 'text-[#4ca16c]' : 'text-zinc-400'}>
                              {animeOk ? '✓' : '✗'} {entry.title}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {!charGraded ? (
                  <button
                    onClick={gradeRound}
                    className="w-full py-3 rounded-xl bg-[#ee4266] hover:bg-[#d93659] text-white font-bold text-sm cursor-pointer"
                  >
                    SUBMIT ROUND
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      if (charRound + 1 < 3) {
                        setCharRound((r) => r + 1);
                        setCharGraded(false);
                        setCharInputs({});
                      } else {
                        updatePack((cur) => ({ ...cur, charactersScore: charTotal, charactersDone: true }));
                        setMode('hub');
                      }
                    }}
                    className="w-full py-3 rounded-xl bg-white text-zinc-900 font-bold text-sm cursor-pointer"
                  >
                    {charRound + 1 < 3 ? `Next Round (${charTotal.toLocaleString()} pts so far) →` : `Finish & Save (${charTotal.toLocaleString()} pts)`}
                  </button>
                )}
              </div>
            );
          })()}

          {/* OPENING AUDIO MODE */}
          {mode === 'opening' && (
            <div className="max-w-xl mx-auto space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-[var(--font-pixel)] text-lg text-white">
                  OPENING · ROUND {opRound + 1}/3
                </h2>
                <span className="font-mono text-xs text-[#4ca16c]">
                  {opHintUnlocked ? '2,500' : '5,000'} pts available
                </span>
              </div>

              <div className="p-6 rounded-2xl bg-[#212126] border border-white/10 text-center space-y-4">
                <button
                  onClick={toggleOpeningAudio}
                  className="w-20 h-20 rounded-full bg-[#ee4266] hover:bg-[#d93659] text-white mx-auto flex items-center justify-center shadow-xl cursor-pointer transition"
                >
                  {opPlaying ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-1" />}
                </button>
                <div className="text-xs text-zinc-400">
                  {opPlaying ? 'Playing 30s preview (iTunes / synth fallback)...' : 'Click to listen — Audio Only Mode'}
                </div>

                {opHintUnlocked || opResolved ? (
                  <div className="space-y-3 pt-3 border-t border-white/10">
                    <MediaSceneCard entry={opEntry} variant={0} className="aspect-video w-full" />
                    <div className="text-xs font-mono text-amber-300">
                      Artist hint: {opEntry.opArtist} · Year: {opEntry.year}
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setOpHintUnlocked(true)}
                    className="px-4 py-2 rounded-lg border border-white/15 bg-black/30 text-xs font-semibold hover:bg-black/50 cursor-pointer"
                  >
                    Unlock Screenshot + Artist Hint (-2,500 pts)
                  </button>
                )}
              </div>

              {!opResolved ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitOpeningGuess();
                  }}
                  className="flex gap-2"
                >
                  <MediaAutocomplete value={opGuess} onChange={setOpGuess} onSelect={setOpGuess} />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#ee4266] text-white font-bold text-xs cursor-pointer"
                  >
                    GUESS
                  </button>
                </form>
              ) : (
                <div className={`p-4 rounded-xl border ${opResolved.correct ? 'bg-[#4ca16c]/15 border-[#4ca16c]' : 'bg-[#e62e2e]/15 border-[#e62e2e]'}`}>
                  <div className="flex items-center gap-4">
                    <img
                      src={opEntry.coverImage}
                      referrerPolicy="no-referrer"
                      alt={opEntry.title}
                      className="w-14 h-20 rounded-lg object-cover shrink-0 border border-white/10"
                    />
                    <div className="flex-1">
                      <div className="font-bold text-white">{opEntry.title} — “{opEntry.opTitle}”</div>
                      <div className="text-xs text-zinc-300 mt-0.5">{opEntry.opArtist} · {opResolved.score.toLocaleString()} pts</div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      stopAudio();
                      if (opRound + 1 < 3) {
                        setOpRound((r) => r + 1);
                        setOpHintUnlocked(false);
                        setOpGuess('');
                        setOpResolved(null);
                      } else {
                        const finalScore = opRunning.reduce((s, r) => s + r.score, 0);
                        updatePack((cur) => ({ ...cur, openingScore: finalScore, openingRounds: opRunning }));
                        setMode('hub');
                      }
                    }}
                    className="mt-3 w-full py-2.5 rounded-lg bg-white text-zinc-900 font-bold text-xs cursor-pointer"
                  >
                    {opRound + 1 < 3 ? 'Next Track →' : 'Finish & Save Score'}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* MOMODLE */}
          {mode === 'momodle' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-[var(--font-pixel)] text-xl text-white">
                    {momodleUnlimited ? 'MOMODLE · UNLIMITED' : 'MOMODLE'}
                  </h2>
                  <div className="text-xs text-zinc-400">
                    Guess {currentGuesses.length} / 12 · Green = exact match · Amber = partial
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowSummary((s) => !s)}
                    className="px-3 py-1.5 rounded-lg bg-[#212126] border border-white/10 text-xs cursor-pointer"
                  >
                    {showSummary ? 'Hide Summary' : 'Show Summary'}
                  </button>
                  {momodleUnlimited && (
                    <button
                      onClick={() => {
                        setUnlimitedGuesses([]);
                        setUnlimitedTargetId(MEDIA_DB[Math.floor(Math.random() * MEDIA_DB.length)].id);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#ee4266] text-xs font-bold cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> New Game
                    </button>
                  )}
                </div>
              </div>

              {!momodleWon && !momodleLost && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitMomodle();
                  }}
                  className="flex gap-2"
                >
                  <MediaAutocomplete
                    value={momodleGuessText}
                    onChange={setMomodleGuessText}
                    onSelect={(v) => setMomodleGuessText(v)}
                    placeholder="Guess one of your 10 anime..."
                    items={MEDIA_DB.filter((m) => !currentGuesses.includes(m.id)).map((m) => m.title)}
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#ee4266] hover:bg-[#d93659] text-white font-bold text-xs cursor-pointer"
                  >
                    GUESS
                  </button>
                </form>
              )}

              {(momodleWon || momodleLost) && (
                <div className={`p-4 rounded-xl border ${momodleWon ? 'bg-[#4ca16c]/15 border-[#4ca16c]' : 'bg-[#e62e2e]/15 border-[#e62e2e]'} flex items-center gap-4`}>
                  <img
                    src={targetEntry.coverImage}
                    referrerPolicy="no-referrer"
                    alt={targetEntry.title}
                    className="w-14 h-20 rounded-lg object-cover shrink-0 border border-white/10"
                  />
                  <div>
                    <div className="font-bold text-white flex items-center gap-2">
                      {momodleWon && <Trophy className="w-4 h-4 text-amber-400" />}
                      {momodleWon ? `Solved in ${currentGuesses.length}!` : 'Out of guesses!'} — {targetEntry.title}
                    </div>
                    <div className="text-xs text-zinc-300 mt-0.5">{targetEntry.synopsis}</div>
                  </div>
                </div>
              )}

              {showSummary && currentGuesses.length > 0 && (
                <div className="p-3 rounded-xl bg-[#212126] border border-white/10 text-xs flex flex-wrap gap-3">
                  <span>
                    <strong className="text-zinc-400">Year:</strong>{' '}
                    <span className="font-mono text-white">
                      {exactYear ?? `${isFinite(minYear) ? `> ${minYear}` : ''} ${isFinite(maxYear) ? `< ${maxYear}` : ''}`}
                    </span>
                  </span>
                  {matchedTags.length > 0 && (
                    <span>
                      <strong className="text-zinc-400">Confirmed tags:</strong>{' '}
                      <span className="text-[#4ca16c] font-semibold">{matchedTags.join(', ')}</span>
                    </span>
                  )}
                  {currentGuesses.length >= 4 && (
                    <span className="text-amber-300">Hint: {targetEntry.characters[0].name}</span>
                  )}
                </div>
              )}

              <div className="overflow-x-auto rounded-xl border border-white/10">
                <table className="w-full min-w-[680px] text-xs text-center border-collapse">
                  <thead className="bg-[#1a1a1d] text-zinc-400 uppercase font-mono text-[10px]">
                    <tr>
                      <th className="p-2.5 text-left">Title</th>
                      <th className="p-2.5">Year</th>
                      <th className="p-2.5">Studio</th>
                      <th className="p-2.5">Source</th>
                      <th className="p-2.5">Score</th>
                      <th className="p-2.5">Genres</th>
                      <th className="p-2.5">Tags</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {guessedEntries.map((g) => {
                      const yearOk = g.year === targetEntry.year;
                      const studioOk = g.studio === targetEntry.studio;
                      const sourceOk = g.source === targetEntry.source;
                      const scoreOk = Math.abs(g.score - targetEntry.score) < 0.05;
                      const sharedGenres = g.genres.filter((x) => targetEntry.genres.includes(x));
                      const sharedTags = g.tags.filter((x) => targetEntry.tags.includes(x));
                      const cellColor = (exact: boolean, partial = false) =>
                        exact ? '#2f7a4d' : partial ? '#b58428' : '#7f1d1d';

                      return (
                        <tr key={g.id} className="font-medium text-white">
                          <td className="p-2.5 text-left bg-[#212126] font-bold flex items-center gap-2">
                            <img
                              src={g.coverImage}
                              referrerPolicy="no-referrer"
                              alt=""
                              className="w-6 h-8 rounded object-cover shrink-0"
                            />
                            <span>{g.title}</span>
                          </td>
                          <td className="p-2.5 font-mono" style={{ background: cellColor(yearOk) }}>
                            {g.year} {!yearOk && (g.year < targetEntry.year ? '↑' : '↓')}
                          </td>
                          <td className="p-2.5" style={{ background: cellColor(studioOk) }}>{g.studio}</td>
                          <td className="p-2.5" style={{ background: cellColor(sourceOk) }}>{g.source}</td>
                          <td className="p-2.5 font-mono" style={{ background: cellColor(scoreOk) }}>
                            {g.score.toFixed(1)} {!scoreOk && (g.score < targetEntry.score ? '↑' : '↓')}
                          </td>
                          <td
                            className="p-2.5"
                            style={{ background: cellColor(sharedGenres.length === targetEntry.genres.length && g.genres.length === targetEntry.genres.length, sharedGenres.length > 0) }}
                          >
                            {g.genres.join(', ')}
                          </td>
                          <td
                            className="p-2.5 text-[11px]"
                            style={{ background: cellColor(sharedTags.length === targetEntry.tags.length, sharedTags.length > 0) }}
                          >
                            {g.tags.slice(0, 3).join(', ')}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
