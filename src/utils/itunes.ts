export interface ItunesPreview {
  previewUrl: string | null;
  trackName: string;
  artistName: string;
  trackViewUrl: string | null;
  artworkUrl100: string | null;
  fetched: boolean;
}

const previewCache = new Map<string, ItunesPreview>();

export async function fetchItunesPreview(query: string): Promise<ItunesPreview> {
  const key = query.trim().toLowerCase();
  if (previewCache.has(key)) {
    return previewCache.get(key)!;
  }

  try {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=song&limit=5`;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, { signal: controller.signal });
    window.clearTimeout(timer);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const results = Array.isArray(data?.results) ? data.results : [];
    const hit = results.find((r: Record<string, unknown>) => typeof r.previewUrl === 'string' && r.previewUrl.length > 0) || results[0];

    const out: ItunesPreview = {
      previewUrl: hit?.previewUrl ?? null,
      trackName: hit?.trackName ?? query,
      artistName: hit?.artistName ?? '',
      trackViewUrl: hit?.trackViewUrl ?? null,
      artworkUrl100: hit?.artworkUrl100 ?? null,
      fetched: true,
    };
    previewCache.set(key, out);
    return out;
  } catch {
    const fallback: ItunesPreview = {
      previewUrl: null,
      trackName: query,
      artistName: '',
      trackViewUrl: `https://music.apple.com/us/search?term=${encodeURIComponent(query)}`,
      artworkUrl100: null,
      fetched: true,
    };
    previewCache.set(key, fallback);
    return fallback;
  }
}

/** Play a soft melodic Web Audio fallback motif if an iTunes preview cannot load. */
export function playSynthPreview(seedText: string, volume = 0.25) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];
    let hash = 0;
    for (let i = 0; i < seedText.length; i++) {
      hash = (hash * 31 + seedText.charCodeAt(i)) >>> 0;
    }

    const now = ctx.currentTime;
    for (let i = 0; i < 6; i++) {
      const freq = scale[(hash + i * 2) % scale.length];
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.24);
      gain.gain.setValueAtTime(0.0001, now + i * 0.24);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.02, volume * 0.4), now + i * 0.24 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.24 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.24);
      osc.stop(now + i * 0.24 + 0.24);
    }
    window.setTimeout(() => ctx.close().catch(() => {}), 2200);
  } catch {
    // ignore audio block errors
  }
}

export function playSfx(type: 'correct' | 'wrong' | 'dive' | 'pop', enabled = true) {
  if (!enabled) return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'correct') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.start(now);
      osc.stop(now + 0.27);
    } else if (type === 'wrong') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.linearRampToValueAtTime(145, now + 0.18);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.23);
    } else if (type === 'dive') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.45);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.start(now);
      osc.stop(now + 0.5);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, now);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.09);
    }
    window.setTimeout(() => ctx.close().catch(() => {}), 700);
  } catch {
    // ignore
  }
}
