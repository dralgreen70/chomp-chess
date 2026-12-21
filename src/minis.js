// ====================== MINI-GAMES & STORY TIME ======================
const rnd = n => Math.floor(Math.random() * n);
const toMap = (W, H, pcs, items = {}) => {
  const b = Array.from({ length: H }, () => Array(W).fill('.'));
  for (const s in items) b[H - 1 - ((s / W) | 0)][s % W] = items[s] === 'flag' ? 'F' : '*';
  for (const [t, c, f, r] of pcs) b[H - 1 - r][f] = t === 'x' ? '#' : c === 'w' ? t.toUpperCase() : t;
  return b.map(r => r.join(''));
};
const freeSq = (W, H, used) => { for (;;) { const s = rnd(W * H); if (!used.has(s)) { used.add(s); return s; } } };

// Hungry Rook / Queen: eat every monster, but never land where a monster could chomp you
function genHungry(piece, round) {
  const W = round === 3 ? 6 : 5, H = W, n = 2 + round;
  for (let tries = 0; tries < 400; tries++) {
    const used = new Set(), pcs = [];
    const k = freeSq(W, H, used); pcs.push([piece, 'w', k % W, (k / W) | 0]);
    for (let i = 0; i < n; i++) { const s = freeSq(W, H, used); pcs.push([Math.random() < .65 ? 'p' : 'n', 'b', s % W, (s / W) | 0]); }
    const g = Engine.setup(W, H, pcs);
    if (Engine.attacked(g, k, 'b')) continue;
    let guarded = 0; g.board.forEach((p, s) => { if (p && p.c === 'b' && Engine.attacked(g, s, 'b')) guarded++; });
    if (!guarded) continue; // at least one trap, so the Chomp Zone matters
    const sol = Quest.solveSafe(Engine, g, n + 4);
    if (sol && sol.length >= n) return { type: 'hungry', zone: true, chomp: true, map: toMap(W, H, pcs), par: sol.length, piece };
  }
  return null;
}
// Knight Hop: reach the stars in the fewest jumps
function genHop(round) {
  const W = round === 1 ? 5 : 6, H = W;
  for (let tries = 0; tries < 400; tries++) {
    const used = new Set(), pcs = [], items = {};
    const k = freeSq(W, H, used); pcs.push(['n', 'w', k % W, (k / W) | 0]);
    for (let i = 0; i < (round === 3 ? 2 : 1); i++) items[freeSq(W, H, used)] = 'star';
    for (let i = 0; i < 2 + round; i++) { const s = freeSq(W, H, used); pcs.push(['x', 'n', s % W, (s / W) | 0]); }
    const g = Engine.setup(W, H, pcs);
    const sol = Quest.solve(Engine, g, Object.keys(items).map(Number), 0, 8);
    if (sol && sol.length >= 2 + Math.min(round, 2)) return { type: 'collect', hop: true, map: toMap(W, H, pcs, items), par: sol.length, piece: 'n' };
  }
  return null;
}
// King & Pawn Race: positions proven winnable by the solver (tests/lessons.check.js re-checks them)
const RACE = {
  catch: [['.....', '.p...', '.....', '....K', '.....'], ['.....', 'p....', '.....', '.....', '...K.'], ['.....', '....p', '.....', '.....', '.K...'],
    ['.....', '.p...', '....K', '.....', '.....'], ['.....', 'p....', '.....', '...K.', '.....'], ['.....', '....p', '.....', '.K...', '.....']],
  promote: [['..k..', '.....', '.....', '.KP..', '.....'], ['.....', '...k.', '.....', '..KP.', '.....'], ['.....', 'k....', '...K.', '....P', '.....'],
    ['.....', '.k...', '.P...', '.....', '.K...'], ['k....', '.....', '.....', '...P.', '...K.'], ['.....', '.k...', '.....', '..KP.', '.....']],
};
const MINIS = [
  { id: 'hungry-rook', title: 'Hungry Rook', art: 'r', make: () => [1, 2, 3].map(r => Object.assign(genHungry('r', r), { say: r === 1 ? 'Hungry {n}! Chomp every monster, but never stop on a red Chomp Zone square, or you get chomped!' : pick(['More monsters! Stay out of the red.', 'Find a safe path to every snack!']) })) },
  { id: 'hungry-queen', title: 'Hungry Queen', art: 'q', make: () => [1, 2, 3].map(r => Object.assign(genHungry('q', r), { say: r === 1 ? 'Hungry {n}! She is super fast. Chomp every monster, and never stop on a red square!' : pick(['More monsters! Stay out of the red.', 'Find a safe path to every snack!']) })) },
  { id: 'knight-hop', title: 'Knight Hop', art: 'n', make: () => [1, 2, 3].map(r => Object.assign(genHop(r), { say: r === 1 ? 'Knight Hop! Reach the star in as few jumps as you can. Watch the footprints count down!' : pick(['Fewest jumps wins!', 'Plan your L-jumps!']) })) },
  { id: 'kp-race', title: 'King & Pawn Race', art: 'k', make: () => [
    { type: 'battle', goal: 'chompAll', level: 3, chomp: true, map: pick(RACE.catch), piece: 'k', say: 'Catch the runner! Chase the monster pawn with your {n} before it reaches your side.' },
    { type: 'battle', goal: 'promote', level: 3, chomp: true, map: pick(RACE.promote), piece: 'p', say: 'Now you race! Walk your pawn to the far side. Use your king to block the monster king!' },
    { type: 'battle', goal: 'chompAll', level: 3, chomp: true, map: pick(RACE.catch), piece: 'k', say: 'One more chase! Catch the runner!' },
  ] },
];
function showMinis() { show('minis'); drawMinis(); snap(); }
function drawMinis() {
  $('mini-list').innerHTML = MINIS.map(m => {
    const best = PROG.mini[m.id] || 0;
    return `<button class="mcard" data-m="${m.id}"><span class="mart">${svgPiece(themeOf('w'), m.art, 'w')}${m.id === 'kp-race' ? svgPiece(themeOf('w'), 'p', 'w') : ''}</span><b>${m.title}</b><span class="mst">${[1, 2, 3].map(n => STARSVG(n <= best)).join('')}</span></button>`;
  }).join('');
}
function startMini(id) {
  const m = MINIS.find(x => x.id === id);
  const steps = m.make().filter(s => s && s.map);
  steps.forEach((st, k) => { st.key = 'mini-' + id + '#' + (k + 1); st.lid = 'mini-' + id; });
  const l = { id: 'mini-' + id, title: m.title, mini: id, steps };
  mode = 'lesson'; L = { i: -1, u: { piece: m.art, lessons: [] }, l, idx: 0, oops: 0, losses: 0, statId: 'mini-' + id };
  lstat('mini-' + id).plays++; saveProg();
  show('game'); startStep();
}
$('mini-list').addEventListener('click', e => { const b = e.target.closest('.mcard'); if (!b) return; ac(); SFX.select(); startMini(b.dataset.m); });
$('go-minis').addEventListener('click', () => { ac(); SFX.select(); showMinis(); say('Mini games! Pick one.'); });
$('m-home').addEventListener('click', () => { SFX.select(); show('home'); snap(); });

// ====================== STORY TIME: a short animated tale the first time a piece unlocks ======================
const STORIES = {
  p: { path: [[2, 0], [2, 1], [2, 2], [2, 3], [2, 4]], lines: ['Meet the {n}! Small, but very brave.', 'It marches forward, one step at a time, and it never goes backward!', 'To chomp, it reaches sideways on the diagonal. And at the far side... it powers up!'] },
  r: { path: [[0, 0], [0, 4], [4, 4], [4, 1]], lines: ['Here comes the {n}! Big, heavy and strong.', 'It drives in straight lines: up, down, left or right, as far as it wants.', 'But it never turns a corner in the middle of a move. One straight road each turn!'] },
  n: { path: [[1, 0], [2, 2], [4, 3], [3, 1]], lines: ['This is the {n}, the jumpiest piece of all!', 'It always jumps in an L: two steps one way, then one step to the side. Boing!', 'It hops right over anything in its way. Nothing can block a jumper!'] },
  b: { path: [[0, 0], [3, 3], [1, 1], [0, 2]], lines: ['Meet the {n}. It zooms along the diagonals!', 'Corner to corner, as far as it wants.', 'Here is its secret: it always stays on the same color, forever!'] },
  q: { path: [[2, 2], [2, 4], [0, 2], [3, 2]], lines: ['Bow to the {n}, the most powerful piece!', 'She moves like the tank and the laser together: straight lines and diagonals.', 'Keep her safe. She is too precious to lose!'] },
  k: { path: [[2, 2], [2, 3], [3, 3], [3, 2]], lines: ['And this is the {n}, the most important piece of all.', 'He takes just one step at a time, in any direction.', 'If he gets trapped, the game is over. So everyone protects the king!'] },
};
let storyDone = null, storyRun = 0;
const speechBusy = () => { try { return S.voice && 'speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending); } catch (e) { return false; } };
async function sayWait(text, run, minMs) { // speak a line, then wait until it has finished (or a fair time has passed)
  say(text); $('story-line').textContent = text;
  const t0 = Date.now(), most = Math.max(minMs, text.split(' ').length * 380 + 600);
  await new Promise(r => setTimeout(r, 300));
  while (storyRun === run && Date.now() - t0 < most && (speechBusy() || Date.now() - t0 < minMs)) await new Promise(r => setTimeout(r, 150));
}
function showStory(piece, then) {
  const st = STORIES[piece]; if (!st) { if (then) then(); return; }
  const run = ++storyRun; storyDone = then || null;
  PROG.story[piece] = true; saveProg();
  const name = pieceName(themeOf('w'), piece), N = 5;
  $('story-board').innerHTML = Array.from({ length: N * N }, (_, i) => { const f = i % N, row = (i / N) | 0; return `<i class="${(f + N - 1 - row) % 2 === 0 ? 'd' : ''}"></i>`; }).join('') + `<div class="spc" id="story-pc">${svgPiece(themeOf('w'), piece, 'w')}</div>`;
  $('story-art').innerHTML = svgPiece(themeOf('w'), piece, 'w');
  $('story-go').hidden = true; $('ov-story').classList.add('on');
  const pc = $('story-pc'), at = ([f, r]) => `left:${f * 20}%;top:${(N - 1 - r) * 20}%`;
  pc.style.cssText = at(st.path[0]);
  const lines = st.lines.map(t => t.replace(/\{n\}/g, name));
  (async () => {
    if (!RM.matches) A($('story-art'), [{ transform: 'scale(0) rotate(-20deg)' }, { transform: 'scale(1.15) rotate(5deg)', offset: .7 }, { transform: 'scale(1)' }], { duration: 700 });
    await sayWait(lines[0], run, 2600); if (storyRun !== run) return;
    const moving = (async () => {
      for (let i = 1; i < st.path.length && storyRun === run; i++) {
        const a = st.path[i - 1], b = st.path[i];
        const dot = document.createElement('b'); dot.className = 'trail'; dot.style.cssText = at(a); $('story-board').appendChild(dot);
        const jump = piece === 'n';
        if (RM.matches) { pc.style.cssText = at(b); continue; }
        const dx = (b[0] - a[0]) * 100, dy = (a[1] - b[1]) * 100;
        await A(pc, jump ? [tr(0, 0), { transform: `translate(${dx / 2}%,${dy / 2 - 90}%) scale(1.25)` }, { transform: `translate(${dx}%,${dy}%)` }]
          : [tr(0, 0), { transform: `translate(${dx}%,${dy}%)` }], { duration: 750, easing: 'ease-in-out' });
        pc.getAnimations().forEach(x => x.cancel()); pc.style.cssText = at(b);
        if (jump) SFX.hop(); else SFX.move();
        await new Promise(r => setTimeout(r, 350));
      }
    })();
    await sayWait(lines[1], run, 3200); await moving; if (storyRun !== run) return;
    await sayWait(lines[2], run, 2600); if (storyRun !== run) return;
    $('story-go').hidden = false; say("Now it's your turn!");
  })();
}
function closeStory() {
  storyRun++; $('ov-story').classList.remove('on');
  try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {}
  const t = storyDone; storyDone = null; if (t) t();
}
$('story-go').addEventListener('click', closeStory);
$('story-x').addEventListener('click', closeStory);
