import fs from 'fs';
import path from 'path';

const dataPath = path.resolve(process.cwd(), 'src/data/muzztuneData.ts');
const source = fs.readFileSync(dataPath, 'utf8');

// Simple robust extractor for the MUZZTUNE_BOARDS array by evaluating stripped TS
const stripped = source
  .replace(/export interface[\s\S]*?\n\}/g, '')
  .replace(/export const MUZZTUNE_BOARDS:\s*MuzztuneBoard\[\]\s*=/, 'return ')
  .replace(/;\s*$/, ';');

const boards = new Function(stripped)();

let hasError = false;
for (const board of boards) {
  const grid = Array.from({ length: board.rows }, () => Array(board.cols).fill(null));
  const owners = Array.from({ length: board.rows }, () => Array(board.cols).fill(''));
  const startNums = new Map();

  for (const clue of board.clues) {
    if (!/^[A-Z]+$/.test(clue.answer)) {
      console.error(`[${board.id}] Invalid answer characters for ${clue.id}: "${clue.answer}"`);
      hasError = true;
      continue;
    }

    const startKey = `${clue.row},${clue.col}`;
    if (startNums.has(startKey) && startNums.get(startKey) !== clue.number) {
      console.error(
        `[${board.id}] Conflicting clue numbers at ${startKey}: ${startNums.get(startKey)} vs ${clue.number}`
      );
      hasError = true;
    }
    startNums.set(startKey, clue.number);

    for (let i = 0; i < clue.answer.length; i++) {
      const r = clue.direction === 'across' ? clue.row : clue.row + i;
      const c = clue.direction === 'across' ? clue.col + i : clue.col;
      if (r < 0 || r >= board.rows || c < 0 || c >= board.cols) {
        console.error(`[${board.id}] Clue ${clue.id} (${clue.answer}) goes out of bounds at (${r},${c})`);
        hasError = true;
        break;
      }
      const ch = clue.answer[i];
      if (grid[r][c] && grid[r][c] !== ch) {
        console.error(
          `[${board.id}] Conflict at (${r},${c}): existing '${grid[r][c]}' (${owners[r][c]}) vs '${ch}' (${clue.id})`
        );
        hasError = true;
      }
      grid[r][c] = ch;
      owners[r][c] = owners[r][c] ? `${owners[r][c]}+${clue.id}` : clue.id;
    }
  }

  // Verify every clue intersects at least one other clue
  for (const clue of board.clues) {
    let intersections = 0;
    for (let i = 0; i < clue.answer.length; i++) {
      const r = clue.direction === 'across' ? clue.row : clue.row + i;
      const c = clue.direction === 'across' ? clue.col + i : clue.col;
      if (owners[r][c].includes('+')) intersections++;
    }
    if (intersections === 0 && board.clues.length > 1) {
      console.error(`[${board.id}] Clue ${clue.id} (${clue.answer}) is disconnected (0 intersections)!`);
      hasError = true;
    }
  }

  // Verify reading-order sequential clue numbering
  const sortedStarts = Array.from(startNums.entries())
    .map(([k, num]) => {
      const [r, c] = k.split(',').map(Number);
      return { r, c, num };
    })
    .sort((a, b) => (a.r !== b.r ? a.r - b.r : a.c - b.c));

  sortedStarts.forEach((s, idx) => {
    const expected = idx + 1;
    if (s.num !== expected) {
      console.error(
        `[${board.id}] Clue number at (${s.r},${s.c}) is ${s.num}, expected ${expected} in reading order.`
      );
      hasError = true;
    }
  });

  // Check for accidental parallel merging (contiguous runs longer than clue answers)
  const expectedAcross = new Map();
  const expectedDown = new Map();
  for (const clue of board.clues) {
    if (clue.direction === 'across') expectedAcross.set(`${clue.row},${clue.col}`, clue.answer);
    else expectedDown.set(`${clue.row},${clue.col}`, clue.answer);
  }

  for (let r = 0; r < board.rows; r++) {
    let c = 0;
    while (c < board.cols) {
      if (!grid[r][c]) { c++; continue; }
      const startC = c;
      let word = '';
      while (c < board.cols && grid[r][c]) { word += grid[r][c]; c++; }
      if (word.length > 1 && expectedAcross.get(`${r},${startC}`) !== word) {
        console.error(`[${board.id}] Unexpected horizontal word "${word}" at (${r},${startC})`);
        hasError = true;
      }
    }
  }

  for (let c = 0; c < board.cols; c++) {
    let r = 0;
    while (r < board.rows) {
      if (!grid[r][c]) { r++; continue; }
      const startR = r;
      let word = '';
      while (r < board.rows && grid[r][c]) { word += grid[r][c]; r++; }
      if (word.length > 1 && expectedDown.get(`${startR},${c}`) !== word) {
        console.error(`[${board.id}] Unexpected vertical word "${word}" at (${startR},${c})`);
        hasError = true;
      }
    }
  }

  console.log(`\n=== ${board.title} (${board.rows}x${board.cols}, ${board.clues.length} clues) ===`);
  for (const row of grid) {
    console.log(row.map((ch) => (ch ? ch : '.')).join(' '));
  }
}

if (hasError) {
  console.error('\nCrossword verification FAILED.');
  process.exit(1);
} else {
  console.log('\nAll crossword boards verified with zero errors!');
}
