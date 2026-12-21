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
console.log(bad ? `${bad} MINI-GAME FAILURES` : `MINI-GAMES OK (${RACE.catch.length + RACE.promote.length} race positions proven)`);
process.exitCode = bad ? 1 : 0;
