const E = require('../../src/engine.js'), Q = require('../../src/quest.js'), U = require('../../src/lessons.js');
const out = [];
for (const u of U) for (const l of u.lessons) out.push({ id: l.id, steps: l.steps.map(st => {
  const P = st.map ? Q.parse(st.map) : { W: 8, H: 8, pieces: [], items: {} }, g = st.fen ? E.fromFEN(st.fen) : st.start ? E.newGame('full') : E.setup(P.W, P.H, P.pieces);
  const whites = g.board.map((p, s) => p && p.c === 'w' ? s : -1).filter(s => s >= 0);
  const good = test => { for (const m of E.legal(g)) { const mv = g.board[m.from]; E.make(g, m); const ok = test(m, mv); E.unmake(g); if (ok) return [m.from, m.to]; } };
  switch (st.type) {
    case 'intro': return { t: 'intro', n: st.moves };
    case 'collect': case 'chomp': { const caps = st.type === 'chomp' ? (st.need || Q.monsters(g)) : st.chomp ? Q.monsters(g) : 0; return { t: 'moves', moves: Q.solve(E, g, Object.keys(P.items).map(Number), caps, 10).map(m => [m.from, m.to]) }; }
    case 'quiz': return { t: 'quiz', sq: [...new Set(E.legal(g, whites[0]).map(m => m.to))] };
    case 'pick': { const tgt = g.board.findIndex(p => p && p.c === 'b'); return { t: 'pick', sq: whites.find(s => E.legal(g, s).some(m => m.to === tgt)) }; }
    case 'check': return { t: 'moves', moves: [good(() => E.inCheck(g, 'b'))] };
    case 'mate': return { t: 'moves', moves: [good(() => E.status(g).result === 'mate')] };
    case 'escape': return { t: 'moves', moves: [good(() => true)] };
    case 'safe': { const th = whites.find(s => E.attacked(g, s, 'b')); return { t: 'moves', moves: [good(m => m.from === th && !E.attacked(g, m.to, 'b'))] }; }
    case 'safecap': return { t: 'moves', moves: [good(m => m.captured && !E.attacked(g, m.to, 'b'))] };
    case 'battle': case 'line': case 'best': case 'mate2': return { t: 'battle' };
    case 'guard': { const t = Q.sqIndex(g, st.target); return { t: 'moves', moves: [good((m) => m.from !== t && (E.attacked(g, t, 'w') || !E.attacked(g, t, 'b')))] }; }
    case 'trade': { const t = Q.sqIndex(g, st.target), m = E.legal(g).find(x => x.to === t && Q.see(E, g, x) > 0); return m ? { t: 'moves', moves: [[m.from, m.to]] } : { t: 'skip' }; }
  }
}) });
require('fs').writeFileSync(__dirname + '/solutions.json', JSON.stringify(out));
console.log(out.length, 'lessons,', out.reduce((a, l) => a + l.steps.length, 0), 'steps');
