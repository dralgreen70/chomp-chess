// Rules engine checks: perft move counts from well-known positions, plus quick bot sanity games.
const E = require('../src/engine.js');
const cases = [
  ['start position', null, [20, 400, 8902]],
  ['Kiwipete (castling, en passant, promotion)', 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -', [48, 2039]],
  ['position 3', '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -', [14, 191, 2812]],
  ['position 4', 'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq -', [6, 264, 9467]],
  ['position 5', 'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ -', [44, 1486]],
];
let bad = 0;
for (const [name, fen, exp] of cases) exp.forEach((e, i) => {
  const n = E.perft(fen ? E.fromFEN(fen) : E.newGame('full'), i + 1);
  if (n !== e) { bad++; console.log(`FAIL ${name} depth ${i + 1}: ${n}, expected ${e}`); }
});
const mini = E.newGame('mini');
if (E.perft(mini, 1) !== 7) { bad++; console.log('FAIL 5x5 start should have 7 moves'); }
const rock = E.setup(3, 3, [['r', 'w', 0, 0], ['x', 'n', 0, 1], ['p', 'b', 2, 0]]);
if (E.legal(rock).map(m => m.to).sort().join() !== '1,2') { bad++; console.log('FAIL rocks should block and never be captured'); }
for (const lv of [1, 2, 3, 4]) {
  const g = E.newGame('mini');
  for (let ply = 0; ply < 60 && !E.status(g).over; ply++) E.make(g, E.botMove(g, lv));
}
console.log(bad ? `${bad} ENGINE FAILURES` : 'ENGINE OK');
process.exitCode = bad ? 1 : 0;
