import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Heart,
  Music,
  Sparkles,
  Tv,
  Upload,
  Waves,
  X,
  ArrowRight,
  CircleDot,
} from 'lucide-react';
import { COUPLE_PROFILE, getCountdownToMidnight, getDayIndex, getTodayLabel } from '../data/profile';
import { MOMORBS_PACKS } from '../data/momorbsData';
import { MUZZTUNE_BOARDS } from '../data/muzztuneData';
import { MAKAYLLION_DIVES } from '../data/makayllionData';
import { MOMOGUESSR_PACKS } from '../data/momoguessrData';
import { navigate, type Route } from '../utils/router';
import {
  copyText,
  exportProgress,
  formatTimeMMSS,
  importProgress,
  type SaveState,
} from '../utils/storage';

interface HubPageProps {
  save: SaveState;
  updateSave: (updater: (prev: SaveState) => SaveState) => void;
  setSave: (next: SaveState) => void;
}

export function HubPage({ save, updateSave, setSave }: HubPageProps) {
  const [countdown, setCountdown] = useState(getCountdownToMidnight());
  const [copied, setCopied] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');

  useEffect(() => {
    const t = window.setInterval(() => setCountdown(getCountdownToMidnight()), 1000);
    return () => window.clearInterval(t);
  }, []);

  // Compute today's pack status for each game
  const momorbsPack = MOMORBS_PACKS[getDayIndex(MOMORBS_PACKS.length)];
  const momorbsData = save.momorbs[momorbsPack.id] || {};
  const momorbsTotalOrbs = momorbsPack.puzzles.reduce((sum, p) => sum + (momorbsData[p.id]?.orbs || 0), 0);
  const momorbsDone = momorbsTotalOrbs >= 6;

  const muzztuneBoard = MUZZTUNE_BOARDS[getDayIndex(MUZZTUNE_BOARDS.length)];
  const muzztuneData = save.muzztune[muzztuneBoard.id];
  const muzztuneDone = Boolean(muzztuneData?.completed);

  const makayllionHistory = (() => {
    try {
      const raw = localStorage.getItem('ok:history');
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Record<string, { date: string; mode: string; score: number }>;
      const dailyEntries = Object.values(parsed)
        .filter((r) => r && r.mode === 'daily')
        .sort((a, b) => b.date.localeCompare(a.date));
      const todayKey = new Date().toISOString().slice(0, 10);
      return dailyEntries.find((e) => e.date === todayKey) || dailyEntries[0] || null;
    } catch {
      return null;
    }
  })();
  const makayllionDone = Boolean(makayllionHistory && makayllionHistory.score >= 0);
  const makayllionDepth = (makayllionHistory?.score || 0) * 10;

  const momoguessrPack = MOMOGUESSR_PACKS[getDayIndex(MOMOGUESSR_PACKS.length)];
  const mgData = save.momoguessr[momoguessrPack.id];
  const mgTotalScore =
    (mgData?.visualScore || 0) +
    (mgData?.charactersScore || 0) +
    (mgData?.openingScore || 0) +
    (mgData?.momodleScore || 0);
  const mgDone = Boolean(mgData && (mgData.visualScore !== null || mgData.momodleDone));

  const completedCount = [momorbsDone, muzztuneDone, makayllionDone, mgDone].filter(Boolean).length;

  const games: {
    id: string;
    route: Route;
    name: string;
    inspiredBy: string;
    desc: string;
    statusText: string;
    done: boolean;
    accent: string;
    bgStyle: string;
    icon: React.ReactNode;
    tag: string;
  }[] = [
    {
      id: 'momorbs',
      route: '/momorbs',
      name: 'Daily Momorbs',
      inspiredBy: 'Daily Orbs',
      desc: '4 daily mini-puzzles in orange, green, blue & purple. Collect 6 orbs with 3 hearts each to win the day.',
      statusText: `${momorbsTotalOrbs.toFixed(momorbsTotalOrbs % 1 === 0 ? 0 : 1)} / 6 orbs today`,
      done: momorbsDone,
      accent: '#f97316',
      bgStyle: 'linear-gradient(135deg, #fff7ed 0%, #ffffff 55%, #f5f3ff 100%)',
      icon: <CircleDot className="w-6 h-6" style={{ color: '#f97316' }} />,
      tag: 'LIGHT · TRIVIA',
    },
    {
      id: 'muzztune',
      route: '/muzztune',
      name: 'Muzztune',
      inspiredBy: 'Crosstune',
      desc: 'Intersecting music crosswords with live 30-second song previews and a spinning vinyl record.',
      statusText: muzztuneDone
        ? `Solved in ${formatTimeMMSS(muzztuneData?.elapsedSeconds || 0)}`
        : `${muzztuneBoard.clues.length} audio clues`,
      done: muzztuneDone,
      accent: '#38bdf8',
      bgStyle: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
      icon: <Music className="w-6 h-6" style={{ color: '#e11d48' }} />,
      tag: 'AUDIO · CROSSWORD',
    },
    {
      id: 'makayllion',
      route: '/makayllion',
      name: 'Makayllion',
      inspiredBy: 'Krillion',
      desc: '7 prompts. Obvious picks stay shallow — deep cuts plunge down to -7,000m. One in a Makayllion!',
      statusText: makayllionDone
        ? `-${makayllionDepth.toLocaleString()}m · ${makayllionHistory?.score || 0} pts`
        : '67 categories · 25s radar',
      done: makayllionDone,
      accent: '#22d3ee',
      bgStyle: 'linear-gradient(180deg, #0b192c 0%, #06101f 100%)',
      icon: <Waves className="w-6 h-6" style={{ color: '#22d3ee' }} />,
      tag: 'OPENKRILLION · DEEP CUTS',
    },
    {
      id: 'momoguessr',
      route: '/momoguessr',
      name: 'MomoGuessr',
      inspiredBy: 'AniGuessr',
      desc: 'Dark arcade guessing hub with real screenshots: Visual Clues, Characters, Opening Clips & Momodle.',
      statusText: mgTotalScore > 0 ? `${mgTotalScore.toLocaleString()} pts today` : '10 anime · 4 sub-modes',
      done: mgDone,
      accent: '#ee4266',
      bgStyle: 'linear-gradient(135deg, #1f1419 0%, #16161a 60%, #24131c 100%)',
      icon: <Tv className="w-6 h-6" style={{ color: '#ee4266' }} />,
      tag: 'ARCADE · ANIME',
    },
  ];

  const handleCopySummary = async () => {
    const lines = [
      `💜 ${COUPLE_PROFILE.hubTitle} (${getTodayLabel()})`,
      `${momorbsDone ? '✅' : '⬜'} Daily Momorbs: ${momorbsTotalOrbs.toFixed(1)}/6 orbs`,
      `${muzztuneDone ? '✅' : '⬜'} Muzztune: ${muzztuneDone ? formatTimeMMSS(muzztuneData?.elapsedSeconds || 0) : 'not played'}`,
      `${makayllionDone ? '✅' : '⬜'} Makayllion: ${makayllionDone ? `-${makayllionDepth}m (${makayllionHistory?.score} pts)` : 'not played'}`,
      `${mgDone ? '✅' : '⬜'} MomoGuessr: ${mgTotalScore.toLocaleString()} pts`,
      '',
      window.location.href.split('#')[0],
    ].join('\n');
    const ok = await copyText(lines);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const toggleFav = (id: string) => {
    updateSave((prev) => ({
      ...prev,
      favorites: { ...prev.favorites, [id]: !prev.favorites[id] },
    }));
  };

  const handleImport = () => {
    const parsed = importProgress(importText);
    if (!parsed) {
      setImportError('Invalid JSON — paste a valid exported save file.');
      return;
    }
    setSave(parsed);
    setImportText('');
    setImportError('');
    setShowImportModal(false);
  };

  const handleExportDownload = async () => {
    const json = exportProgress(save);
    await copyText(json);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `momo-dailies-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#141318] text-zinc-100">
      {/* Plum header strip echoing the user's Favorites screenshot */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#831843] via-[#ee4266] to-[#f97316]" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Top bar */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#831843]/40 border border-[#ee4266]/30 text-xs font-medium text-pink-200 mb-3">
              <Heart className="w-3.5 h-3.5 fill-pink-400 text-pink-400" />
              <span>Made for {COUPLE_PROFILE.nicknames.join(' · ')}</span>
            </div>
            <h1 className="font-[var(--font-outfit)] text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              {COUPLE_PROFILE.hubTitle}
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              {getTodayLabel()} · Next daily rotation in{' '}
              <span className="font-mono text-zinc-200">{countdown}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="px-3.5 py-2 rounded-xl bg-zinc-900/90 border border-white/10 text-xs font-mono">
              <span className="text-zinc-400">Today: </span>
              <span className="text-emerald-400 font-semibold">{completedCount} / 4</span>
              <span className="text-zinc-400"> done</span>
            </div>
            <button
              onClick={handleCopySummary}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#ee4266] hover:bg-[#d93659] text-white text-xs font-semibold transition cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied Summary!' : 'Copy Daily Summary'}
            </button>
          </div>
        </header>

        {/* Couple Hero Banner */}
        <section className="mt-6 relative rounded-2xl overflow-hidden border border-white/15 shadow-2xl aspect-[21/9] sm:aspect-[24/8] bg-[#1e1d23]">
          <img
            src="./images/couple/hub-banner.webp"
            alt="Momo and you enjoying ramen together"
            className="w-full h-full object-cover object-[center_38%] block"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141318]/90 via-[#141318]/25 to-transparent" />
          <div className="absolute bottom-3.5 left-4 right-4 sm:bottom-5 sm:left-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-widest text-pink-300">
                Ramen · Anime · Music · Deep Cuts
              </div>
              <div className="font-[var(--font-outfit)] text-lg sm:text-2xl font-extrabold text-white drop-shadow">
                Momo &amp; You · Daily Arcade
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-black/50 backdrop-blur-sm border border-white/15 text-[11px] font-mono text-pink-100">
              {completedCount === 4 ? 'All 4 cleared!' : `${4 - completedCount} left today`}
            </span>
          </div>
        </section>

        {/* Main grid: 2x2 showcase cards + Favorites sidebar panel */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* 2x2 Game Showcase Cards */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {games.map((g) => {
              const isLightCard = g.id === 'momorbs' || g.id === 'muzztune';
              const thumbSrc =
                g.id === 'momorbs'
                  ? './images/couple/momorbs-chibi.webp'
                  : g.id === 'muzztune'
                    ? './images/couple/vinyl-art.webp'
                    : g.id === 'makayllion'
                      ? './images/couple/pixel-diver.webp'
                      : './images/couple/arcade-avatar.webp';
              return (
                <button
                  key={g.id}
                  onClick={() => navigate(g.route)}
                  className="group text-left rounded-2xl overflow-hidden border border-white/12 hover:border-white/30 transition-all duration-200 hover:-translate-y-0.5 shadow-xl cursor-pointer flex flex-col"
                  style={{ background: g.bgStyle }}
                >
                  {/* Card top bar */}
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <img
                        src={thumbSrc}
                        alt={`${g.name} couple emblem`}
                        className={`w-14 h-14 rounded-2xl object-cover shadow-md transition-transform group-hover:scale-105 ${
                          isLightCard
                            ? 'bg-white border border-black/10'
                            : 'bg-zinc-900 border border-white/15'
                        }`}
                      />
                      <div className="flex items-center gap-1.5">
                        {g.done && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-500 text-[11px] font-bold">
                            <Check className="w-3 h-3" /> Done
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full tracking-wider ${
                            isLightCard
                              ? 'bg-black/5 text-zinc-700'
                              : 'bg-white/10 text-zinc-200'
                          }`}
                        >
                          {g.tag}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4">
                      <div
                        className={`text-[11px] font-medium ${
                          isLightCard ? 'text-zinc-500' : 'text-zinc-400'
                        }`}
                      >
                        inspired by {g.inspiredBy}
                      </div>
                      <h2
                        className={`text-xl font-extrabold mt-0.5 tracking-tight ${
                          g.id === 'makayllion' || g.id === 'momoguessr'
                            ? 'font-[var(--font-pixel)] text-lg'
                            : 'font-[var(--font-outfit)]'
                        } ${isLightCard ? 'text-zinc-900' : 'text-white'}`}
                      >
                        {g.name}
                      </h2>
                      <p
                        className={`text-xs leading-relaxed mt-2 ${
                          isLightCard ? 'text-zinc-600' : 'text-zinc-300'
                        }`}
                      >
                        {g.desc}
                      </p>
                    </div>

                    <div
                      className={`mt-5 pt-3 border-t flex items-center justify-between text-xs ${
                        isLightCard
                          ? 'border-black/10 text-zinc-700'
                          : 'border-white/10 text-zinc-300'
                      }`}
                    >
                      <span className="font-mono font-medium">{g.statusText}</span>
                      <span
                        className="inline-flex items-center gap-1 font-semibold group-hover:translate-x-0.5 transition-transform"
                        style={{ color: isLightCard ? '#111827' : g.accent }}
                      >
                        Play <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right sidebar: Favorites quick-tracker modeled after screenshot */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="rounded-xl overflow-hidden border border-white/15 bg-[#1e1d23] shadow-2xl">
              <div className="px-4 py-3 bg-[#7c1d52] flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-sm text-white">
                  <img
                    src="./images/couple/arcade-avatar.webp"
                    alt=""
                    className="w-5 h-5 rounded-full object-cover border border-white/50"
                  />
                  <span>Favorites</span>
                </div>
                <span className="text-xs text-pink-100/90 font-mono">
                  {Object.values(save.favorites).filter(Boolean).length} pinned
                </span>
              </div>

              <div className="divide-y divide-white/8">
                {games.map((g) => (
                  <div
                    key={g.id}
                    className="px-4 py-3 flex items-center justify-between hover:bg-white/5 transition"
                  >
                    <button
                      onClick={() => navigate(g.route)}
                      className="flex items-center gap-2 text-left text-sm font-medium text-zinc-100 underline decoration-white/30 underline-offset-4 hover:decoration-white cursor-pointer"
                    >
                      <span>{g.name}</span>
                      {g.done && <Check className="w-4 h-4 text-emerald-400" />}
                    </button>
                    <button
                      onClick={() => toggleFav(g.id)}
                      aria-label={`Toggle favorite for ${g.name}`}
                      className="cursor-pointer p-1"
                    >
                      <Heart
                        className={`w-4 h-4 transition ${
                          save.favorites[g.id]
                            ? 'fill-pink-400 text-pink-400'
                            : 'text-zinc-500 hover:text-zinc-300'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>

              <div className="p-3 bg-black/25 border-t border-white/10 flex items-center justify-center gap-2">
                <button
                  onClick={handleExportDownload}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/20 hover:bg-white/10 text-xs font-medium text-zinc-200 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Export
                </button>
                <button
                  onClick={() => setShowImportModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/20 hover:bg-white/10 text-xs font-medium text-zinc-200 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" /> Import
                </button>
              </div>
            </div>

            {/* Personalization note card */}
            <div className="rounded-xl border border-pink-500/20 bg-pink-500/5 p-4 text-xs text-zinc-300 leading-relaxed">
              <div className="flex items-center gap-2 text-pink-300 font-semibold mb-1.5">
                <Sparkles className="w-4 h-4" />
                <span>Ready for your custom trivia!</span>
              </div>
              <p>
                Every game runs on clean data packs inside{' '}
                <code className="px-1.5 py-0.5 rounded bg-black/40 text-pink-200 font-mono">
                  src/data/
                </code>
                . Drop in your shared songs, inside jokes, favorite anime, movies & dates anytime
                and we can swap them straight in.
              </p>
            </div>
          </aside>
        </div>

        <footer className="mt-10 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
          <span>{COUPLE_PROFILE.hubTitle} · Hosted free on GitHub Pages</span>
          <span>Progress saves locally in your browser · Export/Import to share</span>
        </footer>
      </div>

      {/* Import modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#1e1d23] border border-white/15 p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-white">Import Save JSON</h3>
              <button
                onClick={() => setShowImportModal(false)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              rows={6}
              placeholder='Paste exported JSON save data here...'
              className="w-full rounded-xl bg-black/40 border border-white/15 p-3 text-xs font-mono text-zinc-200 focus:outline-none focus:border-pink-400"
            />
            {importError && <p className="text-xs text-rose-400 mt-2">{importError}</p>}
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setShowImportModal(false)}
                className="px-3.5 py-2 rounded-lg text-xs text-zinc-300 hover:bg-white/10 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleImport}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#ee4266] hover:bg-[#d93659] text-white cursor-pointer"
              >
                Load Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
