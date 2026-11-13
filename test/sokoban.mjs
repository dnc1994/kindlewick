// Verifies every Sliding Temple room is solvable. node test/sokoban.mjs
import fs from 'fs';
const src = fs.readFileSync(new URL('../src/47-dungeons.js', import.meta.url), 'utf8');
const TEMPLE = eval(src.match(/const TEMPLE = (\[[\s\S]*?\n\]);/)[1]);
let bad = 0;
TEMPLE.forEach((L, li) => {
  const free = (x, y) => x >= 0 && y >= 0 && x < 9 && y < 7 && L[y][x] !== '#' && !(x === 0 && y === 0);
  const blocks = [], plates = [];
  for (let y = 0; y < 7; y++) for (let x = 0; x < 9; x++) { if (L[y][x] === 'B') blocks.push(y * 9 + x); if (L[y][x] === 'P') plates.push(y * 9 + x); }
  const key = (p, b) => p + '|' + [...b].sort((a, c) => a - c).join(',');
  const start = [3 * 9 + 0, blocks], q = [[...start, 0]], seen = new Set([key(...start)]); let ans = -1;
  for (let h = 0; h < q.length && ans < 0; h++) {
    const [p, b, d] = q[h]; if (plates.every(pl => b.includes(pl))) { ans = d; break; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = p % 9 + dx, y = (p / 9 | 0) + dy; if (!free(x, y)) continue; const n = y * 9 + x; let nb = b, nd = d;
      if (b.includes(n)) { const bx = x + dx, by = y + dy; if (!free(bx, by) || b.includes(by * 9 + bx)) continue; nb = b.map(v => v === n ? by * 9 + bx : v); nd++; }
      const k = key(n, nb); if (!seen.has(k)) { seen.add(k); q.push([n, nb, nd]); }
    }
  }
  console.log('room', li, ans < 0 ? 'UNSOLVABLE' : 'solvable, pushes<=' + ans, 'entry/exit free:', free(0, 3) && free(8, 3)); if (ans < 0) bad++;
});
process.exit(bad ? 1 : 0);
