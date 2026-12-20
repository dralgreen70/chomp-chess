// ===== Kid Chess rules engine: variable board size (5x5 Gardner minichess, 8x8 standard) =====
// Squares are indexed sq = r*W + f, with rank r=0 at White's side.
const Engine = (() => {
  const DIRS = {
    n: [[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]],
    b: [[1,1],[1,-1],[-1,1],[-1,-1]],
    r: [[1,0],[-1,0],[0,1],[0,-1]],
  };
  DIRS.q = DIRS.b.concat(DIRS.r);
  DIRS.k = DIRS.q;
  const VAL = { p: 100, n: 300, b: 320, r: 500, q: 900, k: 0, x: 0 };
  let nextId = 1;

  const VARIANTS = {
    full: { W: 8, H: 8, castling: true, doublePush: true,
      back: ['r','n','b','q','k','b','n','r'] },
    mini: { W: 5, H: 5, castling: false, doublePush: false,
      back: ['r','n','b','q','k'] },
  };

  function newGame(variantName, opts = {}) {
    const v = VARIANTS[variantName];
    const W = v.W, H = v.H;
    const board = new Array(W * H).fill(null);
    const put = (f, r, t, c) => { board[r * W + f] = { t, c, id: nextId++ }; };
    for (let f = 0; f < W; f++) {
      put(f, 0, v.back[f], 'w'); put(f, 1, 'p', 'w');
      put(f, H - 1, v.back[f], 'b'); put(f, H - 2, 'p', 'b');
    }
    const g = { variant: variantName, W, H, cfg: v, board, turn: 'w',
      castle: { wK: v.castling, wQ: v.castling, bK: v.castling, bQ: v.castling },
      ep: -1, half: 0, history: [] };
    // Handicaps: remove pieces from one side (e.g. grown-up starts without the queen)
    if (opts.handicap && opts.handicapSide) {
      const side = opts.handicapSide, r = side === 'w' ? 0 : H - 1;
      for (let f = 0; f < W; f++) {
        const p = board[r * W + f];
        if (p && opts.handicap.includes(p.t)) {
          board[r * W + f] = null;
          if (p.t === 'r') { if (f === 0) g.castle[side + 'Q'] = false; else g.castle[side + 'K'] = false; }
        }
      }
    }
    return g;
  }

  // Lesson boards: any size, any pieces (t: p n b r q k, or x = rock; c: w b n), no castling or double steps.
  function setup(W, H, pieces, turn = 'w') {
    const cfg = { W, H, castling: false, doublePush: false };
    const board = new Array(W * H).fill(null);
    for (const [t, c, f, r] of pieces) board[r * W + f] = { t, c, id: nextId++ };
    return { variant: 'lesson', W, H, cfg, board, turn, castle: { wK: false, wQ: false, bK: false, bQ: false }, ep: -1, half: 0, history: [] };
  }

  // Build a game from a FEN string (8x8 only) – used for tests.
  function fromFEN(fen) {
    const [pos, turn, cas, ep] = fen.split(' ');
    const g = newGame('full');
    g.board.fill(null);
    const rows = pos.split('/');
    for (let i = 0; i < 8; i++) {
      let f = 0;
      for (const ch of rows[i]) {
        if (/\d/.test(ch)) f += +ch;
        else { g.board[(7 - i) * 8 + f] = { t: ch.toLowerCase(), c: ch === ch.toLowerCase() ? 'b' : 'w', id: nextId++ }; f++; }
      }
    }
    g.turn = turn;
    g.castle = { wK: cas.includes('K'), wQ: cas.includes('Q'), bK: cas.includes('k'), bQ: cas.includes('q') };
    g.ep = ep === '-' ? -1 : (+ep[1] - 1) * 8 + (ep.charCodeAt(0) - 97);
    return g;
  }

  const fileOf = (g, s) => s % g.W, rankOf = (g, s) => (s / g.W) | 0;
  const onB = (g, f, r) => f >= 0 && f < g.W && r >= 0 && r < g.H;
  const opp = c => (c === 'w' ? 'b' : 'w');

  function attacked(g, sq, by) {
    const { W, board } = g, f0 = sq % W, r0 = (sq / W) | 0;
    // pawns
    const pr = by === 'w' ? r0 - 1 : r0 + 1;
    for (const df of [-1, 1]) if (onB(g, f0 + df, pr)) {
      const p = board[pr * W + f0 + df]; if (p && p.c === by && p.t === 'p') return true;
    }
    for (const [df, dr] of DIRS.n) if (onB(g, f0 + df, r0 + dr)) {
      const p = board[(r0 + dr) * W + f0 + df]; if (p && p.c === by && p.t === 'n') return true;
    }
    for (const [df, dr] of DIRS.k) if (onB(g, f0 + df, r0 + dr)) {
      const p = board[(r0 + dr) * W + f0 + df]; if (p && p.c === by && p.t === 'k') return true;
    }
    for (const [df, dr] of DIRS.q) {
      const diag = df && dr;
      let f = f0 + df, r = r0 + dr;
      while (onB(g, f, r)) {
        const p = board[r * W + f];
        if (p) {
          if (p.c === by && (p.t === 'q' || (diag ? p.t === 'b' : p.t === 'r'))) return true;
          break;
        }
        f += df; r += dr;
      }
    }
    return false;
  }

  function kingSq(g, c) {
    for (let i = 0; i < g.board.length; i++) { const p = g.board[i]; if (p && p.t === 'k' && p.c === c) return i; }
    return -1;
  }
  function inCheck(g, c) { const k = kingSq(g, c); return k >= 0 && attacked(g, k, opp(c)); }

  function pseudo(g, c, onlyFrom = -1) {
    const { W, H, board } = g, out = [];
    const promoRank = c === 'w' ? H - 1 : 0;
    const add = (from, to, extra = {}) => {
      const piece = board[from];
      if (piece.t === 'p' && rankOf(g, to) === promoRank) {
        for (const pr of ['q', 'r', 'b', 'n']) out.push({ from, to, captured: board[to], promo: pr, ...extra });
      } else out.push({ from, to, captured: extra.epCap ? extra.epCap : board[to], ...extra });
    };
    for (let s = 0; s < board.length; s++) {
      if (onlyFrom >= 0 && s !== onlyFrom) continue;
      const p = board[s]; if (!p || p.c !== c) continue;
      const f0 = s % W, r0 = (s / W) | 0;
      if (p.t === 'p') {
        const d = c === 'w' ? 1 : -1, r1 = r0 + d;
        if (onB(g, f0, r1) && !board[r1 * W + f0]) {
          add(s, r1 * W + f0);
          const startR = c === 'w' ? 1 : H - 2;
          if (g.cfg.doublePush && r0 === startR && !board[(r0 + 2 * d) * W + f0]) add(s, (r0 + 2 * d) * W + f0, { dbl: true });
        }
        for (const df of [-1, 1]) if (onB(g, f0 + df, r1)) {
          const t = r1 * W + f0 + df, q = board[t];
          if (q && q.c !== c && q.t !== 'x') add(s, t);
          else if (t === g.ep) add(s, t, { ep: true, epCap: board[r0 * W + f0 + df] });
        }
      } else {
        const slide = p.t === 'b' || p.t === 'r' || p.t === 'q';
        for (const [df, dr] of DIRS[p.t]) {
          let f = f0 + df, r = r0 + dr;
          while (onB(g, f, r)) {
            const q = board[r * W + f];
            if (!q) add(s, r * W + f);
            else { if (q.c !== c && q.t !== 'x') add(s, r * W + f); break; }
            if (!slide) break;
            f += df; r += dr;
          }
        }
        if (p.t === 'k' && g.cfg.castling) {
          const R = c === 'w' ? 0 : 7, e = R * 8 + 4;
          if (s === e && !attacked(g, e, opp(c))) {
            if (g.castle[c + 'K'] && !board[e + 1] && !board[e + 2] && board[e + 3] && board[e + 3].t === 'r' && board[e + 3].c === c &&
              !attacked(g, e + 1, opp(c)) && !attacked(g, e + 2, opp(c))) out.push({ from: e, to: e + 2, castle: 'K', captured: null });
            if (g.castle[c + 'Q'] && !board[e - 1] && !board[e - 2] && !board[e - 3] && board[e - 4] && board[e - 4].t === 'r' && board[e - 4].c === c &&
              !attacked(g, e - 1, opp(c)) && !attacked(g, e - 2, opp(c))) out.push({ from: e, to: e - 2, castle: 'Q', captured: null });
          }
        }
      }
    }
    return out;
  }

  function make(g, m) {
    const { board, W } = g, piece = board[m.from], c = piece.c;
    const undo = { m, piece, captured: m.captured, castle: { ...g.castle }, ep: g.ep, half: g.half, promoFrom: null, capSq: m.to };
    if (m.ep) { undo.capSq = m.to + (c === 'w' ? -W : W); board[undo.capSq] = null; }
    board[m.to] = piece; board[m.from] = null;
    if (m.promo) { undo.promoFrom = piece.t; board[m.to] = { t: m.promo, c, id: piece.id }; }
    if (m.castle) {
      const R = c === 'w' ? 0 : 7;
      if (m.castle === 'K') { board[R * 8 + 5] = board[R * 8 + 7]; board[R * 8 + 7] = null; }
      else { board[R * 8 + 3] = board[R * 8 + 0]; board[R * 8 + 0] = null; }
    }
    if (g.cfg.castling) {
      if (piece.t === 'k') { g.castle[c + 'K'] = false; g.castle[c + 'Q'] = false; }
      for (const [sq, key] of [[0, 'wQ'], [7, 'wK'], [56, 'bQ'], [63, 'bK']]) if (m.from === sq || m.to === sq) g.castle[key] = false;
    }
    g.ep = m.dbl ? (m.from + m.to) / 2 : -1;
    g.half = piece.t === 'p' || m.captured ? 0 : g.half + 1;
    g.turn = opp(c);
    g.history.push(undo);
    return undo;
  }

  function unmake(g) {
    const u = g.history.pop(); if (!u) return null;
    const { board } = g, m = u.m;
    board[m.from] = u.piece; board[m.to] = null;
    if (u.captured) board[u.capSq] = u.captured;
    if (m.castle) {
      const R = u.piece.c === 'w' ? 0 : 7;
      if (m.castle === 'K') { board[R * 8 + 7] = board[R * 8 + 5]; board[R * 8 + 5] = null; }
      else { board[R * 8 + 0] = board[R * 8 + 3]; board[R * 8 + 3] = null; }
    }
    g.castle = u.castle; g.ep = u.ep; g.half = u.half; g.turn = u.piece.c;
    return u;
  }

  function legal(g, onlyFrom = -1) {
    const c = g.turn, out = [];
    for (const m of pseudo(g, c, onlyFrom)) {
      make(g, m);
      if (!inCheck(g, c)) out.push(m);
      unmake(g);
    }
    return out;
  }

  function insufficient(g) {
    const ps = g.board.filter(Boolean).filter(p => p.t !== 'k' && p.t !== 'x');
    if (ps.length === 0) return true;
    if (ps.length === 1 && (ps[0].t === 'n' || ps[0].t === 'b')) return true;
    return false;
  }

  function status(g) {
    const moves = legal(g), check = inCheck(g, g.turn);
    if (!moves.length) return check ? { over: true, result: 'mate', winner: opp(g.turn) } : { over: true, result: 'stalemate' };
    if (insufficient(g)) return { over: true, result: 'insufficient' };
    if (g.half >= 100) return { over: true, result: 'fifty' };
    return { over: false, check };
  }

  // ---- Simple evaluation + search for the Gentle Bot and Hint ----
  function evaluate(g, c) {
    let s = 0;
    const { W, H } = g, cf = (W - 1) / 2, cr = (H - 1) / 2;
    for (let i = 0; i < g.board.length; i++) {
      const p = g.board[i]; if (!p || p.t === 'x') continue;
      const f = i % W, r = (i / W) | 0;
      let v = VAL[p.t];
      if (p.t !== 'k') v += 12 - 4 * (Math.abs(f - cf) + Math.abs(r - cr)) * (p.t === 'n' || p.t === 'b' ? 1.2 : 0.6);
      if (p.t === 'p') v += 6 * (p.c === 'w' ? r : H - 1 - r);
      s += p.c === c ? v : -v;
    }
    return s;
  }

  function order(ms) {
    return ms.sort((a, b) => (b.captured ? VAL[b.captured.t] * 10 : 0) + (b.promo === 'q' ? 800 : 0)
      - (a.captured ? VAL[a.captured.t] * 10 : 0) - (a.promo === 'q' ? 800 : 0));
  }

  function search(g, depth, alpha, beta, ply) {
    const moves = legal(g);
    if (!moves.length) return inCheck(g, g.turn) ? -100000 + ply : 0;
    if (depth <= 0) return quies(g, alpha, beta, 3);
    for (const m of order(moves)) {
      if (m.promo && m.promo !== 'q') continue;
      make(g, m);
      const v = -search(g, depth - 1, -beta, -alpha, ply + 1);
      unmake(g);
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  }
  function quies(g, alpha, beta, left) {
    const stand = evaluate(g, g.turn);
    if (stand >= beta || left <= 0) return stand;
    if (stand > alpha) alpha = stand;
    for (const m of order(pseudo(g, g.turn).filter(m => m.captured))) {
      if (m.captured.t === 'k') return 100000;
      make(g, m);
      if (inCheck(g, opp(g.turn))) { unmake(g); continue; }
      const v = -quies(g, -beta, -alpha, left - 1);
      unmake(g);
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  }

  // Returns scored root moves (best first). noise adds randomness for gentle play.
  function rootScores(g, depth, noise = 0) {
    const scored = [];
    for (const m of order(legal(g))) {
      if (m.promo && m.promo !== 'q') continue;
      make(g, m);
      const v = -search(g, depth - 1, -1e9, 1e9, 1);
      unmake(g);
      scored.push({ m, v, n: v + (Math.random() * 2 - 1) * noise });
    }
    return scored.sort((a, b) => b.n - a.n);
  }

  // Gentle Bot levels 1-4
  function botMove(g, level) {
    const moves = legal(g).filter(m => !m.promo || m.promo === 'q');
    if (!moves.length) return null;
    const rnd = a => a[(Math.random() * a.length) | 0];
    if (level === 1) {
      // Very soft: mostly random, rarely captures, never plays a mate-in-one, sometimes walks into captures.
      const safeMate = moves.filter(m => { make(g, m); const mate = !legal(g).length && inCheck(g, g.turn); unmake(g); return !mate; });
      const pool = safeMate.length ? safeMate : moves;
      const quiet = pool.filter(m => !m.captured);
      if (quiet.length && Math.random() < 0.75) {
        // prefer moves that leave a piece hanging so the kid gets fun captures
        const gifts = quiet.filter(m => { make(g, m); const hang = attacked(g, m.to, g.turn); unmake(g); return hang && g.board[m.from].t !== 'k'; });
        if (gifts.length && Math.random() < 0.45) return rnd(gifts);
        return rnd(quiet);
      }
      return rnd(pool);
    }
    if (level === 2) return rootScores(g, 1, 260)[0].m;   // greedy-ish, lots of wobble
    if (level === 3) return rootScores(g, 2, 70)[0].m;    // sees simple threats
    return rootScores(g, 3, 12)[0].m;                     // real beginner tactics
  }
  function hint(g) { const s = rootScores(g, g.variant === 'mini' ? 3 : 2, 0); return s.length ? s[0].m : null; }

  function perft(g, d) {
    if (d === 0) return 1;
    let n = 0;
    for (const m of legal(g)) { make(g, m); n += perft(g, d - 1); unmake(g); }
    return n;
  }

  return { newGame, setup, fromFEN, scoreMoves: (g, depth) => rootScores(g, depth, 0), legal, make, unmake, status, inCheck, attacked, kingSq, botMove, hint, perft, opp, VAL };
})();
if (typeof module !== 'undefined') module.exports = Engine;
