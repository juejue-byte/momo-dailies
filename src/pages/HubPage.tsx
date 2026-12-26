import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  Copy,
  Dices,
  Download,
  ExternalLink,
  Film,
  Globe,
  Heart,
  HelpCircle,
  Music,
  Play,
  Plus,
  Scale,
  Search,
  Settings,
  Shapes,
  Sparkles,
  Type,
  Upload,
  Utensils,
  X,
  Grid2x2,
} from 'lucide-react';
import {
  ALL_DLES,
  DEFAULT_FAVORITES_ORDER,
  DLE_CATEGORIES,
  getDleById,
  type DleCategoryDef,
  type DleItem,
} from '../data/directoryData';
import { getCountdownToMidnight, getDayIndex } from '../data/profile';
import { MOMORBS_PACKS } from '../data/momorbsData';
import { MUZZTUNE_BOARDS } from '../data/muzztuneData';
import { MOMOGUESSR_PACKS } from '../data/momoguessrData';
import { navigate } from '../utils/router';
import {
  copyText,
  exportProgress,
  importProgress,
  type SaveState,
} from '../utils/storage';

interface HubPageProps {
  save: SaveState;
  updateSave: (updater: (prev: SaveState) => SaveState) => void;
  setSave: (next: SaveState) => void;
}

type NavTab = 'home' | 'favorites' | 'custom';

function catHeaderStyle(cat: DleCategoryDef): React.CSSProperties {
  if (cat.rainbow) {
    return { backgroundImage: 'var(--dles-rainbow)' };
  }
  if (cat.neutral) {
    return { backgroundColor: 'hsla(0, 0%, 49%, 0.45)' };
  }
  return {
    backgroundColor: `hsl(${cat.hue} 90% var(--dles-header-light) / var(--dles-header-alpha))`,
  };
}

function CategoryIcon({ id, className = 'w-4 h-4 shrink-0' }: { id: string; className?: string }) {
  switch (id) {
    case 'Custom':
      return <Sparkles className={className} />;
    case 'Trivia':
      return <HelpCircle className={className} />;
    case 'Estimation':
      return <Scale className={className} />;
    case 'Music':
      return <Music className={className} />;
    case 'Movies/TV':
      return <Film className={className} />;
    case 'Food':
      return <Utensils className={className} />;
    case 'Geography':
      return <Globe className={className} />;
    case 'Words':
      return <Type className={className} />;
    case 'Shapes/Patterns':
      return <Shapes className={className} />;
    case 'Novelty':
      return <Grid2x2 className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

export function HubPage({ save, updateSave, setSave }: HubPageProps) {
  const [countdown, setCountdown] = useState(getCountdownToMidnight());
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedDle, setSelectedDle] = useState<DleItem | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showRandom, setShowRandom] = useState(false);
  const [rolledDle, setRolledDle] = useState<DleItem | null>(null);
  const [showAddFav, setShowAddFav] = useState(false);
  const [addFavQuery, setAddFavQuery] = useState('');
  const [reorderMode, setReorderMode] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);
  const [importText, setImportText] = useState('');
  const [transferMsg, setTransferMsg] = useState('');

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const todayKey = new Date().toISOString().slice(0, 10);
  const isDark = save.settings.hubTheme !== 'light';

  useEffect(() => {
    const t = window.setInterval(() => setCountdown(getCountdownToMidnight()), 1000);
    return () => window.clearInterval(t);
  }, []);

  // Keyboard shortcut "/" to focus search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setSelectedDle(null);
        setShowSettings(false);
        setShowRandom(false);
        setShowTransfer(false);
        setShowAddFav(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Auto-detect completion of our 4 custom games today
  const autoPlayed = useMemo(() => {
    const map: Record<string, boolean> = {};
    const momorbsPack = MOMORBS_PACKS[getDayIndex(MOMORBS_PACKS.length)];
    const mData = save.momorbs[momorbsPack.id] || {};
    const mOrbs = momorbsPack.puzzles.reduce((s, p) => s + (mData[p.id]?.orbs || 0), 0);
    if (mOrbs >= 6) map.momorbs = true;

    const muzztuneBoard = MUZZTUNE_BOARDS[getDayIndex(MUZZTUNE_BOARDS.length)];
    if (save.muzztune[muzztuneBoard.id]?.completed) map.muzztune = true;

    try {
      const raw = localStorage.getItem('ok:history');
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, { date: string; mode: string; score: number }>;
        if (Object.values(parsed).some((r) => r && r.mode === 'daily' && r.date === todayKey)) {
          map.makayllion = true;
        }
      }
    } catch {
      // ignore
    }

    const mgPack = MOMOGUESSR_PACKS[getDayIndex(MOMOGUESSR_PACKS.length)];
    const mgData = save.momoguessr[mgPack.id];
    if (mgData && (mgData.visualScore !== null || mgData.momodleDone)) {
      map.momoguessr = true;
    }
    return map;
  }, [save, todayKey]);

  const isPlayed = (id: string) => Boolean(autoPlayed[id] || save.playedToday[id] === todayKey);

  const togglePlayed = (id: string) => {
    updateSave((prev) => {
      const next = { ...prev.playedToday };
      if (next[id] === todayKey) delete next[id];
      else next[id] = todayKey;
      return { ...prev, playedToday: next };
    });
  };

  const toggleFav = (id: string) => {
    updateSave((prev) => {
      const nextFavs = { ...prev.favorites };
      const currently = Boolean(nextFavs[id]);
      let nextOrder = [...(prev.favoritesOrder || DEFAULT_FAVORITES_ORDER)];
      if (currently) {
        delete nextFavs[id];
        nextOrder = nextOrder.filter((x) => x !== id);
      } else {
        nextFavs[id] = true;
        if (!nextOrder.includes(id)) nextOrder.push(id);
      }
      return { ...prev, favorites: nextFavs, favoritesOrder: nextOrder };
    });
  };

  const moveFav = (id: string, dir: -1 | 1) => {
    updateSave((prev) => {
      const order = [...(prev.favoritesOrder || DEFAULT_FAVORITES_ORDER)].filter(
        (x) => prev.favorites[x]
      );
      const idx = order.indexOf(id);
      const swap = idx + dir;
      if (idx < 0 || swap < 0 || swap >= order.length) return prev;
      [order[idx], order[swap]] = [order[swap], order[idx]];
      return { ...prev, favoritesOrder: order };
    });
  };

  const launchDle = (item: DleItem) => {
    if (item.internalRoute) {
      setSelectedDle(null);
      navigate(item.internalRoute);
      return;
    }
    if (item.url) {
      window.open(item.url, '_blank', 'noopener,noreferrer');
      updateSave((prev) => ({
        ...prev,
        playedToday: { ...prev.playedToday, [item.id]: todayKey },
      }));
      setSelectedDle(null);
    }
  };

  const favItems = useMemo(() => {
    const order = save.favoritesOrder || DEFAULT_FAVORITES_ORDER;
    const seen = new Set<string>();
    const list: DleItem[] = [];
    for (const id of order) {
      if (save.favorites[id] && !seen.has(id)) {
        const d = getDleById(id);
        if (d) {
          seen.add(id);
          list.push(d);
        }
      }
    }
    for (const d of ALL_DLES) {
      if (save.favorites[d.id] && !seen.has(d.id)) {
        seen.add(d.id);
        list.push(d);
      }
    }
    return list;
  }, [save.favorites, save.favoritesOrder]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return ALL_DLES.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.desc.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const notFavorited = useMemo(() => {
    const q = addFavQuery.trim().toLowerCase();
    return ALL_DLES.filter(
      (d) => !save.favorites[d.id] && (!q || d.name.toLowerCase().includes(q))
    );
  }, [save.favorites, addFavQuery]);

  const byCat = (catId: string) => ALL_DLES.filter((d) => d.category === catId);

  const rollRandom = () => {
    const pool = activeTab === 'favorites' && favItems.length > 0 ? favItems : ALL_DLES;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setRolledDle(pick);
  };

  const renderRow = (item: DleItem, opts?: { showReorder?: boolean; favIdx?: number; favLen?: number }) => {
    const played = isPlayed(item.id);
    const fav = Boolean(save.favorites[item.id]);
    return (
      <div
        key={item.id}
        className="dles-row group flex items-center justify-between gap-2 px-2 py-1 text-[1rem] leading-[1.35]"
      >
        <div className="min-w-0 flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => setSelectedDle(item)}
            className="dles-link-name text-left cursor-pointer"
            style={{ color: 'var(--dles-text)' }}
          >
            {item.name}
          </button>
          {item.isNew && (
            <span
              className="text-[10px] font-bold uppercase px-1 rounded leading-tight"
              style={{
                background: 'var(--dles-neutral-soft)',
                color: 'var(--dles-text)',
              }}
            >
              NEW
            </span>
          )}
          {played && (
            <Check
              className="w-3.5 h-3.5 shrink-0"
              strokeWidth={3}
              style={{ color: 'var(--dles-check)' }}
            />
          )}
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          {opts?.showReorder && (
            <>
              <button
                onClick={() => moveFav(item.id, -1)}
                disabled={opts.favIdx === 0}
                aria-label={`Move ${item.name} up`}
                className="p-0.5 disabled:opacity-25 hover:opacity-80 cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => moveFav(item.id, 1)}
                disabled={opts.favIdx === (opts.favLen || 1) - 1}
                aria-label={`Move ${item.name} down`}
                className="p-0.5 disabled:opacity-25 hover:opacity-80 cursor-pointer"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </>
          )}
          <button
            onClick={() => toggleFav(item.id)}
            aria-label={fav ? `Unfavorite ${item.name}` : `Favorite ${item.name}`}
            className={`p-0.5 cursor-pointer transition-opacity ${
              fav ? 'opacity-100' : 'opacity-40 sm:opacity-0 sm:group-hover:opacity-100'
            }`}
          >
            <Heart
              className="w-[18px] h-[18px]"
              style={{
                color: fav ? 'var(--dles-text-softer)' : 'var(--dles-text-soft)',
                fill: fav ? 'var(--dles-text-softer)' : 'transparent',
              }}
            />
          </button>
        </div>
      </div>
    );
  };

  const renderCategoryCard = (catId: string) => {
    const cat = DLE_CATEGORIES.find((c) => c.id === catId);
    if (!cat) return null;
    const items = byCat(catId);
    if (items.length === 0) return null;
    return (
      <section
        key={cat.id}
        className="rounded-md overflow-hidden"
        style={{ backgroundColor: 'var(--dles-card-c)' }}
      >
        <div
          className="px-3 py-2 flex items-center justify-between border-b-2"
          style={{ ...catHeaderStyle(cat), borderColor: 'var(--dles-border)' }}
        >
          <h2 className="flex items-center gap-2 font-semibold text-[1rem] leading-tight text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]">
            <CategoryIcon id={cat.id} className="w-4 h-4 shrink-0" />
            <span>{cat.label}</span>
          </h2>
          {cat.rainbow && (
            <span className="text-[11px] font-mono text-white/90">4</span>
          )}
        </div>
        <div>{items.map((item) => renderRow(item))}</div>
      </section>
    );
  };

  const favoritesCard = (
    <section
      className="rounded-md overflow-hidden"
      style={{ backgroundColor: 'var(--dles-card-c)' }}
    >
      <div
        className="px-3 py-2 flex items-center justify-between border-b-2"
        style={{
          backgroundColor: 'hsl(320 90% var(--dles-header-light) / var(--dles-header-alpha))',
          borderColor: 'var(--dles-border)',
        }}
      >
        <h2 className="flex items-center gap-2 font-semibold text-[1rem] leading-tight text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]">
          <Heart className="w-4 h-4 fill-white text-white shrink-0" />
          <span>Favorites</span>
        </h2>
        <button
          onClick={() => setActiveTab('favorites')}
          className="text-white/90 hover:text-white text-sm leading-none cursor-pointer"
          aria-label="Open Favorites view"
        >
          →
        </button>
      </div>

      {/* Sub-bar */}
      <div
        className="px-2.5 py-1.5 flex items-center justify-between text-[0.8125rem] border-b"
        style={{
          backgroundColor: 'var(--dles-subbar)',
          borderColor: 'var(--dles-neutral-soft)',
          color: 'var(--dles-text-soft)',
        }}
      >
        <span>
          {favItems.length === 0
            ? 'No favorites'
            : `${favItems.length} favorite${favItems.length === 1 ? '' : 's'}`}
        </span>
        <div className="flex items-center gap-1 relative">
          <button
            onClick={() => {
              setShowAddFav((v) => !v);
              setAddFavQuery('');
            }}
            title="Add a game to your favorites"
            className="p-1 rounded hover:opacity-75 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={() => setReorderMode((v) => !v)}
            title="Rearrange favorites"
            className="p-1 rounded cursor-pointer"
            style={{
              backgroundColor: reorderMode ? 'var(--dles-neutral-soft)' : 'transparent',
            }}
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
          </button>

          {showAddFav && (
            <div
              className="absolute right-0 top-7 w-60 rounded-md border-2 p-2 z-30 shadow-xl"
              style={{
                backgroundColor: 'var(--dles-bg)',
                borderColor: 'var(--dles-border)',
              }}
            >
              <input
                type="text"
                value={addFavQuery}
                onChange={(e) => setAddFavQuery(e.target.value)}
                placeholder="Add game..."
                className="w-full px-2 py-1 text-xs rounded border mb-1.5 focus:outline-none"
                style={{
                  backgroundColor: 'var(--dles-card-c)',
                  borderColor: 'var(--dles-text-softer)',
                  color: 'var(--dles-text)',
                }}
              />
              <div className="max-h-40 overflow-y-auto space-y-0.5">
                {notFavorited.length === 0 ? (
                  <div className="text-xs px-2 py-1 opacity-60">All games favorited</div>
                ) : (
                  notFavorited.map((d) => (
                    <button
                      key={d.id}
                      onClick={() => {
                        toggleFav(d.id);
                        setShowAddFav(false);
                      }}
                      className="w-full text-left px-2 py-1 text-xs rounded hover:bg-white/10 cursor-pointer"
                    >
                      + {d.name}
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Rows */}
      <div>
        {favItems.length === 0 ? (
          <div className="px-3 py-4 text-xs text-center" style={{ color: 'var(--dles-text-soft)' }}>
            Click a heart on any game to pin it here.
          </div>
        ) : (
          favItems.map((item, idx) =>
            renderRow(item, { showReorder: reorderMode, favIdx: idx, favLen: favItems.length })
          )
        )}
      </div>

      {/* Bottom Import/Export bar */}
      <div
        className="px-2 py-2 flex justify-center border-t"
        style={{
          backgroundColor: 'var(--dles-card-c)',
          borderColor: 'var(--dles-neutral-soft)',
        }}
      >
        <button
          onClick={() => {
            setShowTransfer(true);
            setTransferMsg('');
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[0.8125rem] font-medium cursor-pointer border-[1.5px] hover:opacity-85"
          style={{
            borderColor: 'var(--dles-text-softer)',
            color: 'var(--dles-text)',
            backgroundColor: 'var(--dles-card-b)',
          }}
        >
          <Upload className="w-3.5 h-3.5" />
          Import/Export
        </button>
      </div>
    </section>
  );

  const handleExportDownload = () => {
    const json = exportProgress(save);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `momo-dles-save-${todayKey}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setTransferMsg('Downloaded JSON backup.');
  };

  const handleExportCopy = async () => {
    const ok = await copyText(exportProgress(save));
    setTransferMsg(ok ? 'Copied save JSON to clipboard.' : 'Copy failed.');
  };

  const handleImportPaste = () => {
    const parsed = importProgress(importText);
    if (!parsed) {
      setTransferMsg('Invalid JSON — paste a valid exported backup.');
      return;
    }
    setSave(parsed);
    setImportText('');
    setTransferMsg('Imported favorites and progress.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = importProgress(String(reader.result || ''));
      if (!parsed) {
        setTransferMsg('Invalid JSON file.');
        return;
      }
      setSave(parsed);
      setTransferMsg(`Imported ${file.name}.`);
    };
    reader.readAsText(file);
  };

  const logoTiles = [
    { ch: 'M', bg: '#b91c1c' },
    { ch: 'O', bg: '#15803d' },
    { ch: 'M', bg: '#1d4ed8' },
    { ch: 'O', bg: '#7e22ce' },
  ];

  const playedCount = ALL_DLES.filter((d) => isPlayed(d.id)).length;

  return (
    <div className={`dles-root min-h-screen flex flex-col ${isDark ? 'dles-dark' : 'dles-light'}`}>
      {/* Site Header matching dles.aukspot.com */}
      <header
        className="w-full border-b-2 relative z-20"
        style={{
          backgroundColor: 'var(--dles-card-c)',
          borderColor: 'var(--dles-border)',
        }}
      >
        <div className="max-w-[1170px] mx-auto px-3 sm:px-4 pt-2 flex items-end justify-between gap-4">
          {/* Brand Logo */}
          <div className="flex items-end gap-2.5 pb-2">
            <button
              onClick={() => setActiveTab('home')}
              className="text-left cursor-pointer"
            >
              <div
                className="text-[0.7rem] font-semibold pl-1 leading-none mb-0.5"
                style={{ color: 'var(--dles-text-softer)' }}
              >
                The
              </div>
              <div
                className="flex border-2 font-[var(--font-space-mono)] font-bold text-white text-base leading-none"
                style={{ borderColor: 'var(--dles-text-soft)' }}
              >
                {logoTiles.map((t, idx) => (
                  <span
                    key={idx}
                    className={`w-7 h-7 flex items-center justify-center ${
                      idx > 0 ? 'border-l-2' : ''
                    }`}
                    style={{
                      backgroundColor: t.bg,
                      borderColor: 'var(--dles-text-soft)',
                    }}
                  >
                    {t.ch}
                  </span>
                ))}
              </div>
            </button>
            <div className="hidden sm:flex items-center gap-1.5 pb-0.5 text-[0.8125rem]" style={{ color: 'var(--dles-text-soft)' }}>
              <span>
                dles ·{' '}
                <span style={{ color: 'var(--dles-link)' }}>for momo</span>
              </span>
              <img
                src="./images/pixel/couple-duo.svg"
                alt="Momo & you pixel duo"
                className="w-7 h-7 pixelated"
              />
            </div>
          </div>

          {/* Center Nav Tabs */}
          <nav className="flex items-end gap-1 sm:gap-2 text-[0.9375rem]">
            {(
              [
                { id: 'home', label: 'Home' },
                { id: 'favorites', label: 'Favorites' },
                { id: 'custom', label: 'Our Games' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 sm:px-4 py-1.5 cursor-pointer transition ${
                    active ? 'font-bold rounded-t-md -mb-[2px]' : 'hover:opacity-80 pb-2'
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--dles-active-tab)',
                          border: '1.5px solid var(--dles-border)',
                          borderBottom: 'none',
                          color: 'var(--dles-text)',
                        }
                      : { color: 'var(--dles-text-soft)' }
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Right Settings Gear */}
          <div className="pb-2 relative">
            <button
              onClick={() => setShowSettings((v) => !v)}
              aria-label="Settings"
              className="w-10 h-9 rounded-md border flex items-center justify-center cursor-pointer hover:opacity-80"
              style={{
                borderColor: 'var(--dles-neutral-soft)',
                backgroundColor: 'var(--dles-card-b)',
                color: 'var(--dles-text)',
              }}
            >
              <Settings className="w-4 h-4" />
            </button>

            {showSettings && (
              <div
                className="absolute right-0 mt-2 w-72 rounded-md border-2 p-4 z-40 shadow-2xl space-y-3 text-sm"
                style={{
                  backgroundColor: 'var(--dles-bg)',
                  borderColor: 'var(--dles-border)',
                }}
              >
                <div className="flex items-center justify-between font-bold border-b pb-2" style={{ borderColor: 'var(--dles-neutral-soft)' }}>
                  <span>Settings</span>
                  <button onClick={() => setShowSettings(false)} className="cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <label className="flex items-center justify-between cursor-pointer">
                  <span>Dark mode</span>
                  <button
                    onClick={() =>
                      updateSave((prev) => ({
                        ...prev,
                        settings: {
                          ...prev.settings,
                          hubTheme: isDark ? 'light' : 'dark',
                        },
                      }))
                    }
                    className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border cursor-pointer"
                    style={{
                      borderColor: 'var(--dles-border)',
                      backgroundColor: isDark ? '#15803d' : 'var(--dles-card-a)',
                      color: isDark ? '#fff' : 'var(--dles-text)',
                    }}
                  >
                    {isDark ? 'ON' : 'OFF'}
                  </button>
                </label>

                <label className="flex items-center justify-between cursor-pointer">
                  <span>Show pixel boat footer</span>
                  <input
                    type="checkbox"
                    checked={save.settings.showPixelBoat !== false}
                    onChange={() =>
                      updateSave((prev) => ({
                        ...prev,
                        settings: {
                          ...prev.settings,
                          showPixelBoat: prev.settings.showPixelBoat === false,
                        },
                      }))
                    }
                  />
                </label>

                <button
                  onClick={() => {
                    updateSave((prev) => ({ ...prev, playedToday: {} }));
                    setShowSettings(false);
                  }}
                  className="w-full py-1.5 rounded border text-xs font-semibold cursor-pointer hover:opacity-80"
                  style={{
                    borderColor: 'var(--dles-text-softer)',
                    backgroundColor: 'var(--dles-card-b)',
                  }}
                >
                  Reset manual played checkmarks
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main
        className="flex-1 w-full max-w-[1170px] mx-auto px-2 sm:px-3 py-3 border-x"
        style={{ borderColor: 'var(--dles-neutral-soft)' }}
      >
        {/* Intro + Search Toolbar */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3">
          <div>
            <div className="text-[1.125rem] font-medium leading-snug">
              4 custom games + 28 favorites.
            </div>
            <div className="text-[0.8125rem]" style={{ color: 'var(--dles-text-soft)' }}>
              {playedCount} / {ALL_DLES.length} played today · resets in{' '}
              <span className="font-[var(--font-space-mono)]">{countdown}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Search bar */}
            <div className="relative flex-1 sm:w-72">
              <div
                className="flex items-center h-11 px-3 rounded-md border-[1.5px]"
                style={{
                  backgroundColor: 'var(--dles-card-c)',
                  borderColor: 'var(--dles-text-softer)',
                }}
              >
                <Search className="w-4 h-4 shrink-0 mr-2" style={{ color: 'var(--dles-text-soft)' }} />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => window.setTimeout(() => setSearchFocused(false), 160)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search dles..."
                  className="w-full bg-transparent text-sm focus:outline-none"
                  style={{ color: 'var(--dles-text)' }}
                />
                <kbd
                  className="hidden sm:inline-block font-[var(--font-space-mono)] text-xs px-1.5 py-0.5 rounded border ml-2"
                  style={{
                    borderColor: 'var(--dles-neutral-soft)',
                    color: 'var(--dles-text-soft)',
                  }}
                >
                  /
                </kbd>
              </div>

              {searchFocused && searchQuery.trim().length > 0 && (
                <div
                  className="absolute left-0 right-0 mt-1 rounded-md border-2 overflow-hidden z-30 shadow-xl max-h-72 overflow-y-auto"
                  style={{
                    backgroundColor: 'var(--dles-bg)',
                    borderColor: 'var(--dles-border)',
                  }}
                >
                  {searchResults.length === 0 ? (
                    <div className="px-3 py-2 text-xs" style={{ color: 'var(--dles-text-soft)' }}>
                      No matching games.
                    </div>
                  ) : (
                    searchResults.map((d) => (
                      <button
                        key={d.id}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setSelectedDle(d);
                          setSearchFocused(false);
                        }}
                        className="dles-row w-full text-left px-3 py-1.5 flex items-center justify-between text-sm cursor-pointer"
                      >
                        <span className="dles-link-name">{d.name}</span>
                        <span className="text-[11px]" style={{ color: 'var(--dles-text-soft)' }}>
                          {d.category}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Random button */}
            <button
              onClick={() => {
                rollRandom();
                setShowRandom(true);
              }}
              className="h-11 px-4 rounded-md border-[1.5px] inline-flex items-center gap-2 font-semibold text-sm cursor-pointer hover:opacity-90 shrink-0"
              style={{
                backgroundColor: 'var(--dles-random)',
                color: 'var(--dles-random-text)',
                borderColor: 'var(--dles-border)',
              }}
            >
              <Dices className="w-4 h-4" />
              Random
            </button>
          </div>
        </section>

        {/* TAB: HOME (4-column masonry layout matching dles.aukspot.com) */}
        {activeTab === 'home' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[0.375rem] items-start">
            {/* Col 1 */}
            <div className="flex flex-col gap-3">
              {renderCategoryCard('Custom')}
              {renderCategoryCard('Trivia')}
              {renderCategoryCard('Estimation')}
            </div>
            {/* Col 2 */}
            <div className="flex flex-col gap-3">
              {favoritesCard}
            </div>
            {/* Col 3 */}
            <div className="flex flex-col gap-3">
              {renderCategoryCard('Music')}
              {renderCategoryCard('Movies/TV')}
              {renderCategoryCard('Food')}
            </div>
            {/* Col 4 */}
            <div className="flex flex-col gap-3">
              {renderCategoryCard('Geography')}
              {renderCategoryCard('Words')}
              {renderCategoryCard('Shapes/Patterns')}
              {renderCategoryCard('Novelty')}
              {renderCategoryCard('Miscellaneous')}
            </div>
          </div>
        )}

        {/* TAB: FAVORITES */}
        {activeTab === 'favorites' && (
          <div className="max-w-xl mx-auto py-2">{favoritesCard}</div>
        )}

        {/* TAB: OUR GAMES */}
        {activeTab === 'custom' && (
          <div className="max-w-xl mx-auto py-2 space-y-3">
            {renderCategoryCard('Custom')}
            <div
              className="rounded-md p-3 text-xs leading-relaxed"
              style={{
                backgroundColor: 'var(--dles-card-c)',
                color: 'var(--dles-text-soft)',
              }}
            >
              Direct links:
              <div className="mt-2 flex flex-wrap gap-2">
                {byCat('Custom').map((g) => (
                  <button
                    key={g.id}
                    onClick={() => g.internalRoute && navigate(g.internalRoute)}
                    className="px-2.5 py-1 rounded border text-xs font-semibold cursor-pointer hover:opacity-80"
                    style={{
                      borderColor: 'var(--dles-border)',
                      color: 'var(--dles-text)',
                      backgroundColor: 'var(--dles-play)',
                    }}
                  >
                    Play {g.name} →
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Back to top + optional subtle programmatic pixel boat */}
        <div className="mt-8 mb-4 flex flex-col items-center gap-3">
          {save.settings.showPixelBoat !== false && (
            <img
              src="./images/pixel/couple-boat.svg"
              alt="Pixel boat with Momo and you"
              className="w-48 sm:w-56 h-auto pixelated rounded border"
              style={{ borderColor: 'var(--dles-neutral-soft)' }}
            />
          )}
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="text-xs px-3 py-1 rounded border cursor-pointer hover:opacity-80"
            style={{
              borderColor: 'var(--dles-neutral-soft)',
              color: 'var(--dles-text-soft)',
              backgroundColor: 'var(--dles-card-c)',
            }}
          >
            Back to top ↑
          </button>
        </div>
      </main>

      {/* Fixed dark charcoal footer matching dles.aukspot.com */}
      <footer className="w-full bg-[#27272a] text-zinc-200 px-4 py-6 text-xs">
        <div className="max-w-[1170px] mx-auto space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <div className="font-semibold mb-1.5" style={{ color: '#fca5a5' }}>
                Our Games
              </div>
              <ul className="space-y-1">
                {byCat('Custom').map((g) => (
                  <li key={g.id}>
                    <button
                      onClick={() => g.internalRoute && navigate(g.internalRoute)}
                      className="underline decoration-white/30 hover:decoration-white cursor-pointer"
                    >
                      {g.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="font-semibold mb-1.5" style={{ color: '#86efac' }}>
                Credits
              </div>
              <ul className="space-y-1 text-zinc-300">
                <li>
                  Layout inspired by{' '}
                  <a
                    href="https://dles.aukspot.com"
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-white/30 hover:decoration-white"
                  >
                    dles.aukspot.com
                  </a>
                </li>
                <li>
                  Makayllion from{' '}
                  <a
                    href="https://github.com/mgiv/openkrillion-static"
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-white/30 hover:decoration-white"
                  >
                    openkrillion-static
                  </a>{' '}
                  (MIT)
                </li>
              </ul>
            </div>
            <div>
              <div className="font-semibold mb-1.5" style={{ color: '#93c5fd' }}>
                Data
              </div>
              <ul className="space-y-1">
                <li>
                  <button
                    onClick={() => {
                      setShowTransfer(true);
                      setTransferMsg('');
                    }}
                    className="underline decoration-white/30 hover:decoration-white cursor-pointer"
                  >
                    Import / Export save
                  </button>
                </li>
                <li>
                  <span className="text-zinc-400">Saved locally in browser</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-[#52525b] pt-3 flex flex-wrap items-center justify-between gap-2 text-zinc-400">
            <span>THE MOMO DLES — 4 custom games + 28 favorites</span>
            <span>Programmatic SVG pixel sprites · GitHub Pages</span>
          </div>
        </div>
      </footer>

      {/* Authentic dles.aukspot.com Game Popover Modal */}
      {selectedDle && (
        <div
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
          onClick={() => setSelectedDle(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-lg overflow-hidden border-2 shadow-2xl"
            style={{
              backgroundColor: 'var(--dles-bg)',
              borderColor: 'var(--dles-border)',
            }}
          >
            {/* Blue/navy header strip */}
            <div
              className="px-4 py-2.5 flex items-center justify-between border-b-2"
              style={{
                backgroundColor: 'var(--dles-popup-header)',
                borderColor: 'var(--dles-border)',
              }}
            >
              <div className="min-w-0">
                <div className="font-bold text-base leading-tight truncate flex items-center gap-2">
                  <span>{selectedDle.name}</span>
                  {selectedDle.isCustom && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/25">
                      CUSTOM
                    </span>
                  )}
                </div>
                <div className="text-[11px] opacity-80 font-[var(--font-space-mono)]">
                  {selectedDle.category} · resets in {countdown}
                </div>
              </div>
              <button
                onClick={() => setSelectedDle(null)}
                className="p-1 rounded hover:bg-black/20 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Description */}
            <div className="px-4 py-4 text-[1.05rem] leading-snug">
              {selectedDle.desc}
            </div>

            {/* Action strip: Played? | Favorite */}
            <div
              className="grid grid-cols-2 border-t text-xs font-semibold"
              style={{ borderColor: 'var(--dles-neutral-soft)' }}
            >
              <button
                onClick={() => togglePlayed(selectedDle.id)}
                className="py-2.5 flex items-center justify-center gap-1.5 border-r cursor-pointer hover:opacity-85"
                style={{
                  borderColor: 'var(--dles-neutral-soft)',
                  color: isPlayed(selectedDle.id) ? 'var(--dles-check)' : 'var(--dles-text)',
                }}
              >
                <Check className="w-4 h-4" />
                {isPlayed(selectedDle.id) ? 'Played today' : 'Played?'}
              </button>
              <button
                onClick={() => toggleFav(selectedDle.id)}
                className="py-2.5 flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-85"
                style={{
                  color: save.favorites[selectedDle.id] ? '#f472b6' : 'var(--dles-text)',
                }}
              >
                <Heart
                  className="w-4 h-4"
                  style={{
                    fill: save.favorites[selectedDle.id] ? '#f472b6' : 'transparent',
                  }}
                />
                {save.favorites[selectedDle.id] ? 'Favorited' : 'Favorite'}
              </button>
            </div>

            {/* Footer Play button */}
            <div
              className="grid grid-cols-5 border-t-2"
              style={{ borderColor: 'var(--dles-border)' }}
            >
              <button
                onClick={() => setSelectedDle(null)}
                className="col-span-2 py-2.5 text-sm font-semibold border-r-2 cursor-pointer hover:opacity-85"
                style={{
                  borderColor: 'var(--dles-border)',
                  backgroundColor: 'var(--dles-card-b)',
                }}
              >
                Close
              </button>
              <button
                onClick={() => launchDle(selectedDle)}
                className="col-span-3 py-2.5 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer hover:opacity-90"
                style={{
                  backgroundColor: 'var(--dles-play)',
                  color: isDark ? '#fff' : '#111827',
                }}
              >
                {selectedDle.internalRoute ? (
                  <>
                    <Play className="w-4 h-4 fill-current" /> Play
                  </>
                ) : (
                  <>
                    Play <ExternalLink className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Random Roller Modal */}
      {showRandom && (
        <div
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
          onClick={() => setShowRandom(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-lg overflow-hidden border-2 shadow-2xl"
            style={{
              backgroundColor: 'var(--dles-bg)',
              borderColor: 'var(--dles-border)',
            }}
          >
            <div
              className="px-4 py-2.5 flex items-center justify-between border-b-2"
              style={{
                backgroundColor: 'var(--dles-random)',
                color: 'var(--dles-random-text)',
                borderColor: 'var(--dles-border)',
              }}
            >
              <span className="font-bold flex items-center gap-2">
                <Dices className="w-4 h-4" /> Play random
              </span>
              <button onClick={() => setShowRandom(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 text-center space-y-3">
              <div className="text-xl font-bold">{rolledDle?.name || '—'}</div>
              <p className="text-xs" style={{ color: 'var(--dles-text-soft)' }}>
                {rolledDle?.desc}
              </p>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={rollRandom}
                  className="flex-1 py-2 rounded-md border-[1.5px] font-bold text-xs cursor-pointer"
                  style={{
                    borderColor: 'var(--dles-border)',
                    backgroundColor: 'var(--dles-card-b)',
                  }}
                >
                  ROLL
                </button>
                {rolledDle && (
                  <button
                    onClick={() => {
                      setShowRandom(false);
                      launchDle(rolledDle);
                    }}
                    className="flex-1 py-2 rounded-md border-[1.5px] font-bold text-xs cursor-pointer"
                    style={{
                      borderColor: 'var(--dles-border)',
                      backgroundColor: 'var(--dles-play)',
                      color: isDark ? '#fff' : '#111827',
                    }}
                  >
                    Play →
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Import / Export Modal */}
      {showTransfer && (
        <div
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
          onClick={() => setShowTransfer(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-lg overflow-hidden border-2 shadow-2xl"
            style={{
              backgroundColor: 'var(--dles-bg)',
              borderColor: 'var(--dles-border)',
            }}
          >
            <div
              className="px-4 py-2.5 flex items-center justify-between border-b-2"
              style={{
                backgroundColor: 'hsl(320 90% var(--dles-header-light) / var(--dles-header-alpha))',
                borderColor: 'var(--dles-border)',
              }}
            >
              <span className="font-bold text-white">Transfer Favorites &amp; Save</span>
              <button onClick={() => setShowTransfer(false)} className="text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-4 text-xs">
              <div
                className="rounded border p-3 space-y-2"
                style={{
                  borderColor: 'var(--dles-neutral-soft)',
                  backgroundColor: 'var(--dles-card-c)',
                }}
              >
                <div className="font-bold text-sm">Export</div>
                <div className="flex gap-2">
                  <button
                    onClick={handleExportDownload}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border cursor-pointer"
                    style={{ borderColor: 'var(--dles-text-softer)' }}
                  >
                    <Download className="w-3.5 h-3.5" /> Download file
                  </button>
                  <button
                    onClick={handleExportCopy}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border cursor-pointer"
                    style={{ borderColor: 'var(--dles-text-softer)' }}
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </button>
                </div>
              </div>

              <div
                className="rounded border p-3 space-y-2"
                style={{
                  borderColor: 'var(--dles-neutral-soft)',
                  backgroundColor: 'var(--dles-card-c)',
                }}
              >
                <div className="font-bold text-sm">Import</div>
                <label
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border cursor-pointer"
                  style={{ borderColor: 'var(--dles-text-softer)' }}
                >
                  <Upload className="w-3.5 h-3.5" /> Choose file
                  <input type="file" accept=".json,application/json" onChange={handleImportFile} className="hidden" />
                </label>
                <textarea
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  rows={4}
                  placeholder="Or paste exported JSON here..."
                  className="w-full p-2 rounded border font-mono text-[11px] focus:outline-none"
                  style={{
                    backgroundColor: 'var(--dles-bg)',
                    borderColor: 'var(--dles-neutral-soft)',
                    color: 'var(--dles-text)',
                  }}
                />
                <button
                  onClick={handleImportPaste}
                  className="px-3 py-1.5 rounded border-[1.5px] font-bold cursor-pointer"
                  style={{
                    borderColor: 'var(--dles-border)',
                    backgroundColor: 'var(--dles-play)',
                    color: isDark ? '#fff' : '#111827',
                  }}
                >
                  Paste / Load
                </button>
              </div>

              {transferMsg && (
                <div className="font-semibold text-center" style={{ color: 'var(--dles-check)' }}>
                  {transferMsg}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
