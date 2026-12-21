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

  // Hungry piece: fewest moves to eat every monster without ever landing where a monster could chomp back
  function solveSafe(E, g, maxD = 10) {
    const path = [];
    const dfs = depth => {
      const left = monsters(g);
      if (!left) return true;
      if (depth < left) return false;
      for (const m of E.legal(g)) {
        if (m.promo && m.promo !== 'q') continue;
        E.make(g, m); g.turn = 'w';
        if (E.attacked(g, m.to, 'b')) { E.unmake(g); continue; }
        path.push(m);
        if (dfs(depth - 1)) { E.unmake(g); return true; }
        path.pop(); E.unmake(g);
      }
      return false;
    };
    for (let d = 0; d <= maxD; d++) if (dfs(d)) return path.slice();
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
    if (goal === 'promote') { // kid's pawn must reach the end; losing every pawn loses
      if (m && m.promo && g.board[m.to].c === 'w') return 'w';
      if (!g.board.some(p => p && p.c === 'w' && p.t === 'p')) return 'b';
      return null;
    }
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
  // Move names like e2e4 / e7e8q, for opening lines
  const sqName = (g, s) => 'abcdefgh'[s % g.W] + (((s / g.W) | 0) + 1);
  const moveStr = (g, m) => sqName(g, m.from) + sqName(g, m.to) + (m.promo || '');
  const findMove = (E, g, str) => E.legal(g).find(m => moveStr(g, m) === str);
  // First moves that force checkmate within n moves of the side to move
  function mateIn(E, g, n) {
    const forced = k => { for (const m of E.legal(g)) { if (m.promo && m.promo !== 'q') continue; E.make(g, m); const ok = allLose(k); E.unmake(g); if (ok) return true; } return false; };
    const allLose = k => { // opponent to move
      const ms = E.legal(g);
      if (!ms.length) return E.inCheck(g, g.turn);
      if (k <= 1) return false;
      for (const m of ms) { E.make(g, m); const ok = forced(k - 1); E.unmake(g); if (!ok) return false; }
      return true;
    };
    const out = [];
    for (const m of E.legal(g)) { if (m.promo && m.promo !== 'q') continue; E.make(g, m); if (allLose(n)) out.push(m); E.unmake(g); }
    return out;
  }
  // Is the monster king all alone? (the squeeze coach is only for that)
  const loneKing = g => g.board.filter(p => p && p.c === 'b').length === 1;
  // Endgame coach for king + queen/rook(s) vs king: take away the king's squares, push it to the edge,
  // bring your king closer; never stalemate, never leave a piece hanging.
  function squeezeHint(E, g) {
    const W = g.W, H = g.H, fr = s => [s % W, (s / W) | 0];
    const box = () => { // squares the monster king could walk to without stepping where it can be chomped
      const ks = E.kingSq(g, 'b'), seen = new Set([ks]), todo = [ks];
      while (todo.length) {
        const [f, r] = fr(todo.pop());
        for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) {
          const nf = f + df, nr = r + dr, s = nr * W + nf;
          if ((df || dr) && nf >= 0 && nf < W && nr >= 0 && nr < H && !seen.has(s) && !E.attacked(g, s, 'w')) { seen.add(s); todo.push(s); }
        }
      }
      return seen.size;
    };
    const squeeze = () => { // higher is better for us: small box, king on the edge, our king close
      const bk = fr(E.kingSq(g, 'b')), wk = fr(E.kingSq(g, 'w'));
      const edge = Math.min(bk[0], W - 1 - bk[0]) + Math.min(bk[1], H - 1 - bk[1]);
      const dist = Math.max(Math.abs(bk[0] - wk[0]), Math.abs(bk[1] - wk[1]));
      return -60 * box() - 10 * edge - 8 * dist;
    };
    const last = g.history.length >= 2 ? g.history[g.history.length - 2].m : null; // our previous move
    let best = null, bestV = -1e9;
    for (const m of E.legal(g)) {
      if (m.promo && m.promo !== 'q') continue;
      E.make(g, m);
      const replies = E.legal(g);
      let v;
      if (!replies.length) v = E.inCheck(g, 'b') ? 1e6 : -1e6; // checkmate, or a stalemate tie
      else if (g.board[m.to].t !== 'k' && E.attacked(g, m.to, 'b') && !E.attacked(g, m.to, 'w')) v = -5e5; // never hang the piece
      else {
        v = 1e9; // assume the monster king answers as well as it can
        for (const r of replies) { E.make(g, r); v = Math.min(v, squeeze()); E.unmake(g); }
        if (last && m.from === last.to && m.to === last.from) v -= 200; // no shuffling back and forth
        v += Math.random(); // tie-break
      }
      E.unmake(g);
      if (v > bestV) { bestV = v; best = m; }
    }
    return best;
  }
  // How many pieces of color c could capture on sq (attackers of an enemy, or guards of a friend)
  function attackers(E, g, sq, c) {
    const orig = g.board[sq], turn = g.turn, ep = g.ep;
    g.board[sq] = { t: 'p', c: c === 'w' ? 'b' : 'w', id: -1 }; g.turn = c; g.ep = -1;
    const n = new Set(E.legal(g).filter(m => m.to === sq).map(m => m.from)).size;
    g.board[sq] = orig; g.turn = turn; g.ep = ep; return n;
  }
  // Static exchange: what the capture m wins once both sides trade off on that square with their smallest pieces
  function see(E, g, m) {
    const val = p => (p ? E.VAL[p.t] || 0 : 0), gains = [val(m.captured)];
    E.make(g, m); let made = 1;
    for (;;) {
      const caps = E.legal(g).filter(x => x.to === m.to && (!x.promo || x.promo === 'q'));
      if (!caps.length) break;
      caps.sort((a, b) => val(g.board[a.from]) - val(g.board[b.from]));
      gains.push(val(g.board[m.to])); E.make(g, caps[0]); made++;
    }
    for (let k = 0; k < made; k++) E.unmake(g);
    let score = 0;
    for (let i = gains.length - 1; i >= 1; i--) score = Math.max(0, gains[i] - score);
    return gains[0] - score;
  }
  const sqIndex = (g, name) => (name.charCodeAt(0) - 97) + (parseInt(name.slice(1), 10) - 1) * g.W;
  return { parse, monsters, solve, solveSafe, loneKing, zone, battleWinner, winningMove, sqName, moveStr, findMove, mateIn, squeezeHint, attackers, see, sqIndex };
})();
if (typeof module !== 'undefined') module.exports = Quest;
