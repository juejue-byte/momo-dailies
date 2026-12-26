import fs from 'node:fs';
import path from 'node:path';

/**
 * Deterministic, programmatic pixel-matrix -> crisp SVG compiler.
 * Emits horizontal run-length-encoded <path> elements with shape-rendering="crispEdges"
 * (matching the exact SVG sprite format used by OpenKrillion's krill.svg).
 */

const PALETTE = {
  '.': null, // transparent
  // Hair & dark outlines
  K: '#12151f', // deep outline / eye
  H: '#241915', // Makayla dark hair
  h: '#382721', // Makayla hair highlight
  M: '#2d201a', // His fluffy dark hair
  m: '#443129', // His hair highlight
  // Skin tones
  S: '#c48350', // Makayla warm brown skin
  s: '#a6693d', // Makayla skin shadow
  L: '#f2caa5', // His light skin
  l: '#dca980', // His skin shadow
  // Outfits
  G: '#1f5e39', // Makayla dark green cardigan stripe
  N: '#1a2740', // Makayla navy cardigan stripe
  W: '#f1f5f9', // White shirt / cloud / glint
  B: '#536c8f', // His slate-blue sweater
  b: '#3f5473', // His sweater shadow
  // Krillion ocean & mascot colors
  P: '#ff4275', // Coral-pink krill / flag
  p: '#ff8aa8', // Krill highlight
  C: '#4de3ff', // Cyan bubble
  c: '#1888a8', // Cyan bubble dim
  Y: '#ffd147', // Blocky yellow pixel sun
  // Sky & stepped ocean
  A: '#d9eef7', // Pale icy sky
  a: '#c2e2f0', // Sky horizon band
  O: '#164c6b', // Ocean top band
  o: '#103a54', // Ocean mid band
  D: '#0a2538', // Ocean deep band
  d: '#051421', // Ocean abyss band
  V: '#0e1e30', // Boat dark hull
  v: '#1e354f', // Boat gunwale highlight
  F: '#040d17', // Fish silhouette
  // Sunset label for vinyl
  U: '#3a1d4a', // Sunset top violet
  u: '#7d345e', // Sunset magenta
  R: '#c85a6a', // Sunset coral
  r: '#f0a663', // Sunset gold horizon
  e: '#e2e8f0', // Earbud wire white
};

function compileMatrix(rows, palette, opts = {}) {
  const height = rows.length;
  const width = rows[0].length;
  for (let y = 0; y < height; y++) {
    if (rows[y].length !== width) {
      throw new Error(
        `Row ${y} width mismatch in ${opts.name || 'sprite'}: expected ${width}, got ${rows[y].length}`
      );
    }
  }

  const paths = [];
  for (let y = 0; y < height; y++) {
    const row = rows[y];
    let x = 0;
    while (x < width) {
      const ch = row[x];
      const fill = palette[ch];
      if (fill === undefined) {
        throw new Error(`Unknown palette key '${ch}' at (${x},${y}) in ${opts.name || 'sprite'}`);
      }
      let run = 1;
      while (x + run < width && row[x + run] === ch) run++;
      if (fill) {
        paths.push(`<path fill="${fill}" d="M${x} ${y}h${run}v1H${x}z"/>`);
      }
      x += run;
    }
  }

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" ` +
    `shape-rendering="crispEdges" role="img" aria-label="${opts.label || opts.name || 'pixel art'}">` +
    paths.join('') +
    `</svg>\n`
  );
}

function createCanvas(w, h, fill = '.') {
  return Array.from({ length: h }, () => Array(w).fill(fill));
}

function blit(canvas, sprite, ox, oy) {
  for (let y = 0; y < sprite.length; y++) {
    const row = sprite[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.') continue;
      const ty = oy + y;
      const tx = ox + x;
      if (ty >= 0 && ty < canvas.length && tx >= 0 && tx < canvas[0].length) {
        canvas[ty][tx] = ch;
      }
    }
  }
}

function fillRect(canvas, x, y, w, h, ch) {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) {
      if (yy >= 0 && yy < canvas.length && xx >= 0 && xx < canvas[0].length) {
        canvas[yy][xx] = ch;
      }
    }
  }
}

function toRows(canvas) {
  return canvas.map((r) => r.join(''));
}

// ---------------------------------------------------------------------------
// Reusable pixel stamps
// ---------------------------------------------------------------------------
const KRILL_MINI = [
  '..P.....',
  '.P...C..',
  '..PpPp..',
  '...PKPP.',
  '..c.pPP.',
  '....PpP.',
  '...PP...',
  '..P..P..',
];

const MAKAYLA_BUST = [
  '.....HHHHH.....',
  '...HHHHHHHHH...',
  '..HHhHHHHHHhH..',
  '..HHSSSSSSSHH..',
  '.HHHSKSSSKSHH..',
  '.HHHSSSSSSSHH..',
  '.HHHSSsSsSSHH..',
  '..HHSSsssSSHH..',
  '...HsssssssH...',
  '....HHsssHH....',
  '...NGGWWGGGN...',
  '..NNGGWWWGGNN..',
  '..GGNNWWWNNNG..',
  '.GGNNWWWWWNNGG.',
  '.NNGGWWWWWGNNN.',
];

const HIM_BUST = [
  '....MMMMMMM....',
  '..MMMMMMMMMMM..',
  '.MMmMMMMMMMMmM.',
  '.MMMMMMMMMMMMM.',
  '.MMMLMLLLLMMML.',
  '.MMMLLLLLLLMMM.',
  '.MMLKLLLLKLMMM.',
  '..MLLLLLLLLMM..',
  '..MMLLlllLLMM..',
  '...MlllllllM...',
  '...BBBBBBBBB...',
  '..BBbBBBBBbBB..',
  '.BBBBBBBBBBBBB.',
  '.BbBBBBBBBBBbB.',
  '.BBBBBBBBBBBBB.',
];

const SMALL_FISH = [
  '.FF.F',
  'FFFF.',
  '.FF.F',
];

// ---------------------------------------------------------------------------
// 1. Couple Duo (32x32, transparent) — used on Hub, Momorbs, MomoGuessr, Makayllion buddy
// ---------------------------------------------------------------------------
function buildCoupleDuo() {
  const c = createCanvas(32, 32, '.');
  // Floating cyan pixel bubbles + pink krill above heads
  c[4][5] = 'C';
  c[3][6] = 'C';
  c[4][6] = 'c';
  c[3][25] = 'C';
  c[2][24] = 'c';
  c[7][27] = 'C';
  blit(c, KRILL_MINI, 12, 1);
  // Couple busts side by side (1px breathing gap)
  blit(c, MAKAYLA_BUST, 1, 14);
  blit(c, HIM_BUST, 16, 14);
  // Clean bottom trim inside 32x32
  return toRows(c);
}

// ---------------------------------------------------------------------------
// 2. Vinyl Center Label (32x32) — warm city-pop sunset sky + pixel duo + earbud wire
// ---------------------------------------------------------------------------
function buildVinylLabel() {
  const c = createCanvas(32, 32, 'U');
  fillRect(c, 0, 0, 32, 6, 'U');
  fillRect(c, 0, 6, 32, 6, 'u');
  fillRect(c, 0, 12, 32, 7, 'R');
  fillRect(c, 0, 19, 32, 13, 'r');
  // Tiny dither line across sunset
  for (let x = 0; x < 32; x += 2) {
    c[6][x] = 'U';
    c[12][x + 1] = 'u';
    c[19][x] = 'R';
  }
  // Tiny crescent moon pixel dot top-right
  fillRect(c, 24, 3, 2, 2, 'W');
  c[3][24] = 'U';
  // Couple
  blit(c, MAKAYLA_BUST, 1, 15);
  blit(c, HIM_BUST, 16, 15);
  // Subtle white wired earbuds connecting them
  c[22][13] = 'e';
  c[23][13] = 'e';
  c[24][14] = 'e';
  c[25][15] = 'e';
  c[25][16] = 'e';
  c[24][17] = 'e';
  c[23][18] = 'e';
  c[22][18] = 'e';
  c[26][15] = 'e';
  c[27][15] = 'e';
  c[28][15] = 'e';
  return toRows(c);
}

// ---------------------------------------------------------------------------
// 3. Krillion Ocean Boat Scene (80x40) — pale sky, blocky sun, boat with tiny couple, krill below
// ---------------------------------------------------------------------------
function buildCoupleBoat() {
  const c = createCanvas(80, 40, 'A');
  // Horizon sky band
  fillRect(c, 0, 14, 80, 3, 'a');
  for (let x = 0; x < 80; x += 2) c[14][x] = 'A';

  // Blocky yellow pixel sun
  fillRect(c, 55, 4, 5, 5, 'Y');

  // Flat white pixel clouds
  fillRect(c, 12, 6, 8, 2, 'W');
  fillRect(c, 14, 4, 4, 2, 'W');
  fillRect(c, 64, 9, 9, 2, 'W');
  fillRect(c, 66, 7, 4, 2, 'W');

  // Stepped flat ocean bands
  fillRect(c, 0, 17, 80, 4, 'O');
  fillRect(c, 0, 21, 80, 6, 'o');
  fillRect(c, 0, 27, 80, 6, 'D');
  fillRect(c, 0, 33, 80, 7, 'd');

  // Dithered wave transitions
  for (let x = 0; x < 80; x += 2) {
    c[17][x] = 'a';
    c[21][x + 1] = 'O';
    c[27][x] = 'o';
    c[33][x + 1] = 'D';
  }

  // Tiny fish silhouettes
  blit(c, SMALL_FISH, 11, 24);
  blit(c, SMALL_FISH, 60, 26);
  blit(c, SMALL_FISH, 22, 31);

  // One glowing coral-pink pixel krill & cyan bubbles below the boat
  blit(c, KRILL_MINI, 42, 27);
  c[24][45] = 'C';
  c[25][44] = 'c';
  c[26][46] = 'C';

  // Dark pixel boat bobbing on the waterline (centered around x=30..50)
  // Flagpole + coral-pink flag
  fillRect(c, 32, 9, 1, 7, 'V');
  fillRect(c, 27, 9, 5, 3, 'P');
  c[9][27] = 'p';
  c[11][27] = 'p';

  // Tiny minimalist pixel couple sitting inside the boat (dot eyes!)
  // Makayla (left)
  fillRect(c, 35, 10, 4, 2, 'H');
  c[12][34] = 'H'; // bun
  fillRect(c, 35, 12, 4, 2, 'S');
  c[12][36] = 'K';
  c[12][38] = 'K';
  fillRect(c, 35, 14, 4, 2, 'G');
  c[14][36] = 'W';
  c[15][36] = 'W';
  // Him (right)
  fillRect(c, 41, 10, 4, 2, 'M');
  fillRect(c, 41, 12, 4, 2, 'L');
  c[12][41] = 'K';
  c[12][43] = 'K';
  fillRect(c, 41, 14, 4, 2, 'B');

  // Boat hull
  fillRect(c, 30, 16, 19, 1, 'v');
  fillRect(c, 31, 17, 17, 2, 'V');
  fillRect(c, 33, 19, 13, 1, 'V');
  // Subtle wake pixels
  c[17][28] = 'C';
  c[17][50] = 'C';
  c[18][29] = 'c';
  c[18][49] = 'c';

  return toRows(c);
}

const outPixelDir = path.resolve(process.cwd(), 'public/images/pixel');
const outMakAssetsDir = path.resolve(process.cwd(), 'public/makayllion/assets');
fs.mkdirSync(outPixelDir, { recursive: true });
fs.mkdirSync(outMakAssetsDir, { recursive: true });

const duoSvg = compileMatrix(buildCoupleDuo(), PALETTE, {
  name: 'couple-duo',
  label: 'Pixel art duo of Momo and you with a pink krill',
});
fs.writeFileSync(path.join(outPixelDir, 'couple-duo.svg'), duoSvg);
fs.writeFileSync(path.join(outMakAssetsDir, 'couple-buddy.svg'), duoSvg);

const vinylSvg = compileMatrix(buildVinylLabel(), PALETTE, {
  name: 'couple-vinyl-label',
  label: 'Pixel art sunset vinyl center label',
});
fs.writeFileSync(path.join(outPixelDir, 'couple-vinyl-label.svg'), vinylSvg);

const boatSvg = compileMatrix(buildCoupleBoat(), PALETTE, {
  name: 'couple-boat',
  label: 'Minimalist pixel boat on the ocean waterline',
});
fs.writeFileSync(path.join(outPixelDir, 'couple-boat.svg'), boatSvg);

console.log('Generated programmatic pixel SVGs:');
for (const p of [
  path.join(outPixelDir, 'couple-duo.svg'),
  path.join(outMakAssetsDir, 'couple-buddy.svg'),
  path.join(outPixelDir, 'couple-vinyl-label.svg'),
  path.join(outPixelDir, 'couple-boat.svg'),
]) {
  console.log(' -', path.relative(process.cwd(), p), fs.statSync(p).size, 'bytes');
}
