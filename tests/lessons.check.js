// Verifies every lesson step and writes lessons.json with computed par moves.
const E = require('../src/engine.js'), Q = require('../src/quest.js'), UNITS = require('../src/lessons.js');
const fs = require('fs');
let bad = 0;
const fail = (id, msg) => { bad++; console.log('  FAIL', id, msg); };
for (const u of UNITS) for (const L of u.lessons) {
  L.steps.forEach((st, i) => {
    const id = `${L.id}#${i + 1} ${st.type}`;
    const P = Q.parse(st.map);
    if (P.W !== P.H || st.map.some(r => r.length !== P.W)) return fail(id, 'map not square');
    const g = E.setup(P.W, P.H, P.pieces);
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
        if (st.goal !== 'chompAll') { info = 'real game vs level ' + st.level; break; }
        const t0 = Date.now(), m = Q.winningMove(E, g, st.goal, 13);
        if (!m) fail(id, 'no forced win in 13 plies'); else info = `forced win found in ${Date.now() - t0} ms`;
        break;
      }
      default: fail(id, 'unknown type');
    }
    console.log(id.padEnd(26), info);
  });
}

console.log(bad ? `${bad} PROBLEMS` : 'ALL LESSONS OK'); process.exitCode = bad ? 1 : 0;
