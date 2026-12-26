# Momo's Dailies

A shared daily games hub built for Momo / Muzzy / Makayla — hosted free on GitHub Pages!

**Live site:** https://juejue-byte.github.io/momo-dailies/

## Games Included
- **Daily Momorbs** *(inspired by Daily Orbs)* — 4 color-coded daily mini-puzzles (`In Other Words`, binary sorting, pair matching, and `Shared Values`) with radial-filling orbs, 3 hearts per puzzle, and a 6-orb daily trophy bar.
- **Muzztune** *(inspired by Crosstune)* — Verified intersecting music crosswords with a spinning vinyl record and live 30-second song previews powered by the public iTunes Search API.
- **Makayllion** *(inspired by Krillion)* — Retro pixel-art ocean-dive rarity trivia (`7 prompts`, 25s radar countdown + relaxed mode, typo correction preview, and depth plunge log down to `-7,000m`).
- **MomoGuessr** *(inspired by AniGuessr)* — Dark arcade media hub with **Visual Clues**, **Characters**, **Opening Audio**, and **Momodle** (7-column attribute comparison table + unlimited mode).

## Personalize Your Trivia
All trivia packs live cleanly inside `src/data/`:
- `src/data/profile.ts` — Names, nicknames & hub title
- `src/data/momorbsData.ts` — Daily Momorbs packs
- `src/data/muzztuneData.ts` — Muzztune crossword boards (validated with `npm run verify:crosswords`)
- `src/data/makayllionData.ts` — Makayllion 7-prompt dives & rarity tiers
- `src/data/momoguessrData.ts` — Anime, shows & movies database and packs

## Local Development
```bash
npm install
npm run dev
npm run verify:crosswords
npm run build
```

Production builds output directly to `/docs` with `.nojekyll` for GitHub Pages.
