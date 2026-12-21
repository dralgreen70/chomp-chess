// Re-proves the fixed King & Pawn Race positions used by the mini-game (src/minis.js) are winnable.
const fs = require('fs'), path = require('path');
const E = require('../src/engine.js'), Q = require('../src/quest.js');
const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'minis.js'), 'utf8');
const RACE = new Function(src.slice(src.indexOf('const RACE = '), src.indexOf('};', src.indexOf('const RACE = ')) + 2) + '\nreturn RACE;')();
let bad = 0;
for (const [kind, goal] of [['catch', 'chompAll'], ['promote', 'promote']]) for (const map of RACE[kind]) {
  const P = Q.parse(map), g = E.setup(P.W, P.H, P.pieces);
  if (!Q.winningMove(E, g, goal, 11)) { bad++; console.log('FAIL', kind, map.join('/'), 'has no forced win'); }
}
// Hungry Rook / Hungry Queen: boards are random, so generate many from fixed seeds and make sure a kid who
// only ever presses Hint clears every one (the hint must search as deep as the generator does).
function mulberry32(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const learn = fs.readFileSync(path.join(__dirname, '..', 'src', 'learn.js'), 'utf8');
const hintSrc = learn.slice(learn.indexOf("else if (st.type === 'hungry') {"), learn.indexOf('}', learn.indexOf("m = sol && sol[0];", learn.indexOf("else if (st.type === 'hungry') {"))) + 1);
const hungryHint = new Function('Engine', 'Quest', 'G', 'st', 'let m = null;\n' + hintSrc.replace(/^else /, '') + '\nreturn m;');
const gen = new Function('Engine', 'Quest', src.slice(0, src.indexOf('// Knight Hop')) + '\nreturn genHungry;')(E, Q);
const realRandom = Math.random;
let boards = 0;
for (const piece of ['r', 'q']) for (const round of [1, 2, 3]) for (let seed = 1; seed <= 6; seed++) {
  Math.random = mulberry32(seed * 100 + round);
  const st = gen(piece, round); Math.random = realRandom;
  if (!st) { bad++; console.log('FAIL hungry', piece, round, seed, 'no board generated'); continue; }
  boards++;
  const P = Q.parse(st.map), g = E.setup(P.W, P.H, P.pieces);
  let moves = 0;
  while (g.board.some(p => p && p.c === 'b') && moves < 40) {
    const m = hungryHint(E, Q, g, st);
    if (!m) { bad++; console.log('FAIL hungry', piece, round, seed, 'Hint found nothing with', g.board.filter(p => p && p.c === 'b').length, 'monsters left:', st.map.join('/')); break; }
    E.make(g, m); g.turn = 'w'; moves++;
  }
}
console.log(bad ? `${bad} MINI-GAME FAILURES` : `MINI-GAMES OK (${RACE.catch.length + RACE.promote.length} race positions proven, ${boards} Hungry boards cleared by Hint)`);
process.exitCode = bad ? 1 : 0;
