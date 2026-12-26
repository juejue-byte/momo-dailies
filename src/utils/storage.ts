export interface MomorbsPuzzleSave {
  solvedIds: string[];
  wrongAttempts: string[];
  wrongCount: number;
  revealed: boolean;
  orbs: number; // 0 to 3 (fractional allowed)
  hearts: number; // 0 to 3
  locked: boolean;
}

export interface MuzztuneBoardSave {
  cells: Record<string, string>;
  revealedCells: string[];
  elapsedSeconds: number;
  completed: boolean;
  usedReveal: boolean;
}

export interface MakayllionRoundResult {
  promptId: string;
  answer: string;
  tier: 'plankton' | 'too-clever' | 'schooler' | 'rare' | 'deep-cut' | 'makayllion' | 'miss';
  points: number;
  depth: number;
  comment: string;
}

export interface MakayllionDiveSave {
  completed: boolean;
  totalScore: number;
  totalDepth: number;
  results: MakayllionRoundResult[];
}

export interface MomoGuessrPackSave {
  visualScore: number | null;
  visualRounds: { id: string; score: number; guess: string; correct: boolean; cluesUsed: number }[];
  charactersScore: number | null;
  charactersDone: boolean;
  openingScore: number | null;
  openingRounds: { id: string; score: number; guess: string; correct: boolean; unlockedHint: boolean }[];
  momodleScore: number | null;
  momodleDone: boolean;
  momodleWon: boolean;
  momodleGuesses: string[];
}

export interface AppSettings {
  darkMode: boolean;
  soundEnabled: boolean;
  skipFilled: boolean;
  showTimer: boolean;
  relaxedTimer: boolean;
  snowEnabled: boolean;
  selectedBuddy: 'krill' | 'squid' | 'angler' | 'mantis';
}

export interface SaveState {
  version: number;
  favorites: Record<string, boolean>;
  momorbs: Record<string, Record<string, MomorbsPuzzleSave>>;
  muzztune: Record<string, MuzztuneBoardSave>;
  makayllion: Record<string, MakayllionDiveSave>;
  momoguessr: Record<string, MomoGuessrPackSave>;
  streaks: {
    momorbs: number;
    muzztune: number;
    makayllion: number;
    momoguessr: number;
    lastPlayedDate: string;
  };
  settings: AppSettings;
}

const STORAGE_KEY = 'momo-dailies-save-v1';

export const DEFAULT_SAVE: SaveState = {
  version: 1,
  favorites: {
    momorbs: true,
    muzztune: true,
    makayllion: true,
    momoguessr: true,
  },
  momorbs: {},
  muzztune: {},
  makayllion: {},
  momoguessr: {},
  streaks: {
    momorbs: 1,
    muzztune: 1,
    makayllion: 1,
    momoguessr: 1,
    lastPlayedDate: new Date().toISOString().slice(0, 10),
  },
  settings: {
    darkMode: false,
    soundEnabled: true,
    skipFilled: true,
    showTimer: true,
    relaxedTimer: false,
    snowEnabled: false,
    selectedBuddy: 'krill',
  },
};

export function loadSave(): SaveState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_SAVE);
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    return {
      ...structuredClone(DEFAULT_SAVE),
      ...parsed,
      settings: {
        ...DEFAULT_SAVE.settings,
        ...(parsed.settings || {}),
      },
      streaks: {
        ...DEFAULT_SAVE.streaks,
        ...(parsed.streaks || {}),
      },
      favorites: {
        ...DEFAULT_SAVE.favorites,
        ...(parsed.favorites || {}),
      },
    };
  } catch {
    return structuredClone(DEFAULT_SAVE);
  }
}

export function persistSave(state: SaveState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function exportProgress(state: SaveState): string {
  return JSON.stringify(state, null, 2);
}

export function importProgress(raw: string): SaveState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    if (!parsed || typeof parsed !== 'object') return null;
    const merged: SaveState = {
      ...structuredClone(DEFAULT_SAVE),
      ...parsed,
      settings: { ...DEFAULT_SAVE.settings, ...(parsed.settings || {}) },
      streaks: { ...DEFAULT_SAVE.streaks, ...(parsed.streaks || {}) },
      favorites: { ...DEFAULT_SAVE.favorites, ...(parsed.favorites || {}) },
    };
    persistSave(merged);
    return merged;
  } catch {
    return null;
  }
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

export function formatTimeMMSS(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}
