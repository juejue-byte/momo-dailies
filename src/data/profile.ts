export const COUPLE_PROFILE = {
  hubTitle: "Momo's Dailies",
  hubSubtitle: 'Four daily games made just for you & Makayla',
  partnerName: 'Makayla',
  nicknames: ['Momo', 'Muzzy', 'Makayla'],
  creatorLabel: 'You',
  tagline: 'Swap in your shared songs, anime, shows & inside jokes anytime inside src/data/',
};

export function getTodayLabel(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getDayIndex(packCount: number): number {
  const now = new Date();
  const epochDay = Math.floor(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000
  );
  return Math.abs(epochDay) % packCount;
}

export function getCountdownToMidnight(): string {
  const now = new Date();
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  const diff = Math.max(0, Math.floor((next.getTime() - now.getTime()) / 1000));
  const h = Math.floor(diff / 3600);
  const m = Math.floor((diff % 3600) / 60);
  const s = diff % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
