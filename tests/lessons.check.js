// Verifies every lesson step and writes lessons.json with computed par moves.
const E = require('../src/engine.js'), Q = require('../src/quest.js'), UNITS = require('../src/lessons.js');
const fs = require('fs');
// Deterministic randomness: the bot (level 1 picks, level 4 noise) and the squeeze coach's tie-break
// draw from Math.random, so battles are replayed from fixed seeds instead of the live generator.
function mulberry32(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const realRandom = Math.random;
const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1);
let bad = 0;
const fail = (id, msg) => { bad++; console.log('  FAIL', id, msg); };
for (const u of UNITS) for (const L of u.lessons) {
  L.steps.forEach((st, i) => {
    const id = `${L.id}#${i + 1} ${st.type}`;
    const P = st.map ? Q.parse(st.map) : { W: 8, H: 8, pieces: [], items: {} };
    if (st.map && (P.W !== P.H || st.map.some(r => r.length !== P.W))) return fail(id, 'map not square');
    const g = st.fen ? E.fromFEN(st.fen) : st.start ? E.newGame('full') : E.setup(P.W, P.H, P.pieces);
    const whites = g.board.map((p, s) => p && p.c === 'w' ? s : -1).filter(s => s >= 0);
    let info = '';
    switch (st.type) {
      case 'intro': if (E.legal(g).length < 1) fail(id, 'no moves'); break;
      case 'collect': case 'chomp': {
        const items = Object.keys(P.items).map(Number);
        const caps = st.type === 'chomp' ? (st.need || Q.monsters(g)) : st.chomp ? Q.monsters(g) : 0;
        const sol = Q.solve(E, g, items, caps, 10);
        if (!sol) fail(id, 'unsolvable'); else { st.par = sol.length; info = 'par ' + sol.length; }
        break;
      }
      case 'quiz': {
        if (whites.length !== 1) fail(id, 'quiz needs exactly one piece');
        const ans = [...new Set(E.legal(g, whites[0]).map(m => m.to))];
        info = 'answers ' + ans.length; break;
      }
      case 'pick': {
        const tgt = g.board.findIndex(p => p && p.c === 'b');
        const good = whites.filter(s => E.legal(g, s).some(m => m.to === tgt));
        if (!good.length || good.length === whites.length) fail(id, 'pick needs right and wrong pieces');
        info = `right ${good.length}/${whites.length}`; break;
      }
      case 'check': case 'mate': {
        let n = 0, any = 0;
        for (const m of E.legal(g)) { E.make(g, m); const st2 = E.status(g); if (st.type === 'mate' ? st2.result === 'mate' : E.inCheck(g, 'b')) n++; any++; E.unmake(g); }
        if (!n) fail(id, 'no solution'); info = `${n} of ${any} moves win`;
        if (E.inCheck(g, 'w') || E.inCheck(g, 'b')) fail(id, 'already in check');
        break;
      }
      case 'escape': if (!E.inCheck(g, 'w')) fail(id, 'not in check'); info = E.legal(g).length + ' escapes'; break;
      case 'safe': {
        const threatened = whites.filter(s => E.attacked(g, s, 'b'));
        if (threatened.length !== 1) fail(id, 'needs exactly one threatened piece');
        let ok = 0; for (const m of E.legal(g, threatened[0])) { E.make(g, m); if (!E.attacked(g, m.to, 'b')) ok++; E.unmake(g); }
        if (!ok) fail(id, 'no safe square'); info = ok + ' safe squares'; break;
      }
      case 'safecap': {
        let ok = 0, unsafe = 0;
        for (const m of E.legal(g)) if (m.captured) { E.make(g, m); if (E.attacked(g, m.to, 'b')) unsafe++; else ok++; E.unmake(g); }
        if (!ok || !unsafe) fail(id, `safe ${ok} unsafe ${unsafe}`); info = `safe ${ok}, trap ${unsafe}`; break;
      }
      case 'battle': {
        if (st.goal === 'mate' && st.map) {
          // the kid follows the Hint button exactly as the app computes it
          const kidHint = b => Q.mateIn(E, b, 1)[0] || (b.board.filter(Boolean).length <= 5 && Q.mateIn(E, b, 2)[0]) || (Q.loneKing(b) ? Q.squeezeHint(E, b) : E.hint(b));
          const lost = [];
          let plies = 0;
          for (const seed of SEEDS) {
            Math.random = mulberry32(seed);
            const b = E.setup(P.W, P.H, P.pieces); let res = 'unfinished', ply = 0;
            for (; ply < 120; ply++) {
              const s2 = E.status(b); if (s2.over) { res = s2.result + (s2.winner ? ' ' + s2.winner : ''); break; }
              E.make(b, b.turn === 'w' ? kidHint(b) : E.botMove(b, st.level));
            }
            plies = Math.max(plies, ply);
            if (res !== 'mate w') lost.push(`seed ${seed}: ${res}`);
          }
          Math.random = realRandom;
          info = `hint-following kid wins ${SEEDS.length - lost.length}/${SEEDS.length} seeds (longest ${plies} plies)`;
          if (lost.length) fail(id, 'following hints does not win: ' + lost.join(', '));
          break;
        }
        if (st.goal !== 'chompAll') { info = 'real game vs level ' + st.level; break; }
        const t0 = Date.now(), m = Q.winningMove(E, g, st.goal, 13);
        if (!m) fail(id, 'no forced win in 13 plies'); else info = `forced win found in ${Date.now() - t0} ms`;
        break;
      }
      case 'line': {
        let kid = 0;
        for (const ply of st.line) {
          if (ply.bot) {
            const m = ply.bot === '*' ? (E.scoreMoves(g, 2)[0] || {}).m : Q.findMove(E, g, ply.bot);
            if (!m) { fail(id, 'bot move not legal: ' + ply.bot); break; }
            E.make(g, m); continue;
          }
          kid++;
          for (const ok of ply.ok) {
            const m = Q.findMove(E, g, ok);
            if (!m) { fail(id, 'kid move not legal: ' + ok); continue; }
            E.make(g, m);
            if (Q.mateIn(E, g, 1).length) fail(id, `after ${ok} the monsters have a checkmate`);
            E.unmake(g);
          }
          const m0 = Q.findMove(E, g, ply.ok[0]); if (!m0) break;
          E.make(g, m0);
        }
        info = `${kid} kid move${kid > 1 ? 's' : ''}` + (E.status(g).result === 'mate' ? ', ends in checkmate' : '');
        break;
      }
      case 'best': {
        const sc = E.scoreMoves(g, st.depth || 3), best = sc[0].v;
        const ok = sc.filter(x => x.v >= best - 60), rest = sc.filter(x => x.v < best - 60);
        const gap = rest.length ? best - rest[0].v : 999;
        if (gap < 150) fail(id, `best move not clearly best (gap ${gap.toFixed(0)})`);
        info = `best ${ok.map(x => Q.moveStr(g, x.m)).join('/')} gap ${gap.toFixed(0)}`;
        if ((st.plies || 1) > 1) {
          E.make(g, ok[0].m); const r = E.scoreMoves(g, 2)[0]; if (r) E.make(g, r.m);
          const sc2 = E.scoreMoves(g, 3); if (!sc2.length) fail(id, 'no follow-up');
          else { const m2 = sc2[0].m; info += ` → ${Q.moveStr(g, r.m)} → ${Q.moveStr(g, m2)}${m2.captured ? ' x' + m2.captured.t : ''}`; if (!m2.captured) fail(id, 'follow-up is not a capture'); }
        }
        break;
      }
      case 'mate2': {
        if (Q.mateIn(E, g, 1).length) fail(id, 'already a mate in one');
        const ms = Q.mateIn(E, g, 2); if (!ms.length) fail(id, 'no mate in two');
        info = 'keys ' + ms.map(m => Q.moveStr(g, m)).join(' '); break;
      }
      case 'guard': {
        const t = Q.sqIndex(g, st.target), p = g.board[t];
        if (!p || p.c !== 'w') { fail(id, 'target is not a kid piece'); break; }
        if (!E.attacked(g, t, 'b') || E.attacked(g, t, 'w')) fail(id, 'target must start attacked and unguarded');
        let ok = 0, no = 0;
        for (const m of E.legal(g)) { if (m.from === t) continue; E.make(g, m); (E.attacked(g, t, 'w') || !E.attacked(g, t, 'b')) ? ok++ : no++; E.unmake(g); }
        if (!ok || !no) fail(id, `needs right and wrong moves (right ${ok}, wrong ${no})`);
        info = `${ok} guarding moves, ${no} others`; break;
      }
      case 'trade': {
        const t = Q.sqIndex(g, st.target), p = g.board[t];
        if (!p || p.c !== 'b') { fail(id, 'target is not a monster'); break; }
        const caps = E.legal(g).filter(m => m.to === t), sees = caps.map(m => Q.see(E, g, m));
        if (!caps.length) fail(id, 'nothing can capture the target');
        const anyGood = sees.some(v => v > 0);
        if (anyGood !== !!st.good) fail(id, `good should be ${anyGood}`);
        if (sees.some(v => v === 0)) fail(id, 'an even trade is confusing here');
        info = `swords ${Q.attackers(E, g, t, 'w')} shields ${Q.attackers(E, g, t, 'b')} captures ${caps.map((m, i) => Q.moveStr(g, m) + ':' + sees[i]).join(' ')}`;
        break;
      }
      default: fail(id, 'unknown type');
    }
    console.log(id.padEnd(26), info);
  });
}

console.log(bad ? `${bad} PROBLEMS` : 'ALL LESSONS OK'); process.exitCode = bad ? 1 : 0;
