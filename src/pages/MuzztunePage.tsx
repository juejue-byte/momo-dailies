import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Music2,
  Pause,
  Play,
  Settings,
  SkipBack,
  SkipForward,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { MUZZTUNE_BOARDS, type MuzztuneClue } from '../data/muzztuneData';
import { getDayIndex } from '../data/profile';
import { navigate } from '../utils/router';
import {
  copyText,
  formatTimeMMSS,
  type MuzztuneBoardSave,
  type SaveState,
} from '../utils/storage';
import {
  fetchItunesPreview,
  playSfx,
  playSynthPreview,
  type ItunesPreview,
} from '../utils/itunes';

function emptyBoardSave(): MuzztuneBoardSave {
  return { cells: {}, revealedCells: [], elapsedSeconds: 0, completed: false, usedReveal: false };
}

function keyRC(r: number, c: number) {
  return `${r},${c}`;
}

function clueCells(clue: MuzztuneClue): { r: number; c: number; letter: string }[] {
  return clue.answer.split('').map((letter, i) => ({
    r: clue.direction === 'across' ? clue.row : clue.row + i,
    c: clue.direction === 'across' ? clue.col + i : clue.col,
    letter,
  }));
}

export function MuzztunePage({
  save,
  updateSave,
}: {
  save: SaveState;
  updateSave: (updater: (prev: SaveState) => SaveState) => void;
}) {
  const [boardIdx, setBoardIdx] = useState(() => getDayIndex(MUZZTUNE_BOARDS.length));
  const [started, setStarted] = useState(false);
  const [activeClueId, setActiveClueId] = useState<string>('');
  const [activeCell, setActiveCell] = useState<string>('');
  const [wrongCells, setWrongCells] = useState<Set<string>>(new Set());
  const [checkMenu, setCheckMenu] = useState(false);
  const [revealMenu, setRevealMenu] = useState(false);
  const [settingsMenu, setSettingsMenu] = useState(false);
  const [showWinModal, setShowWinModal] = useState(false);
  const [copied, setCopied] = useState(false);

  // Audio player state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [volume, setVolume] = useState(0.75);
  const [muted, setMuted] = useState(false);
  const [previewInfo, setPreviewInfo] = useState<Record<string, ItunesPreview>>({});
  const [showHintText, setShowHintText] = useState(false);

  const board = MUZZTUNE_BOARDS[boardIdx];
  const boardSave = save.muzztune[board.id] || emptyBoardSave();
  const dark = save.settings.darkMode;
  const skipFilled = save.settings.skipFilled;
  const showTimer = save.settings.showTimer;

  // Build cell map
  const { cellMap, answerMap } = useMemo(() => {
    const cMap = new Map<string, { r: number; c: number; number?: number; clueIds: string[] }>();
    const aMap = new Map<string, string>();
    for (const clue of board.clues) {
      clueCells(clue).forEach(({ r, c, letter }, idx) => {
        const k = keyRC(r, c);
        aMap.set(k, letter);
        const existing = cMap.get(k) || { r, c, clueIds: [] };
        if (idx === 0) existing.number = clue.number;
        existing.clueIds.push(clue.id);
        cMap.set(k, existing);
      });
    }
    return { cellMap: cMap, answerMap: aMap };
  }, [board]);

  const activeClue = board.clues.find((c) => c.id === activeClueId) || board.clues[0];

  // Reset active clue when board changes
  useEffect(() => {
    const first = board.clues[0];
    setActiveClueId(first.id);
    setActiveCell(keyRC(first.row, first.col));
    setWrongCells(new Set());
    setShowHintText(false);
    stopAudio();
  }, [board.id]);

  // Timer tick
  useEffect(() => {
    if (!started || boardSave.completed) return;
    const t = window.setInterval(() => {
      updateSave((prev) => {
        const cur = prev.muzztune[board.id] || emptyBoardSave();
        return {
          ...prev,
          muzztune: {
            ...prev.muzztune,
            [board.id]: { ...cur, elapsedSeconds: cur.elapsedSeconds + 1 },
          },
        };
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [started, boardSave.completed, board.id]);

  // Keep audio element volume synced
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume;
    }
  }, [volume, muted]);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
  };

  useEffect(() => () => stopAudio(), []);

  const togglePlayClue = async (clue: MuzztuneClue) => {
    if (isPlaying) {
      stopAudio();
      return;
    }
    setIsLoadingAudio(true);
    let info = previewInfo[clue.id];
    if (!info) {
      info = await fetchItunesPreview(clue.itunesQuery);
      setPreviewInfo((prev) => ({ ...prev, [clue.id]: info }));
    }
    setIsLoadingAudio(false);

    if (info.previewUrl) {
      try {
        if (!audioRef.current) {
          audioRef.current = new Audio();
          audioRef.current.onended = () => setIsPlaying(false);
        }
        audioRef.current.src = info.previewUrl;
        audioRef.current.volume = muted ? 0 : volume;
        await audioRef.current.play();
        setIsPlaying(true);
        return;
      } catch {
        // fallback below
      }
    }
    // Graceful fallback synth motif + hint reveal
    playSynthPreview(clue.songTitle, muted ? 0 : volume);
    setShowHintText(true);
    setIsPlaying(true);
    window.setTimeout(() => setIsPlaying(false), 1800);
  };

  const mutateBoard = (fn: (cur: MuzztuneBoardSave) => MuzztuneBoardSave) => {
    updateSave((prev) => {
      const cur = prev.muzztune[board.id] || emptyBoardSave();
      const next = fn({ ...cur, cells: { ...cur.cells }, revealedCells: [...cur.revealedCells] });
      // Auto-check win
      let allMatch = true;
      answerMap.forEach((letter, k) => {
        if ((next.cells[k] || '').toUpperCase() !== letter) allMatch = false;
      });
      if (allMatch && !cur.completed) {
        next.completed = true;
        playSfx('correct', prev.settings.soundEnabled);
        setShowWinModal(true);
      }
      return { ...prev, muzztune: { ...prev.muzztune, [board.id]: next } };
    });
  };

  const selectClue = (clue: MuzztuneClue) => {
    stopAudio();
    setShowHintText(false);
    setActiveClueId(clue.id);
    setActiveCell(keyRC(clue.row, clue.col));
  };

  const stepClue = (delta: number) => {
    const idx = board.clues.findIndex((c) => c.id === activeClue.id);
    const next = board.clues[(idx + delta + board.clues.length) % board.clues.length];
    selectClue(next);
  };

  const handleCellClick = (k: string) => {
    const info = cellMap.get(k);
    if (!info) return;
    if (k === activeCell && info.clueIds.length > 1) {
      const other = info.clueIds.find((id) => id !== activeClue.id) || info.clueIds[0];
      setActiveClueId(other);
    } else if (!info.clueIds.includes(activeClue.id)) {
      setActiveClueId(info.clueIds[0]);
    }
    setActiveCell(k);
  };

  const handleKeyDown = (e: React.KeyboardEvent, k: string) => {
    const info = cellMap.get(k);
    if (!info) return;
    const cells = clueCells(activeClue);
    const curIdx = cells.findIndex((c) => keyRC(c.r, c.c) === k);

    if (e.key === 'Tab') {
      e.preventDefault();
      stepClue(e.shiftKey ? -1 : 1);
      return;
    }
    if (e.key === 'Backspace') {
      e.preventDefault();
      mutateBoard((cur) => {
        const nextCells = { ...cur.cells };
        if (nextCells[k]) {
          delete nextCells[k];
        } else if (curIdx > 0) {
          const prevKey = keyRC(cells[curIdx - 1].r, cells[curIdx - 1].c);
          delete nextCells[prevKey];
          setActiveCell(prevKey);
        }
        return { ...cur, cells: nextCells };
      });
      setWrongCells((w) => {
        const copy = new Set(w);
        copy.delete(k);
        return copy;
      });
      return;
    }
    if (['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault();
      const dr = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
      const dc = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      const nk = keyRC(info.r + dr, info.c + dc);
      if (cellMap.has(nk)) setActiveCell(nk);
      return;
    }
    if (/^[a-zA-Z]$/.test(e.key)) {
      e.preventDefault();
      const letter = e.key.toUpperCase();
      mutateBoard((cur) => ({ ...cur, cells: { ...cur.cells, [k]: letter } }));
      setWrongCells((w) => {
        const copy = new Set(w);
        copy.delete(k);
        return copy;
      });
      // Advance
      for (let i = curIdx + 1; i < cells.length; i++) {
        const nk = keyRC(cells[i].r, cells[i].c);
        if (!skipFilled || !boardSave.cells[nk] || i === cells.length - 1) {
          setActiveCell(nk);
          break;
        }
      }
    }
  };

  // Focus active cell input
  useEffect(() => {
    if (!started || !activeCell) return;
    const el = document.getElementById(`mt-cell-${activeCell}`);
    el?.focus();
  }, [activeCell, started]);

  const checkScope = (scope: 'square' | 'word' | 'puzzle') => {
    const keys =
      scope === 'square'
        ? [activeCell]
        : scope === 'word'
          ? clueCells(activeClue).map((c) => keyRC(c.r, c.c))
          : Array.from(answerMap.keys());
    const nextWrong = new Set(wrongCells);
    keys.forEach((k) => {
      const val = (boardSave.cells[k] || '').toUpperCase();
      if (val && val !== answerMap.get(k)) nextWrong.add(k);
      else nextWrong.delete(k);
    });
    setWrongCells(nextWrong);
    setCheckMenu(false);
  };

  const revealScope = (scope: 'square' | 'word' | 'puzzle') => {
    const keys =
      scope === 'square'
        ? [activeCell]
        : scope === 'word'
          ? clueCells(activeClue).map((c) => keyRC(c.r, c.c))
          : Array.from(answerMap.keys());
    mutateBoard((cur) => {
      const cells = { ...cur.cells };
      const rev = new Set(cur.revealedCells);
      keys.forEach((k) => {
        const ans = answerMap.get(k);
        if (ans) {
          cells[k] = ans;
          rev.add(k);
        }
      });
      return { ...cur, cells, revealedCells: Array.from(rev), usedReveal: true };
    });
    setRevealMenu(false);
  };

  const activeClueCellSet = useMemo(
    () => new Set(clueCells(activeClue).map((c) => keyRC(c.r, c.c))),
    [activeClue]
  );

  const handleCopyWin = async () => {
    const txt = `🎵 Muzztune — ${board.title}\nSolved in ${formatTimeMMSS(boardSave.elapsedSeconds)}${
      boardSave.usedReveal ? ' (with reveal)' : ' ✨'
    }`;
    if (await copyText(txt)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const acrossClues = board.clues.filter((c) => c.direction === 'across');
  const downClues = board.clues.filter((c) => c.direction === 'down');

  // Splash Screen
  if (!started) {
    const letters = 'MUZZTUNE'.split('');
    return (
      <div className="min-h-screen bg-[#e3e5e7] text-zinc-900 flex flex-col items-center justify-center p-4 relative">
        <button
          onClick={() => navigate('/')}
          className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-zinc-300 text-xs font-semibold hover:bg-zinc-50 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Hub
        </button>

        <div className="text-center max-w-md w-full">
          {/* 2x4 alternating black/white tile logo */}
          <div className="grid grid-cols-4 gap-1.5 w-60 mx-auto mb-5 shadow-lg">
            {letters.map((ch, idx) => {
              const isDark = (Math.floor(idx / 4) + (idx % 4)) % 2 === 0;
              return (
                <div
                  key={idx}
                  className={`aspect-square flex items-center justify-center text-2xl font-extrabold font-serif border-2 border-zinc-900 ${
                    isDark ? 'bg-zinc-900 text-white' : 'bg-white text-zinc-900'
                  }`}
                >
                  {idx === 7 ? <Play className="w-5 h-5 fill-current" /> : ch}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-3 mt-1">
            <img
              src="./images/couple/vinyl-art.webp"
              alt="Muzztune city-pop cover art"
              className="w-12 h-12 rounded-xl object-cover shadow-md border border-zinc-300"
            />
            <div className="text-left">
              <h1 className="font-[var(--font-outfit)] text-2xl font-extrabold leading-tight">Muzztune</h1>
              <p className="text-xs text-zinc-600">a music crossword — inspired by Crosstune</p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {MUZZTUNE_BOARDS.map((b, idx) => (
              <button
                key={b.id}
                onClick={() => setBoardIdx(idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition ${
                  idx === boardIdx
                    ? 'bg-zinc-900 text-white border-zinc-900'
                    : 'bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-50'
                }`}
              >
                Board {idx + 1}
              </button>
            ))}
          </div>

          <p className="text-sm font-medium mt-4 text-zinc-700">{board.title}</p>
          <p className="text-xs text-zinc-500 mt-1">{board.subtitle}</p>

          <button
            onClick={() => setStarted(true)}
            className="mt-6 px-10 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-sm shadow-lg cursor-pointer transition"
          >
            {boardSave.completed ? 'Review Board' : 'Start'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col ${dark ? 'bg-[#121215] text-zinc-100' : 'bg-[#e3e5e7] text-zinc-900'}`}>
      {/* Top Navbar */}
      <header className={`h-14 px-4 flex items-center justify-between border-b shrink-0 ${dark ? 'bg-[#09090b] border-zinc-800' : 'bg-white border-zinc-200'}`}>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              stopAudio();
              navigate('/');
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold hover:opacity-75 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Hub
          </button>
          <span className="h-4 w-px bg-zinc-300 dark:bg-zinc-700" />
          {showTimer && (
            <span className="font-mono text-sm font-semibold tabular-nums">
              {formatTimeMMSS(boardSave.elapsedSeconds)}
            </span>
          )}
          <select
            value={boardIdx}
            onChange={(e) => setBoardIdx(Number(e.target.value))}
            className={`text-xs font-semibold rounded-md px-2 py-1 border cursor-pointer ${
              dark ? 'bg-zinc-900 border-zinc-700 text-zinc-100' : 'bg-zinc-100 border-zinc-300 text-zinc-900'
            }`}
          >
            {MUZZTUNE_BOARDS.map((b, i) => (
              <option key={b.id} value={i}>{b.title}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 relative">
          {/* Check dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setCheckMenu((v) => !v);
                setRevealMenu(false);
                setSettingsMenu(false);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              Check <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {checkMenu && (
              <div className={`absolute right-0 mt-1 w-32 rounded-xl border shadow-xl z-40 overflow-hidden ${dark ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-zinc-200'}`}>
                {(['square', 'word', 'puzzle'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => checkScope(s)}
                    className="w-full text-left px-3 py-2 text-xs font-medium capitalize hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Reveal dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setRevealMenu((v) => !v);
                setCheckMenu(false);
                setSettingsMenu(false);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              Reveal <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {revealMenu && (
              <div className={`absolute right-0 mt-1 w-32 rounded-xl border shadow-xl z-40 overflow-hidden ${dark ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-zinc-200'}`}>
                {(['square', 'word', 'puzzle'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => revealScope(s)}
                    className="w-full text-left px-3 py-2 text-xs font-medium capitalize hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Settings */}
          <div className="relative">
            <button
              onClick={() => {
                setSettingsMenu((v) => !v);
                setCheckMenu(false);
                setRevealMenu(false);
              }}
              className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              aria-label="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
            {settingsMenu && (
              <div className={`absolute right-0 mt-1 w-56 rounded-xl border shadow-xl z-40 p-3 space-y-2.5 text-xs ${dark ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-zinc-200'}`}>
                <div className="font-bold opacity-70 uppercase text-[10px]">Appearance</div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => updateSave((p) => ({ ...p, settings: { ...p.settings, darkMode: false } }))}
                    className={`py-1.5 rounded-lg border font-semibold cursor-pointer ${!dark ? 'bg-zinc-900 text-white border-zinc-900' : 'border-zinc-700'}`}
                  >
                    Light
                  </button>
                  <button
                    onClick={() => updateSave((p) => ({ ...p, settings: { ...p.settings, darkMode: true } }))}
                    className={`py-1.5 rounded-lg border font-semibold cursor-pointer ${dark ? 'bg-white text-zinc-900 border-white' : 'border-zinc-300'}`}
                  >
                    Dark
                  </button>
                </div>
                <label className="flex items-center justify-between pt-1 cursor-pointer">
                  <span>Show timer</span>
                  <input
                    type="checkbox"
                    checked={showTimer}
                    onChange={() => updateSave((p) => ({ ...p, settings: { ...p.settings, showTimer: !p.settings.showTimer } }))}
                  />
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <span>Skip filled squares</span>
                  <input
                    type="checkbox"
                    checked={skipFilled}
                    onChange={() => updateSave((p) => ({ ...p, settings: { ...p.settings, skipFilled: !p.settings.skipFilled } }))}
                  />
                </label>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Board Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 pb-28 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Grid + Spinning Vinyl behind */}
        <div className="lg:col-span-7 flex items-center justify-center relative py-6">
          {/* Spinning Vinyl Record SVG with couple city-pop center art */}
          <div
            className={`pointer-events-none absolute w-[260px] h-[260px] sm:w-[340px] sm:h-[340px] rounded-full vinyl-spin ${
              isPlaying ? '' : 'vinyl-paused'
            }`}
            style={{ opacity: 0.94 }}
          >
            <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-2xl">
              <defs>
                <clipPath id="vinyl-center-clip">
                  <circle cx="100" cy="100" r="39" />
                </clipPath>
              </defs>
              <circle cx="100" cy="100" r="98" fill={board.vinylColor} />
              <circle cx="100" cy="100" r="94" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
              <circle cx="100" cy="100" r="82" fill="none" stroke="rgba(0,0,0,0.22)" strokeWidth="1.5" />
              <circle cx="100" cy="100" r="68" fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth="1.5" />
              <circle cx="100" cy="100" r="54" fill="none" stroke="rgba(0,0,0,0.16)" strokeWidth="1" />
              <circle cx="100" cy="100" r="41" fill="#18181b" stroke="#fff" strokeWidth="2" />
              <image
                href="./images/couple/vinyl-art.webp"
                x="61"
                y="61"
                width="78"
                height="78"
                preserveAspectRatio="xMidYMid slice"
                clipPath="url(#vinyl-center-clip)"
              />
              <circle cx="100" cy="100" r="6" fill="#e4e4e7" stroke="#18181b" strokeWidth="1.5" />
            </svg>
          </div>

          {/* Sparse Crossword Grid */}
          <div
            className="relative z-10 grid gap-0"
            style={{
              gridTemplateColumns: `repeat(${board.cols}, minmax(26px, 38px))`,
              gridTemplateRows: `repeat(${board.rows}, minmax(26px, 38px))`,
            }}
          >
            {Array.from({ length: board.rows }).map((_, r) =>
              Array.from({ length: board.cols }).map((__, c) => {
                const k = keyRC(r, c);
                const info = cellMap.get(k);
                if (!info) return <div key={k} />;
                const isSelected = activeCell === k;
                const isInWord = activeClueCellSet.has(k);
                const isWrong = wrongCells.has(k);
                const isRevealed = boardSave.revealedCells.includes(k);
                const val = boardSave.cells[k] || '';

                return (
                  <div
                    key={k}
                    onClick={() => handleCellClick(k)}
                    className="relative border border-zinc-900 select-none cursor-pointer flex items-center justify-center"
                    style={{
                      background: isSelected ? '#fef08a' : isInWord ? activeClue.color : '#ffffff',
                    }}
                  >
                    {info.number !== undefined && (
                      <span className="absolute top-0.5 left-0.5 text-[9px] font-bold leading-none text-zinc-900">
                        {info.number}
                      </span>
                    )}
                    {isRevealed && (
                      <span
                        className="absolute top-0 right-0 w-0 h-0"
                        style={{
                          borderTop: '7px solid #ef4444',
                          borderLeft: '7px solid transparent',
                        }}
                      />
                    )}
                    {isWrong && (
                      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 36 36">
                        <line x1="4" y1="32" x2="32" y2="4" stroke="#ef4444" strokeWidth="2.5" />
                      </svg>
                    )}
                    <input
                      id={`mt-cell-${k}`}
                      type="text"
                      maxLength={1}
                      value={val}
                      onChange={() => {}}
                      onKeyDown={(e) => handleKeyDown(e, k)}
                      className="w-full h-full text-center font-bold text-sm sm:text-base uppercase bg-transparent text-zinc-950 focus:outline-none caret-transparent cursor-pointer"
                    />
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Clue Lists */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
          {[
            { label: 'Across', suffix: 'A', list: acrossClues },
            { label: 'Down', suffix: 'D', list: downClues },
          ].map((sec) => (
            <div key={sec.label}>
              <h3 className="text-sm font-extrabold uppercase tracking-wider mb-2 opacity-80">
                {sec.label}
              </h3>
              <div className="space-y-1.5">
                {sec.list.map((cl) => {
                  const isActive = cl.id === activeClue.id;
                  return (
                    <button
                      key={cl.id}
                      onClick={() => selectClue(cl)}
                      className={`w-full text-left flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs transition cursor-pointer ${
                        isActive
                          ? dark
                            ? 'bg-zinc-800 ring-1 ring-white/25'
                            : 'bg-white shadow-sm ring-1 ring-black/10'
                          : 'hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      <span
                        className="px-1.5 py-0.5 rounded font-bold text-[11px] text-zinc-950 shrink-0 min-w-[28px] text-center"
                        style={{ background: cl.color }}
                      >
                        {cl.number}{sec.suffix}
                      </span>
                      <span className="leading-snug">{cl.prompt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Bottom Floating Audio Player Bar */}
      <div className="fixed bottom-3 left-3 right-3 z-30 flex justify-center pointer-events-none">
        <div className="pointer-events-auto max-w-4xl w-full bg-white text-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0 w-full sm:w-auto">
            <span
              className="px-2 py-1 rounded-md font-extrabold text-xs text-zinc-950 shrink-0"
              style={{ background: activeClue.color }}
            >
              {activeClue.number}{activeClue.direction === 'across' ? 'A' : 'D'}
            </span>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-semibold truncate">{activeClue.prompt}</div>
              <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                {showHintText ? (
                  <span className="text-rose-600 font-medium">{activeClue.fallbackHint}</span>
                ) : (
                  <button
                    onClick={() => setShowHintText(true)}
                    className="hover:underline cursor-pointer"
                  >
                    Need a lyric/era hint?
                  </button>
                )}
                {previewInfo[activeClue.id]?.trackViewUrl && (
                  <a
                    href={previewInfo[activeClue.id].trackViewUrl!}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-0.5 text-rose-500 hover:underline"
                  >
                    Apple Music (spoilers) <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button onClick={() => stepClue(-1)} className="p-1.5 hover:bg-zinc-100 rounded-lg cursor-pointer" aria-label="Previous clue">
              <SkipBack className="w-4 h-4 fill-current" />
            </button>
            <button
              onClick={() => togglePlayClue(activeClue)}
              className="w-10 h-10 rounded-full bg-zinc-900 hover:bg-zinc-800 text-white flex items-center justify-center cursor-pointer transition"
              aria-label={isPlaying ? 'Pause clue' : 'Play clue'}
            >
              {isLoadingAudio ? (
                <Music2 className="w-4 h-4 animate-pulse" />
              ) : isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>
            <button onClick={() => stepClue(1)} className="p-1.5 hover:bg-zinc-100 rounded-lg cursor-pointer" aria-label="Next clue">
              <SkipForward className="w-4 h-4 fill-current" />
            </button>

            <div className="hidden sm:flex items-center gap-1.5 pl-2 border-l border-zinc-200">
              <button onClick={() => setMuted((m) => !m)} className="p-1 hover:bg-zinc-100 rounded cursor-pointer">
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  setVolume(Number(e.target.value));
                  setMuted(false);
                }}
                className="w-20 accent-zinc-900 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Win Modal */}
      {showWinModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-zinc-900 rounded-2xl p-6 max-w-sm w-full text-center shadow-2xl">
            <Trophy className="w-10 h-10 text-amber-500 mx-auto mb-2" />
            <h3 className="text-xl font-extrabold font-[var(--font-outfit)]">Side Complete!</h3>
            <p className="text-sm text-zinc-600 mt-1">
              You solved <strong>{board.title}</strong> in{' '}
              <span className="font-mono font-bold">{formatTimeMMSS(boardSave.elapsedSeconds)}</span>
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <button
                onClick={handleCopyWin}
                className="py-2.5 rounded-xl bg-zinc-900 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy Result'}
              </button>
              <button
                onClick={() => setShowWinModal(false)}
                className="py-2 rounded-xl border border-zinc-200 text-sm font-medium cursor-pointer"
              >
                Admire Board
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
