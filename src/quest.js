// ===== Lesson helpers shared by the page and the build-time checker =====
// A map is rows of text, top row first: K Q R B N P = kid's pieces, k q r b n p = monsters,
// # = rock, * = star, F = flag, . = empty.
const Quest = (() => {
  function parse(map) {
    const H = map.length, W = map[0].length, pieces = [], items = {};
    map.forEach((row, i) => {
      const r = H - 1 - i;
      [...row].forEach((ch, f) => {
        const sq = r * W + f;
        if (ch === '*') items[sq] = 'star';
        else if (ch === 'F') items[sq] = 'flag';
        else if (ch === '#') pieces.push(['x', 'n', f, r]);
        else if (/[KQRBNP]/.test(ch)) pieces.push([ch.toLowerCase(), 'w', f, r]);
        else if (/[kqrbnp]/.test(ch)) pieces.push([ch, 'b', f, r]);
      });
    });
    return { W, H, pieces, items };
  }
  const monsters = g => g.board.reduce((n, p) => n + (p && p.c === 'b' ? 1 : 0), 0);

  // Fewest moves to land on every star/flag and make the required captures (enemies never move).
  // Returns the list of moves, or null if not solvable within maxD.
  function solve(E, g, itemSqs, capsNeeded, maxD = 9) {
    const path = [];
    function dfs(depth, left, caps) {
      if (!left.size && caps <= 0) return true;
      if (depth < left.size + Math.max(0, caps)) return false;
      for (const m of E.legal(g)) {
        if (m.promo && m.promo !== 'q') continue;
        E.make(g, m); g.turn = 'w';
        const hit = left.has(m.to);
        if (hit) left.delete(m.to);
        path.push(m);
        const ok = dfs(depth - 1, left, caps - (m.captured ? 1 : 0));
        if (ok) { E.unmake(g); return true; }
        path.pop(); if (hit) left.add(m.to);
        E.unmake(g);
      }
      return false;
    }
    for (let d = 0; d <= maxD; d++) if (dfs(d, new Set(itemSqs), capsNeeded)) return path.slice();
    return null;
  }

  // Squares any monster attacks (for the red Chomp Zone in lessons)
  function zone(E, g) {
    const out = new Set();
    for (let s = 0; s < g.board.length; s++) {
      const p = g.board[s];
      if (p && p.c === 'w') continue;
      if (E.attacked(g, s, 'b')) out.add(s);
    }
    return out;
  }
  // Boss-battle rules: did someone just win? 'w' | 'b' | null
  function battleWinner(E, g, goal, m) {
    if (goal === 'race') return m && m.promo ? g.board[m.to].c : null;
    if (goal === 'chompAll') {
      if (!monsters(g)) return 'w';
      if (m && m.promo && g.board[m.to].c === 'b') return 'b';
      if (!g.board.some(p => p && p.c === 'w')) return 'b';
      return null;
    }
    return null;
  }
  // Exact search: a move for White that forces a win within `plies` (side with no moves passes).
  function winningMove(E, g, goal, plies) {
    function win(depth) { // white to move: can white force a win?
      if (depth <= 0) return null;
      const ms = E.legal(g).filter(m => !m.promo || m.promo === 'q');
      if (!ms.length) { g.turn = 'b'; const r = lose(depth - 1); g.turn = 'w'; return r; }
      for (const m of ms) {
        E.make(g, m); const w = battleWinner(E, g, goal, m);
        const ok = w === 'w' || (w === null && depth > 1 && lose(depth - 1));
        E.unmake(g); if (ok) return m;
      }
      return null;
    }
    function lose(depth) { // black to move: does every black move still lose?
      const ms = E.legal(g).filter(m => !m.promo || m.promo === 'q');
      if (depth <= 0) return false;
      if (!ms.length) { g.turn = 'w'; const r = !!win(depth - 1); g.turn = 'b'; return r; }
      for (const m of ms) {
        E.make(g, m); const w = battleWinner(E, g, goal, m);
        const ok = w === 'w' || (w === null && depth > 1 && !!win(depth - 1));
        E.unmake(g); if (!ok) return false;
      }
      return true;
    }
    for (let d = 1; d <= plies; d += 2) { const m = win(d); if (m) return m; }
    return null;
  }
  return { parse, monsters, solve, zone, battleWinner, winningMove };
})();
if (typeof module !== 'undefined') module.exports = Quest;
