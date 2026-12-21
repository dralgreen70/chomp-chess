// ====================== LEARN: lesson path, lesson player, practice, grown-up stats ======================
const UNITS = /*@@LESSONS@@*/[];
UNITS.forEach((u, ui) => u.lessons.forEach(l => l.steps.forEach((st, k) => { st.key = l.id + '#' + (k + 1); st.lid = l.id; st.ui = ui; })));

// ---------- kid profiles: each keeps its own progress, stats, prizes and saved game ----------
const PKEY = 'chompchess.profiles.v1', LEGACY = 'chompchess.learn.v1';
const lget = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const lset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let PROFILES = lget(PKEY);
if (!PROFILES || !Array.isArray(PROFILES.list) || !PROFILES.list.length) {
  // first run, or an install from before profiles: earlier progress becomes Player 1 on the full path
  const legacy = lget(LEGACY);
  PROFILES = { list: [{ id: 'p1', name: 'Player 1', av: 0, track: legacy ? 'big' : 'little' }], cur: 'p1' };
  if (legacy) { lset(LEGACY + ':p1', legacy); try { localStorage.removeItem(LEGACY); } catch (e) {} }
  try { const g = localStorage.getItem('chompchess.game.v1'); if (g) { localStorage.setItem('chompchess.game.v1:p1', g); localStorage.removeItem('chompchess.game.v1'); } } catch (e) {}
  lset(PKEY, PROFILES);
}
const curProfile = () => PROFILES.list.find(p => p.id === PROFILES.cur) || PROFILES.list[0];
const progKey = () => LEGACY + ':' + curProfile().id;
const saveProfiles = () => lset(PKEY, PROFILES);
let PROG = null, ORDER = [];
function loadProg() {
  PROG = Object.assign({ done: {}, all: false }, lget(progKey()) || {});
  PROG.ls = PROG.ls || {}; PROG.ss = PROG.ss || {}; PROG.games = PROG.games || []; PROG.prac = PROG.prac || { n: 0, last: 0 };
  PROG.mini = PROG.mini || {}; PROG.story = PROG.story || {}; PROG.prize = PROG.prize || { skin: '', caps: {} }; PROG.seen = PROG.seen || 0;
}
const saveProg = () => lset(progKey(), PROG);
// Age tracks: Little (5-6) stops after checkmate and the mini-games; Big (7-10) adds special moves, openings, tricks, endgames.
const visUnits = () => UNITS.filter(u => curProfile().track === 'big' || u.track !== 'big');
function buildOrder() { ORDER = []; visUnits().forEach(u => u.lessons.forEach(l => ORDER.push({ u, l }))); }
function switchProfile(id) { leaveLesson(); PROFILES.cur = id; saveProfiles(); loadProg(); buildOrder(); }
loadProg(); buildOrder();
const unlocked = i => PROG.all || i === 0 || PROG.done[ORDER[i - 1].l.id] != null;
const currentIdx = () => { const i = ORDER.findIndex(o => PROG.done[o.l.id] == null); return i < 0 ? ORDER.length - 1 : i; };
// Stars unlock prizes: piece skins and bonus capture animations
const PRIZES = [
  { id: 'gold', kind: 'skin', stars: 6 }, { id: 'disco', kind: 'cap', stars: 15 }, { id: 'rainbow', kind: 'skin', stars: 25 },
  { id: 'rocket', kind: 'cap', stars: 35 }, { id: 'night', kind: 'skin', stars: 50 }, { id: 'party', kind: 'cap', stars: 70 },
];
const prizeOpen = p => totalStars() >= p.stars;
function totalStars() { const sum = o => Object.keys(o).reduce((a, k) => a + (o[k] || 0), 0); return sum(PROG.done) + sum(PROG.mini); }
// A locked boss can be tried early ("jump ahead") when it closes the unit the kid is working in now.
function jumpable(i) {
  if (unlocked(i) || !ORDER[i].l.boss) return false;
  const cur = currentIdx(); return ORDER[cur].u === ORDER[i].u;
}

const UICON = {
  shield: `<svg viewBox="0 0 100 100" stroke="${K}" stroke-width="4" stroke-linejoin="round"><path d="M50 8L84 20v26c0 22-14 38-34 46C30 84 16 68 16 46V20z" fill="#ff8a65"/><path d="M50 22l22 8v16c0 14-9 25-22 31z" fill="#ffd0bf" stroke="none"/><path d="M35 50l10 10 19-21" fill="none" stroke-width="8" stroke="#fff" stroke-linecap="round"/></svg>`,
  crown: `<svg viewBox="0 0 100 100" stroke="${K}" stroke-width="4" stroke-linejoin="round"><path d="M14 76V30l20 18 16-30 16 30 20-18v46z" fill="#ffd23f"/><rect x="12" y="74" width="76" height="12" rx="4" fill="#ffb800"/><circle cx="50" cy="56" r="7" fill="#ff5a4e"/><circle cx="30" cy="62" r="5" fill="#4cb8ff"/><circle cx="70" cy="62" r="5" fill="#62d26f"/></svg>`,
  review: `<svg viewBox="0 0 100 100" stroke="${K}" stroke-width="4" stroke-linejoin="round"><circle cx="50" cy="50" r="38" fill="#9be38a"/><path d="M30 52a20 20 0 0 1 34-16" fill="none" stroke-width="7" stroke-linecap="round"/><path d="M66 24v14H52" fill="none" stroke-width="7" stroke-linecap="round"/><path d="M70 48a20 20 0 0 1-34 16" fill="none" stroke-width="7" stroke-linecap="round"/><path d="M34 76V62h14" fill="none" stroke-width="7" stroke-linecap="round"/></svg>`,
  dumbbell: `<svg viewBox="0 0 50 50" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"><rect x="4" y="16" width="8" height="18" rx="3" fill="#ff5a4e"/><rect x="38" y="16" width="8" height="18" rx="3" fill="#ff5a4e"/><rect x="11" y="12" width="7" height="26" rx="3" fill="#ffd23f"/><rect x="32" y="12" width="7" height="26" rx="3" fill="#ffd23f"/><rect x="18" y="22" width="14" height="6" fill="#9aa"/></svg>`,
  gear: `<svg viewBox="0 0 40 40" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"><path d="M17 4h6l1 5 4 2 4-3 4 4-3 4 2 4 5 1v6l-5 1-2 4 3 4-4 4-4-3-4 2-1 5h-6l-1-5-4-2-4 3-4-4 3-4-2-4-5-1v-6l5-1 2-4-3-4 4-4 4 3 4-2z" fill="#cfd6e4"/><circle cx="20" cy="20" r="6" fill="#fff"/></svg>`,
  special: `<svg viewBox="0 0 100 100" stroke="${K}" stroke-width="4" stroke-linejoin="round"><path d="M22 84L64 42" stroke-width="10" stroke-linecap="round"/><path d="M22 84L64 42" stroke="#b07dff" stroke-width="5" stroke-linecap="round"/><path d="${star(70, 32, 22, 9)}" fill="#ffd23f"/><circle cx="30" cy="28" r="5" fill="#4cb8ff"/><circle cx="84" cy="70" r="4" fill="#ff5a4e"/></svg>`,
  book: `<svg viewBox="0 0 100 100" stroke="${K}" stroke-width="4" stroke-linejoin="round"><path d="M10 24q20-10 40 4v58q-20-12-40-4z" fill="#fff"/><path d="M90 24q-20-10-40 4v58q20-12 40-4z" fill="#ffe9a8"/><path d="M20 38q12-4 22 2M20 52q12-4 22 2M58 40q10-6 22-2M58 54q10-6 22-2" fill="none" stroke-width="3"/></svg>`,
  bolt: `<svg viewBox="0 0 100 100" stroke="${K}" stroke-width="4" stroke-linejoin="round"><path d="M58 6L18 56h26l-8 38 44-54H54z" fill="#ffd23f"/></svg>`,
  goal: `<svg viewBox="0 0 100 100" stroke="${K}" stroke-width="4" stroke-linejoin="round"><path d="M26 92V8" fill="none"/><path d="M28 10h50l-12 16 12 16H28z" fill="#45c35e"/><path d="M36 18h8v8h-8zM52 18h8v8h-8zM44 26h8v8h-8z" fill="#fff" stroke="none"/><ellipse cx="26" cy="92" rx="16" ry="5" fill="rgba(0,0,0,.2)" stroke="none"/></svg>`,
  buddy: `<svg viewBox="0 0 100 100" stroke="${K}" stroke-width="4" stroke-linejoin="round"><path d="M34 14l24 9v18c0 16-10 27-24 33C20 68 10 57 10 41V23z" fill="#7fd6a8"/><path d="M66 26l24 9v18c0 16-10 27-24 33-14-6-24-17-24-33V35z" fill="#45c35e"/><path d="M56 56l8 8 14-16" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>`,
  sword: `<svg viewBox="0 0 40 40" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"><path d="M30 4l6 0 0 6-17 17-6-6z" fill="#dfe6f0"/><path d="M9 21l10 10M13 27l-7 7" fill="none" stroke-linecap="round" stroke-width="4"/></svg>`,
  skip: `<svg viewBox="0 0 40 40" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"><circle cx="20" cy="20" r="17" fill="#45c35e"/><path d="M12 12l9 8-9 8zM21 12l9 8-9 8z" fill="#fff"/></svg>`,
};
const LOCK = `<svg viewBox="0 0 60 60" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"><path d="M18 27v-7a12 12 0 0 1 24 0v7" fill="none"/><rect x="12" y="26" width="36" height="26" rx="6" fill="#9aa3b5"/><circle cx="30" cy="38" r="4" fill="${K}"/></svg>`;
const STARSVG = (on, cls = '') => `<svg class="${cls}" viewBox="0 0 40 40"><path d="${star(20, 21, 18, 8)}" fill="${on ? '#ffd23f' : 'rgba(0,0,0,.15)'}" stroke="${on ? K : 'none'}" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
const ITEM = {
  star: `<svg viewBox="0 0 40 40"><path d="${star(20, 21, 17, 7.5)}" fill="#ffd23f" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/></svg>`,
  flag: `<svg viewBox="0 0 40 40" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"><path d="M12 36V5" fill="none"/><path d="M13 6h20l-5 7 5 7H13z" fill="#ff5a4e"/><ellipse cx="12" cy="36" rx="7" ry="2.5" fill="rgba(0,0,0,.2)" stroke="none"/></svg>`,
};
const unitArt = u => UICON[u.piece] || svgPiece(themeOf('w'), u.piece, 'w');
const FOOT = `<svg viewBox="0 0 40 40" fill="#7a5230"><ellipse cx="13" cy="24" rx="6" ry="9"/><ellipse cx="27" cy="14" rx="6" ry="9"/><circle cx="9" cy="12" r="2.5"/><circle cx="14" cy="10" r="2.5"/><circle cx="31" cy="30" r="2.5"/><circle cx="26" cy="32" r="2.5"/></svg>`;
const lessonArt = (l, u) => l.boss ? svgPiece(themeOf('b'), 'k', 'b') : l.review ? UICON.review : unitArt(u);

// ---------- stats ----------
function lstat(id) { return PROG.ls[id] || (PROG.ls[id] = { plays: 0, done: 0, wrong: 0, hints: 0, ms: 0, last: 0 }); }
function sstat(key) { return PROG.ss[key] || (PROG.ss[key] = { tries: 0, wins: 0, wrong: 0, hints: 0, ms: 0, good: 0, last: 0 }); }
function logStep(won) {
  if (!L || !L.st || L.logged) return;
  L.logged = true;
  const ms = Math.min(Date.now() - L.t0, 15 * 60000), s = sstat(L.st.key), ls = lstat(L.statId);
  s.tries++; if (won) s.wins++; s.wrong += L.wrong; s.hints += L.hints; s.ms += ms; s.good += L.good; s.last = Date.now();
  ls.wrong += L.wrong; ls.hints += L.hints; ls.ms += ms; ls.last = Date.now();
  saveProg();
}
function leaveLesson() { if (mode === 'lesson' && L) logStep(false); }
function logGame(st) {
  PROG.games.unshift({ t: Date.now(), board: S.board, opp: S.opp, level: S.level, hcap: S.hcap, side: kidSide(), res: st.result === 'mate' ? (st.winner === kidSide() ? 'win' : 'loss') : 'draw', n: G.history.length });
  PROG.games.length = Math.min(PROG.games.length, 30); saveProg();
}

// ---------- path screen ----------
function showLearn() { show('learn'); drawPath(); snap(); }
function drawPath() {
  $('lstars').innerHTML = STARSVG(true) + `<b>${totalStars()}</b>`;
  $('l-prac').disabled = !Object.keys(PROG.done).length;
  const cur = currentIdx();
  let h = '', k = 0;
  visUnits().forEach(u => {
    const got = u.lessons.reduce((a, l) => a + (PROG.done[l.id] || 0), 0);
    h += `<div class="unit" style="--uc:${u.color}"><div class="uhead"><div class="uart">${unitArt(u)}</div><div><h2>${u.title}</h2><div class="ust">${STARSVG(true)} ${got} / ${u.lessons.length * 3}</div></div>${STORIES[u.piece] && PROG.story[u.piece] ? `<button class="storyb" data-story="${u.piece}" aria-label="Story time">${UICON.book}</button>` : ''}</div><div class="nodes">`;
    u.lessons.forEach(l => {
      const i = ORDER.findIndex(o => o.l === l), open = unlocked(i), st = PROG.done[l.id], jump = jumpable(i);
      const off = [0, 70, 100, 70, 0, -70, -100, -70][k++ % 8];
      h += `<div class="nwrap" style="transform:translateX(${off}px)">${i === cur && open ? `<div class="you">${svgPiece(themeOf('w'), 'p', 'w')}</div>` : ''}<button class="node${l.boss ? ' boss' : ''}${l.review ? ' rev' : ''}${open ? '' : jump ? ' jump' : ' lock'}${i === cur ? ' cur' : ''}" data-i="${i}" aria-label="${l.title}">${open || jump ? lessonArt(l, u) : LOCK}${jump ? `<span class="jb">${UICON.skip}</span>` : ''}</button><div class="nst">${st != null ? [1, 2, 3].map(n => STARSVG(n <= st)).join('') : l.title}</div></div>`;
    });
    h += '</div></div>';
  });
  if (curProfile().track !== 'big') h += `<div class="unit bigkid"><div class="uhead"><div class="uart">${LOCK}</div><div><h2>Big kid lessons</h2><div class="ust">Special moves, openings, tricks and endgames. A grown-up can switch to ages 7–10 in Grown-ups.</div></div></div></div>`;
  $('path').innerHTML = h;
  drawWho();
  const c = document.querySelector('.node.cur');
  if (c && c.scrollIntoView) setTimeout(() => { try { c.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { c.scrollIntoView(); } }, 80);
}
$('path').addEventListener('click', e => {
  const sb = e.target.closest('.storyb'); if (sb) { ac(); showStory(sb.dataset.story); return; }
  const b = e.target.closest('.node'); if (!b) return; ac();
  const i = +b.dataset.i;
  if (jumpable(i)) { SFX.select(); say('Jump ahead! Beat this boss to skip the lessons before it.'); return startLesson(i, true); }
  if (!unlocked(i)) { b.classList.remove('wob2'); void b.offsetWidth; b.classList.add('wob2'); SFX.wobble(); say('Finish the one before it first!'); return; }
  SFX.select(); startLesson(i);
});
$('l-home').addEventListener('click', () => { SFX.select(); show('home'); snap(); });
$('go-learn').addEventListener('click', () => { ac(); SFX.select(); showLearn(); });
$('l-prac').addEventListener('click', () => { ac(); SFX.select(); startPractice(); });
$('l-grown').addEventListener('click', () => openGate());

// ---------- practice: a mixed lesson from finished steps, weakest and oldest first ----------
function buildPractice() {
  const now = Date.now(), pool = [];
  for (const o of ORDER) {
    const stars = PROG.done[o.l.id]; if (stars == null) continue;
    for (const st of o.l.steps) {
      if (st.type === 'intro' || st.type === 'battle') continue;
      const s = PROG.ss[st.key] || { tries: 0, wrong: 0, hints: 0, last: 0 };
      const miss = s.tries ? (s.wrong + s.hints) / s.tries : 0;
      const days = s.last ? (now - s.last) / 864e5 : 3;
      pool.push({ st, w: 1 + 3 * Math.min(miss, 2) + (3 - stars) + Math.min(days, 7) * 0.4 });
    }
  }
  const picked = [];
  while (picked.length < 4 && pool.length) {
    let r = Math.random() * pool.reduce((a, p) => a + p.w, 0), j = 0;
    while (j < pool.length - 1 && (r -= pool[j].w) > 0) j++;
    picked.push(pool.splice(j, 1)[0].st);
  }
  return picked;
}
function startPractice() {
  const steps = buildPractice();
  if (!steps.length) { say('Finish a lesson first, then you can practice!'); return; }
  const l = { id: 'practice', title: 'Practice', practice: true, steps };
  mode = 'lesson'; L = { i: -1, u: UNITS[steps[0].ui], l, idx: 0, oops: 0, losses: 0, statId: 'practice' };
  lstat('practice').plays++; saveProg();
  show('game'); say("Practice time! Let's warm up."); setTimeout(() => { if (L && L.l === l && L.idx === 0) startStep(); }, 50);
}

// ---------- lesson player ----------
function startLesson(i, jump, noStory) {
  const l = ORDER[i].l, su = ORDER[i].u;
  if (!noStory && STORIES[su.piece] && !PROG.story[su.piece] && su.lessons[0] === l) return showStory(su.piece, () => startLesson(i, jump, true));
  // a kid who aced the last two lessons gets shorter warm-ups
  const prev = ORDER.slice(0, i).filter(o => PROG.done[o.l.id] != null).slice(-2);
  const pro = prev.length === 2 && prev.every(o => PROG.done[o.l.id] === 3);
  mode = 'lesson'; L = { i, u: ORDER[i].u, l, idx: 0, oops: 0, losses: 0, statId: l.id, jump: !!jump, pro };
  const ls = lstat(l.id); ls.plays++; ls.last = Date.now(); saveProg();
  show('game'); startStep();
}
function nameFor(st) { // the piece a voice line talks about
  if (!st.map) return pieceName(themeOf('w'), st.piece || 'q');
  const ws = Quest.parse(st.map).pieces.filter(p => p[1] === 'w').map(p => p[0]);
  const t = ws.find(t => t !== 'k' && t !== 'p') || ws.find(t => t !== 'k') || ws[0] || L.u.piece;
  return pieceName(themeOf('w'), t);
}
function speakStep() {
  if (!L || !L.st) return;
  let line = L.st.say.replace(/\{n\}/g, nameFor(L.st));
  if (L.st.type === 'intro' && L.introMoves < L.st.moves) line = line.replace(/Try it three times!|Move it three times!/, '') + " You're a pro! Just one move this time.";
  if (L.st.type === 'battle' && L.level < L.st.level) line += " I'll go easy on you this time.";
  say(line);
}
function startStep() {
  if (!L.logged && L.st) logStep(false); // the previous attempt at this step was abandoned
  const st = L.l.steps[L.idx]; L.st = st;
  const P = st.map ? Quest.parse(st.map) : { W: 8, H: 8, pieces: [], items: {} };
  G = st.fen ? Engine.fromFEN(st.fen) : st.start ? Engine.newGame('full') : Engine.setup(P.W, P.H, P.pieces);
  const mons = Quest.monsters(G);
  Object.assign(L, { items: Object.assign({}, P.items), found: new Set(), moves: 0, wrong: 0, hints: 0, good: 0, sw: 0, helped: false, lock: false, punish: false, caps: 0, answers: null, qsq: -1, target: -1, threatId: null, logged: false, t0: Date.now(),
    need: st.type === 'chomp' ? (st.need || mons) : st.chomp ? mons : 0,
    introMoves: st.type === 'intro' && L.pro ? 1 : st.moves,
    level: st.type === 'battle' ? (L.losses >= 2 ? 1 : st.level) : 0 });
  over = null; sel = -1; selMoves = []; hintMv = null; busy = false; thinking = false; skipping = false;
  clearTimeout(botTimer); botTimer = null;
  buildBoard();
  const whites = []; G.board.forEach((p, s) => { if (p && p.c === 'w') whites.push(s); });
  if (st.type === 'quiz') { L.qsq = whites[0]; L.answers = new Set(Engine.legal(G, L.qsq).map(m => m.to)); }
  if (st.type === 'pick') { L.target = G.board.findIndex(p => p && p.c === 'b'); L.answers = new Set(whites.filter(s => Engine.legal(G, s).some(m => m.to === L.target))); }
  if (st.type === 'safe') { const t = whites.find(s => Engine.attacked(G, s, 'b')); L.threatId = G.board[t].id; }
  if (st.type === 'quiz') sel = L.qsq;
  if (st.type === 'intro') { sel = whites[0]; selMoves = Engine.legal(G, sel); }
  Object.assign(L, { ply: 0, phase: 1, okSet: null, kidMoves: 0, castled: false });
  if (st.type === 'best') L.okSet = bestSet(st.depth || 3);
  if (st.type === 'guard') { L.protect = Quest.sqIndex(G, st.target); L.targetId = G.board[L.protect].id; }
  else L.protect = -1;
  if (st.type === 'trade') {
    L.target = Quest.sqIndex(G, st.target);
    const caps = Engine.legal(G).filter(m => m.to === L.target);
    L.okSet = new Set(caps.filter(m => Quest.see(Engine, G, m) > 0).map(m => Quest.moveStr(G, m)));
    L.swords = Quest.attackers(Engine, G, L.target, 'w'); L.shields = Quest.attackers(Engine, G, L.target, 'b');
  }
  if (st.type === 'mate2') L.okSet = new Set(Quest.mateIn(Engine, G, 2).map(m => Quest.moveStr(G, m)));
  render();
  speakStep();
  if (st.type === 'line' && st.line[0].bot) playBotPly(1400);
  snap();
}
// ---- opening lines: kid plies {ok:[...], say, no} alternate with bot plies {bot:'e7e5' | '*'} ----
function bestSet(depth) { // every move within a hair of the engine's best
  const sc = Engine.scoreMoves(G, depth); if (!sc.length) return new Set();
  return new Set(sc.filter(x => x.v >= sc[0].v - 60).map(x => Quest.moveStr(G, x.m)));
}
function blackBest() { const sc = Engine.scoreMoves(G, 2); return sc.length ? sc[0].m : null; }
function playBotPly(delay) {
  const p = L.st.line[L.ply], me = L; L.lock = true; renderLP();
  setTimeout(() => {
    if (L !== me) return;
    const m = p.bot === '*' ? blackBest() : Quest.findMove(Engine, G, p.bot);
    if (m) doMove(m); else { L.lock = false; L.ply++; }
  }, delay || 700);
}
function lineAfter(m, mover) {
  const st = L.st, p = st.line[L.ply];
  if (mover.c === 'b') { // the monsters' scripted reply
    L.ply++; L.lock = false; render();
    if (L.ply >= st.line.length) return stepWin();
    const nx = st.line[L.ply];
    if (nx.say) say(nx.say.replace(/\{n\}/g, nameFor(st)));
    return;
  }
  const str = Quest.moveStr(G, m);
  if (!p.ok.includes(str)) return wrongUndo(p.no || 'Good try! There is a better move here.');
  L.ply++; L.sw = 0;
  const done = L.ply >= st.line.length, mate = Engine.status(G).result === 'mate';
  if (done) return stepWin(mate);
  say(p.yes || pick(['Yes!', 'Great move!', 'Nice!', 'Perfect!']));
  render(); playBotPly(1300);
}
function bestAfter(m, mover) {
  const st = L.st;
  if (mover.c === 'b') { L.lock = false; L.okSet = bestSet(3); render(); say(st.then || 'Now finish it!'); return; }
  if (!L.okSet.has(Quest.moveStr(G, m))) return wrongUndo(st.no || 'Not quite! Look for a move that attacks two things at once.');
  if (L.phase === 1 && (st.plies || 1) > 1) {
    L.phase = 2; L.sw = 0; L.lock = true; say(pick(['Yes!', 'Great move!', 'Nice!']));
    const me = L; setTimeout(() => { if (L === me) { const r = blackBest(); if (r) doMove(r); else stepWin(); } }, 1300);
    return;
  }
  stepWin();
}
function mate2After(m, mover) {
  if (mover.c === 'b') { L.lock = false; L.phase = 2; render(); say('Now checkmate!'); return; }
  if (L.phase === 1) {
    if (!L.okSet.has(Quest.moveStr(G, m))) return wrongUndo(Engine.inCheck(G, 'b') ? 'Check, but the king escapes. Think two moves ahead!' : 'Not quite! Find a move that sets up the checkmate.');
    L.lock = true; say(pick(['Yes! Now watch what they do.', 'Great move!']));
    const me = L; setTimeout(() => { if (L === me) { const r = blackBest(); if (r) doMove(r); else stepWin(true); } }, 1300);
    return;
  }
  return Engine.status(G).result === 'mate' ? stepWin(true) : wrongUndo('Not checkmate yet! Look again.');
}
// ---- who's got your back: guard a friend, and good or bad trades ----
function guardAfter(m, mover) {
  if (mover.id === L.targetId) return wrongUndo('Do not run away this time! Bring a friend to guard it.');
  const t = G.board.findIndex(p => p && p.id === L.targetId);
  if (t >= 0 && (Engine.attacked(G, t, 'w') || !Engine.attacked(G, t, 'b'))) return stepWin();
  return wrongUndo('Not guarded yet. Which piece can reach the square of your friend?');
}
function tradeAfter(m, mover, victim) {
  if (!victim || m.to !== L.target) return wrongUndo('Decide about the monster with the red ring: chomp it, or tap Leave it.');
  if (L.okSet.has(Quest.moveStr(G, m))) return stepWin();
  const caps = Engine.legal(G).filter(x => x.to === m.to).sort((a, b) => Engine.VAL[G.board[a.from].t] - Engine.VAL[G.board[b.from].t]);
  L.punish = true; L.lock = true; say('Uh oh!');
  L.punishMsg = L.okSet.size ? 'It got chomped back! Use your smallest piece to chomp.' : 'It got chomped back! That was a bad trade. Next time, tap Leave it.';
  setTimeout(() => doMove(caps[0]), 500);
}
function leaveIt() {
  if (!L || L.lock || busy || L.st.type !== 'trade') return;
  if (L.okSet.size) { L.wrong++; SFX.wobble(); say('That was a good one to chomp! Count again: the swords win.'); renderLP(); missed(); return; }
  say('Smart! Leaving it was right.'); stepWin();
}
$('lp-skip').addEventListener('click', leaveIt);
// ---- opening challenge: center pawn, three pieces out, castle ----
function openingState() {
  const b = G.board, at = s => b[s];
  const center = [27, 28, 35, 36].some(s => at(s) && at(s).c === 'w' && at(s).t === 'p');
  let dev = 0; for (const s of [1, 2, 5, 6]) if (!(at(s) && at(s).c === 'w' && (at(s).t === 'n' || at(s).t === 'b'))) dev++;
  const castled = L.castled || !!(at(6) && at(6).t === 'k' && at(6).c === 'w') || !!(at(2) && at(2).t === 'k' && at(2).c === 'w');
  let mat = 0; for (const p of b) if (p && p.t !== 'k') mat += (p.c === 'w' ? 1 : -1) * Engine.VAL[p.t];
  return { center, dev, castled, mat };
}
function openingHint() {
  const ms = Engine.legal(G), safe = m => { Engine.make(G, m); const ok = !Engine.attacked(G, m.to, 'b'); Engine.unmake(G); return ok; };
  const o = openingState();
  const by = list => { for (const str of list) { const m = ms.find(x => Quest.moveStr(G, x) === str); if (m && safe(m)) return m; } return null; };
  if (!o.center) { const m = by(['e2e4', 'd2d4']); if (m) return m; }
  if (o.dev >= 2 && !o.castled) { const m = by(['e1g1', 'e1c1']); if (m) return m; }
  if (o.dev < 4) { const m = by(['g1f3', 'b1c3', 'f1c4', 'f1e2', 'f1d3', 'c1f4', 'c1e3', 'c1d2', 'f1b5', 'c1g5']); if (m) return m; }
  if (!o.castled) { const m = by(['e1g1', 'e1c1']); if (m) return m; }
  return Engine.hint(G);
}
function missed() { // two misses in a row: help out automatically
  L.sw++;
  if (L.sw >= 2) { L.sw = 0; setTimeout(() => { if (L && !L.lock && !busy) showHint(true); }, 900); }
}
function lessonTap(sq) {
  const st = L.st;
  if (st.type === 'quiz') {
    if (L.found.has(sq)) return true;
    if (L.answers.has(sq)) {
      L.found.add(sq); L.good++; L.sw = 0; SFX.sparkle(); const b = pos(sq); sparkStar(b.x + b.s / 2, b.y + b.s / 2, b.s);
      hintMv = null; renderMarks(); renderLP();
      if (L.found.size === L.answers.size) stepWin();
      else if (L.found.size === 1) say(pick(['Yes! Keep going!', 'Good! Find more!']));
    } else if (sq === L.qsq) wobble(sq);
    else quizWrong(sq);
    return true;
  }
  if (st.type === 'pick') {
    const p = G.board[sq];
    if (!p || p.c !== 'w') { if (p) wobble(sq); return true; }
    if (L.answers.has(sq)) doMove(Engine.legal(G, sq).find(m => m.to === L.target));
    else { L.wrong++; wobble(sq); say(pick(["That one can't reach it. Try another!", 'Hmm, not that one. Who can reach the monster?'])); renderLP(); missed(); }
    return true;
  }
  return false;
}
function quizWrong(sq) {
  L.wrong++;
  const d = document.querySelector(`.sq[data-s="${sq}"]`);
  if (d) { d.classList.remove('bad'); void d.offsetWidth; d.classList.add('bad'); setTimeout(() => d.classList.remove('bad'), 700); }
  wobble(L.qsq); say(pick(['Not there! Think about how it moves.', 'Hmm, not that one.', 'Try another spot!'])); renderLP();
  missed();
}
function collectDone() { return !Object.keys(L.items).length && L.caps >= L.need; }
function lessonAfter(m, mover, victim) {
  const st = L.st;
  if (L.punish) { L.punish = false; return wrongUndo(L.punishMsg || 'Uh oh! It got chomped back. Find the safe snack!', 2); }
  if (st.type === 'battle') return battleAfter(m, mover);
  if (st.type === 'line') return lineAfter(m, mover);
  if (st.type === 'best') return bestAfter(m, mover);
  if (st.type === 'mate2') return mate2After(m, mover);
  if (st.type === 'guard') return guardAfter(m, mover);
  if (st.type === 'hungry') {
    G.turn = 'w';
    if (Engine.attacked(G, m.to, 'b')) return zoneChomp(m);
    L.moves++; render();
    if (!Quest.monsters(G)) return stepWin();
    if (!Quest.solveSafe(Engine, G, Math.max(8, Quest.monsters(G) + 4))) { L.wrong++; L.lock = true; say("Oh no, no safe way left! Let's try again."); setTimeout(() => { if (L && L.st === st) startStep(); }, 1600); }
    return;
  }
  if (st.type === 'trade') return tradeAfter(m, mover, victim);
  if (victim) L.caps++;
  switch (st.type) {
    case 'intro':
      L.moves++; G.turn = 'w';
      if (L.moves >= L.introMoves) return stepWin();
      say(pick(['Great!', 'Nice move!', 'Again!', 'Super!']));
      sel = m.to; selMoves = Engine.legal(G, m.to); render(); return;
    case 'collect': case 'chomp':
      L.moves++; G.turn = 'w';
      if (L.items[m.to]) { delete L.items[m.to]; const b = pos(m.to); SFX.sparkle(); sparkStar(b.x + b.s / 2, b.y + b.s / 2, b.s); }
      render();
      if (collectDone()) return stepWin();
      if (!Engine.legal(G).length) { L.wrong++; L.lock = true; say("Oh no, stuck! Let's try that again."); setTimeout(() => { if (L && L.st === st) startStep(); }, 1600); return; }
      if (st.par && L.moves >= st.par + 3 && !L.helped) { L.helped = true; setTimeout(() => { if (L && L.st === st && !L.lock && !busy) showHint(true); }, 500); }
      return;
    case 'pick': return stepWin();
    case 'escape': G.turn = 'w'; return stepWin();
    case 'check': return Engine.inCheck(G, 'b') ? stepWin() : wrongUndo('Not check yet! Attack the king.');
    case 'mate': {
      if (Engine.status(G).result === 'mate') return stepWin(true);
      return wrongUndo(Engine.inCheck(G, 'b') ? 'Check! But the king can still run away. Try another move!' : 'Not quite! Find a move that traps the king.');
    }
    case 'safe':
      if (mover.id !== L.threatId) return wrongUndo('Move the piece that is in danger!');
      return Engine.attacked(G, m.to, 'b') ? wrongUndo('Still in the Chomp Zone! Find a safe spot.') : stepWin();
    case 'safecap': {
      if (!victim) return wrongUndo('Chomp a monster! Pick the safe one.');
      if (!Engine.attacked(G, m.to, 'b')) return stepWin();
      const reply = Engine.legal(G).find(x => x.to === m.to);
      L.punish = true; L.punishMsg = ''; L.lock = true; say('Uh oh!');
      setTimeout(() => doMove(reply), 500); return;
    }
  }
}
// Mini-games: stepping into the Chomp Zone. A monster that guards the square leaps over, swallows the
// piece, then spits it back where it came from (the move is taken back). Tap to skip, like any battle.
async function zoneChomp(m) {
  const me = L; L.wrong++; L.lock = true; busy = true; sel = -1; selMoves = []; renderLP();
  G.turn = 'b'; const bite = Engine.legal(G).find(x => x.to === m.to); G.turn = 'w';
  const kid = G.board[m.to], kEl = kid && els.get(kid.id), mon = bite && G.board[bite.from], mEl = mon && els.get(mon.id);
  say(pick(['Chomp Zone! Gulp! Ptooey! Find a safe square.', 'Uh oh, Chomp Zone! The monster spat you back. Try a safe spot!']));
  if (kEl && mEl && !RM.matches) {
    const a = pos(bite.from), b = pos(m.to), f = pos(m.from), s = b.s, cx = b.x + s / 2, cy = b.y + s / 2;
    const dx = b.x - a.x, dy = b.y - a.y, bx = f.x - b.x, by = f.y - b.y;
    const W = $('board').clientWidth, top = cy - s * .7 < s * .45 ? cy + s * .75 : cy - s * .7; // keep the words on the board
    const bxc = Math.min(Math.max(cx, s), W - s);
    mEl.classList.add('top');
    bubble('CHOMP ZONE!', bxc, top);
    SFX.boing();
    // the monster pops up big, then leaps onto the piece
    await A(mEl, [tr(0, 0, 'scale(1)'), tr(0, -s * .15, 'scale(1.45)'), tr(0, 0, 'scale(1.25)')], { duration: 360, easing: 'ease-out' });
    SFX.hop();
    const leap = A(mEl, [tr(0, 0, 'scale(1.25)'), tr(dx / 2, dy / 2 - s * .5, 'scale(1.45)'), tr(dx, dy, 'scale(1.35)')], { duration: 420, easing: 'ease-in-out' });
    await wait(250);
    A(kEl, [{ ...tr(0, 0, 'scale(1)'), opacity: 1 }, { ...tr(0, -s * .1, 'scale(.1)'), opacity: 0 }], { duration: 220, easing: 'ease-in' });
    await leap;
    SFX.gulp(); bubble('GULP!', bxc, top);
    await A(mEl, [tr(dx, dy, 'scale(1.35)'), tr(dx, dy, 'scale(1.65,1.4)'), tr(dx, dy, 'scale(1.2,1.5)'), tr(dx, dy, 'scale(1.55,1.25)'), tr(dx, dy, 'scale(1.35)')], { duration: 620 });
    // ...and spits it out, tumbling back to where it came from
    SFX.burp(); bubble('PTOOEY!', bxc, top);
    A(mEl, [tr(dx, dy, 'scale(1.35) rotate(0)'), tr(dx, dy, 'scale(1.5,1.2) rotate(-10deg)'), tr(dx, dy, 'scale(1.35) rotate(0)')], { duration: 300 });
    await A(kEl, [{ ...tr(0, 0, 'scale(.2) rotate(0)'), opacity: 1 }, { ...tr(bx / 2, by / 2 - s * .9, 'scale(1.1) rotate(300deg)'), opacity: 1 }, { ...tr(bx, by, 'scale(1) rotate(720deg)'), opacity: 1 }], { duration: 700, easing: 'ease-out' });
    SFX.boing(); dizzy(f.x + f.s / 2, f.y + f.s * .2, f.s);
    await A(mEl, [tr(dx, dy, 'scale(1.35)'), tr(dx / 2, dy / 2 - s * .35, 'scale(1.1)'), tr(0, 0, 'scale(1)')], { duration: 420, easing: 'ease-in-out' });
    await wait(250);
  } else { SFX.wobble(); const s = $('board').clientWidth; bubble('OOPS!', s / 2, s / 2); await new Promise(r => setTimeout(r, 900)); }
  skipping = false;
  if (L !== me) return;
  Engine.unmake(G); G.turn = 'w';
  [kEl, mEl].forEach(e => { if (!e) return; e.classList.remove('top'); e.getAnimations().forEach(x => x.cancel()); });
  $('fx').innerHTML = '';
  busy = false; L.lock = false; sel = -1; selMoves = []; render();
  missed();
}
function wrongUndo(msg, n = 1) {
  L.wrong++; L.lock = true; SFX.wobble(); say(msg); renderLP();
  const s = $('board').clientWidth; bubble('OOPS!', s / 2, s / 2);
  const me = L;
  setTimeout(() => {
    if (L !== me) return;
    for (let k = 0; k < n; k++) Engine.unmake(G);
    G.turn = 'w'; L.lock = false; sel = -1; selMoves = []; render();
    missed();
  }, 1500);
}
function battleAfter(m, mover) {
  const st = L.st;
  let w = null;
  if (st.goal === 'mate' || st.goal === 'opening') { const s2 = Engine.status(G); if (s2.over) w = s2.winner || 'draw'; }
  else w = Quest.battleWinner(Engine, G, st.goal, m);
  if (st.goal === 'opening' && !w && mover.c === 'w') {
    if (m.castle) L.castled = true;
    L.kidMoves++;
    const o = openingState();
    if (o.center && o.dev >= 3 && o.castled && o.mat > -250) return stepWin();
    if (o.mat <= -250) return battleLose("Oh no, the monsters chomped too much! Keep your pieces safe. Let's try again.");
    if (L.kidMoves >= 14) return battleLose("Time's up! Remember: middle pawn, wake up your pieces, then castle. Try again!");
    say(!o.center ? 'Grab the middle with a pawn!' : o.dev < 3 ? 'Wake up another knight or bishop!' : 'Now castle your king to safety!');
    render(); return next();
  }
  if (w === 'w') return stepWin(st.goal === 'mate');
  if (w) return battleLose(w === 'draw' ? "It's a tie! Let's try again." : st.goal === 'mate' ? "Oh no, checkmate! Let's try again. You can do it!" : "Oh no, a monster made it! Let's try again.");
  if (st.goal !== 'mate' && !Engine.legal(G).length) { // stuck side skips its turn
    G.turn = Engine.opp(G.turn); G.ep = -1;
    if (!Engine.legal(G).length) return battleLose("Nobody can move! Let's try again.");
  }
  if (st.goal === 'mate' && Engine.inCheck(G, G.turn)) { SFX.check(); say(isBot(G.turn) ? 'Check! Nice!' : 'Check! Protect your king!'); }
  else if (m.captured && mover.c === 'w') say(pick(['Chomp!', 'Got one!', 'Nice!']));
  else if (m.captured && mover.c === 'b') say('Uh oh! Watch the Chomp Zone!');
  render(); next();
}
function battleLose(msg) {
  L.oops++; L.losses++; L.lock = true; SFX.check(); say(msg); logStep(false);
  const me = L; setTimeout(() => { if (L === me) startStep(); }, 2400);
}
function stepWin(isMate) {
  const st = L.st, me = L; L.lock = true;
  if ((st.type === 'collect' || st.type === 'chomp' || st.type === 'hungry') && st.par && L.moves > st.par + 1) L.wrong++;
  L.oops += L.wrong + (L.hints ? 1 : 0);
  logStep(true);
  SFX.win();
  const s = $('board').clientWidth; confetti(s / 2, s / 2, 40, s / G.W);
  bubble(pick(['YAY!', 'WOW!', 'GREAT!', 'SUPER!']), s / 2, s / 2);
  say(isMate ? 'Checkmate! You did it!' : pick(['You did it!', 'Awesome job!', 'Great thinking!', 'Way to go!', 'Super!']));
  L.idx++; renderLP();
  setTimeout(() => { if (L !== me) return; if (L.idx < L.l.steps.length) startStep(); else finishLesson(); }, 2000);
}
function finishLesson() {
  const stars = L.oops === 0 ? 3 : L.oops <= 2 ? 2 : 1, starsBefore = totalStars();
  let nxt = -1, line = `You did it! ${stars} star${stars > 1 ? 's' : ''}!`;
  if (L.l.mini) {
    PROG.mini[L.l.mini] = Math.max(PROG.mini[L.l.mini] || 0, stars); lstat(L.statId).done++;
    $('d-t').textContent = 'Great game!'; $('d-art').innerHTML = svgPiece(themeOf('w'), L.u.piece, 'w');
    line = `Great game! ${stars} star${stars > 1 ? 's' : ''}!`;
  } else if (L.l.practice) {
    PROG.prac.n++; PROG.prac.last = Date.now(); lstat('practice').done++;
    $('d-t').textContent = 'Practice done!'; $('d-art').innerHTML = UICON.dumbbell;
    line = `Great practice! ${stars} star${stars > 1 ? 's' : ''}!`;
  } else {
    PROG.done[L.l.id] = Math.max(PROG.done[L.l.id] || 0, stars); lstat(L.l.id).done++;
    if (L.jump) { // beat the boss early: the lessons before it count as done
      for (const l of L.u.lessons) if (l !== L.l && PROG.done[l.id] == null) PROG.done[l.id] = 1;
      line += ' You jumped ahead!';
    }
    nxt = L.i + 1 < ORDER.length ? L.i + 1 : -1;
    $('d-t').textContent = L.l.boss ? 'Boss beaten!' : 'Lesson done!';
    $('d-art').innerHTML = L.l.boss ? svgPiece(themeOf('w'), 'k', 'w') : lessonArt(L.l, L.u);
    if (L.l.boss && nxt >= 0 && ORDER[nxt].u !== L.u) {
      const nu = ORDER[nxt].u;
      line += nu.piece.length === 1 ? ` Next, meet the ${pieceName(themeOf('w'), nu.piece)}!` : ' Next, a brand new adventure!';
    }
    if (nxt < 0) line += ' You finished every lesson! You are a chess champion!';
  }
  saveProg(); prizeCheck(starsBefore);
  L.nextIdx = nxt;
  $('d-stars').innerHTML = [1, 2, 3].map(n => STARSVG(n <= stars)).join('');
  $('d-next').style.display = nxt >= 0 ? '' : 'none';
  $('ov-done').classList.add('on'); rain();
  for (let k = 0; k < stars; k++) tone({ f: 660 + k * 220, d: .2, type: 'triangle', v: .18, delay: .35 + k * .3 });
  say(line);
  snap();
}
$('d-next').addEventListener('click', () => { if (L && L.nextIdx >= 0) startLesson(L.nextIdx); });
$('d-again').addEventListener('click', () => { if (!L) return; if (L.l.mini) startMini(L.l.mini); else if (L.l.practice) startPractice(); else startLesson(L.i, false, true); });
$('d-map').addEventListener('click', () => { if (L && L.l.mini) showMinis(); else showLearn(); });

// ---------- lesson panel ----------
function renderLP() {
  if (!L || !L.st) return;
  const st = L.st;
  $('lp-prog').innerHTML = L.l.steps.map((_, k) => `<i class="${k < L.idx ? 'done' : k === L.idx ? 'now' : ''}"></i>`).join('');
  const gi = (svg, txt) => `<div class="gi">${svg}${txt != null ? `<b>${txt}</b>` : ''}</div>`;
  const kidPiece = () => { const p = G.board.find(p => p && p.c === 'w' && p.t !== 'k') || G.board.find(p => p && p.c === 'w'); return p ? svgPiece(themeOf('w'), p.t, 'w') : ''; };
  const monster = () => { const p = G.board.find(p => p && p.c === 'b'); return p ? svgPiece(themeOf('b'), p.t, 'b') : svgPiece(themeOf('b'), 'p', 'b'); };
  const items = Object.keys(L.items).map(k => L.items[k]);
  let g = '';
  switch (st.type) {
    case 'intro': g = gi(kidPiece()) + gi(STARSVG(true), Math.max(0, L.introMoves - L.moves)); break;
    case 'collect': case 'chomp':
      if (items.length) g += gi(items.includes('flag') ? ITEM.flag : ITEM.star, items.length);
      if (L.need) g += gi(monster(), Math.max(0, L.need - L.caps));
      if (st.hop) g += gi(FOOT, Math.max(0, st.par - L.moves));
      break;
    case 'quiz': g = gi(svgPiece(themeOf('w'), G.board[L.qsq].t, 'w')) + gi(`<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="rgba(98,210,111,.55)" stroke="#2fa84f" stroke-width="4"/></svg>`, `${L.found.size}/${L.answers.size}`); break;
    case 'pick': g = gi(monster()) + gi('', '?'); break;
    case 'check': case 'mate': g = gi(svgPiece(themeOf('b'), 'k', 'b')) + gi(UICON.crown); break;
    case 'escape': case 'safe': g = gi(st.type === 'escape' ? svgPiece(themeOf('w'), 'k', 'w') : kidPiece()) + gi(UICON.shield); break;
    case 'safecap': g = gi(kidPiece()) + gi(UICON.shield) + gi(monster()); break;
    case 'line': {
      const left = st.line.slice(L.ply).filter(p => !p.bot).length;
      g = gi(UICON.book) + gi(svgPiece(themeOf('w'), 'p', 'w'), left); break;
    }
    case 'best': g = gi(UICON.bolt) + gi('', L.phase === 2 ? '2' : '1'); break;
    case 'hungry': g = gi(svgPiece(themeOf('w'), st.piece, 'w')) + gi(svgPiece(themeOf('b'), 'p', 'b'), Quest.monsters(G)) + gi(FOOT, Math.max(0, st.par - L.moves)); break;
    case 'guard': { const p = G.board.find(p => p && p.id === L.targetId); g = (p ? gi(svgPiece(themeOf('w'), p.t, 'w')) : '') + gi(UICON.buddy); break; }
    case 'trade': g = gi(svgPiece(themeOf('b'), (G.board[L.target] || { t: 'p' }).t, 'b')) + gi(UICON.sword, L.swords) + gi(UICON.shield, L.shields); break;
    case 'mate2': g = gi(svgPiece(themeOf('b'), 'k', 'b')) + gi(UICON.crown, L.phase === 2 ? 1 : 2); break;
    case 'battle':
      if (st.goal === 'opening') {
        const o = openingState(), tick = on => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="${on ? '#45c35e' : 'rgba(0,0,0,.12)'}"/>${on ? '<path d="M12 21l6 6 11-13" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' : ''}</svg>`;
        g = gi(svgPiece(themeOf('w'), 'p', 'w')) + gi(tick(o.center)) + gi(svgPiece(themeOf('w'), 'n', 'w'), `${Math.min(o.dev, 3)}/3`) + gi(svgPiece(themeOf('w'), 'k', 'w')) + gi(tick(o.castled));
        if (thinking) g += '<div class="think" style="display:flex"><i></i><i></i><i></i></div>';
        break;
      }
      g = gi(svgPiece(themeOf('w'), 'k', 'w')) + gi('', 'vs') + gi(st.goal === 'mate' ? svgPiece(themeOf('b'), 'k', 'b') : monster(), st.goal === 'chompAll' ? Quest.monsters(G) : null);
      if (thinking) g += '<div class="think" style="display:flex"><i></i><i></i><i></i></div>';
      break;
  }
  $('lp-goal').innerHTML = g;
  $('lp-stuck').style.display = st.type === 'quiz' ? '' : 'none';
  $('lp-skip').style.display = st.type === 'trade' ? '' : 'none';
  $('lp-go').style.display = st.type === 'intro' && L.moves >= 1 ? '' : 'none'; // no skipping before trying it
  $('lp-hint').disabled = L.lock || G.turn !== 'w';
}
$('lp-say').addEventListener('click', () => { ac(); speakStep(); });
$('lp-redo').addEventListener('click', () => { if (!L || busy) return; SFX.undo(); startStep(); });
$('lp-go').addEventListener('click', () => { if (!L || L.lock || busy || (L.st.type === 'intro' && L.moves < 1)) return; stepWin(); });
$('lp-stuck').addEventListener('click', () => {
  if (!L || L.lock || L.st.type !== 'quiz') return;
  if (!L.answers.size) stepWin();
  else { L.wrong++; wobble(L.qsq); say('It can move! Look again.'); renderLP(); missed(); }
});
$('lp-hint').addEventListener('click', () => showHint(false));
function showHint(auto) {
  if (!L || L.lock || busy) return;
  const st = L.st;
  if (st.type === 'battle' && isBot(G.turn)) return;
  if (G.turn !== 'w') return;
  L.hints++; SFX.sparkle();
  const lead = auto ? 'Let me help! ' : '';
  if (st.type === 'quiz') {
    const miss = [...L.answers].find(s => !L.found.has(s));
    if (miss == null) { say(lead + 'It cannot go anywhere! Tap the stuck button.'); return; }
    hintMv = { from: miss, to: miss }; renderMarks(); say(lead + 'Look here!');
    return;
  }
  if (st.type === 'pick') { hintMv = { from: [...L.answers][0], to: L.target }; renderMarks(); say(lead + 'Look at this one!'); return; }
  if (st.type === 'intro') { select(G.board.findIndex(p => p && p.c === 'w')); say('Tap a glowing spot!'); return; }
  let m = null;
  if (st.type === 'line') { const p = st.line[L.ply]; m = p && !p.bot ? Quest.findMove(Engine, G, p.ok[0]) : null; }
  else if (st.type === 'best') { const sc = Engine.scoreMoves(G, st.depth || 3); m = sc.length ? sc[0].m : null; }
  else if (st.type === 'mate2') { const ms = Quest.mateIn(Engine, G, L.phase === 2 ? 1 : 2); m = ms[0] || null; }
  else if (st.type === 'battle' && st.goal === 'opening') m = openingHint();
  else if (st.type === 'hungry') { // search as deep as the board generator does (monsters + 4), or Hint can come up empty
    const left = G.board.filter(p => p && p.c === 'b').length, sol = Quest.solveSafe(Engine, G, Math.max(8, left + 4)); m = sol && sol[0]; }
  else if (st.type === 'battle' && st.goal === 'promote') m = Quest.winningMove(Engine, G, 'promote', 9) || Engine.hint(G);
  else if (st.type === 'trade') {
    if (!L.okSet.size) { const b = $('lp-skip'); b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); say(lead + 'This one is guarded. Tap Leave it!'); return; }
    m = Engine.legal(G).find(x => L.okSet.has(Quest.moveStr(G, x)));
  }
  else if (st.type === 'battle' && st.goal === 'mate') m = Quest.mateIn(Engine, G, 1)[0] || (G.board.filter(Boolean).length <= 5 && Quest.mateIn(Engine, G, 2)[0]) || (Quest.loneKing(G) ? Quest.squeezeHint(Engine, G) : Engine.hint(G));
  else if (st.type === 'collect' || st.type === 'chomp') { const sol = Quest.solve(Engine, G, Object.keys(L.items).map(Number), Math.max(0, L.need - L.caps), 8); m = sol && sol[0]; }
  else if (st.type === 'battle') m = (st.goal === 'chompAll' && Quest.winningMove(Engine, G, st.goal, 9)) || Engine.hint(G);
  else m = Engine.legal(G).find(x => goodFor(st, x));
  if (!m) { say("Hmm. Let's start over!"); return; }
  hintMv = m; sel = m.from; selMoves = Engine.legal(G, m.from); $('lp-hint').dataset.promo = m.promo || ''; render(); say(lead + 'Try this one!');
}
function goodFor(st, m) {
  const mover = G.board[m.from]; Engine.make(G, m); let ok = false;
  if (st.type === 'check') ok = Engine.inCheck(G, 'b');
  else if (st.type === 'mate') ok = Engine.status(G).result === 'mate';
  else if (st.type === 'escape') ok = true;
  else if (st.type === 'safe') ok = mover.id === L.threatId && !Engine.attacked(G, m.to, 'b');
  else if (st.type === 'safecap') ok = !!m.captured && !Engine.attacked(G, m.to, 'b');
  else if (st.type === 'guard') { const t = G.board.findIndex(p => p && p.id === L.targetId); ok = mover.id !== L.targetId && t >= 0 && (Engine.attacked(G, t, 'w') || !Engine.attacked(G, t, 'b')); }
  Engine.unmake(G); return ok;
}

// ---------- grown-ups: hold-to-open gate, then the stats page ----------
let gateT = null;
function openGate() { ac(); $('ov-gate').classList.add('on'); $('gate-btn').classList.remove('hold'); }
function gateDown(e) {
  e.preventDefault(); const b = $('gate-btn'); b.classList.add('hold');
  gateT = setTimeout(() => { b.classList.remove('hold'); $('ov-gate').classList.remove('on'); showGrown(); }, 2000);
}
function gateUp() { clearTimeout(gateT); $('gate-btn').classList.remove('hold'); }
$('gate-btn').addEventListener('pointerdown', gateDown);
for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) $('gate-btn').addEventListener(ev, gateUp);
$('gate-x').addEventListener('click', () => { gateUp(); $('ov-gate').classList.remove('on'); });

const TYPE_WORD = { intro: 'Meet the piece', collect: 'Collect stars', chomp: 'Chomp monsters', quiz: 'Where can it go?', pick: 'Which piece can chomp?', check: 'Give check', mate: 'Checkmate in one', escape: 'Escape check', safe: 'Run to safety', safecap: 'Safe capture', guard: 'Guard a friend', trade: 'Good trade or bad trade?', hungry: 'Hungry piece (mini-game)', battle: 'Boss battle', line: 'Opening moves', best: 'Find the best move', mate2: 'Checkmate in two' };
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mins = ms => ms < 60000 ? Math.round(ms / 1000) + ' s' : Math.round(ms / 60000) + ' min';
const day = t => { if (!t) return '–'; const d = new Date(t); return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); };
function showGrown() { show('grown'); drawGrown(); snap(); }
function drawGrown() {
  const ls = id => PROG.ls[id] || { plays: 0, wrong: 0, hints: 0, ms: 0, last: 0 };
  const allMs = Object.keys(PROG.ls).reduce((a, k) => a + PROG.ls[k].ms, 0);
  const done = ORDER.filter(o => PROG.done[o.l.id] != null).length;
  const g = PROG.games, wins = g.filter(x => x.res === 'win').length;
  const tile = (n, lab) => `<div class="gt"><b>${n}</b><span>${lab}</span></div>`;
  let h = `<div class="gtiles">${tile(totalStars(), 'stars')}${tile(`${done}/${ORDER.length}`, 'lessons done')}${tile(mins(allMs), 'time in lessons')}${tile(PROG.prac.n, 'practice sessions')}${tile(`${wins}/${g.length}`, 'games won')}</div>`;

  // needs practice: steps with the most mistakes per try
  const weak = Object.keys(PROG.ss).map(k => ({ k, s: PROG.ss[k] })).filter(x => x.s.tries && (x.s.wrong + x.s.hints) > 0)
    .map(x => ({ ...x, rate: (x.s.wrong + x.s.hints) / x.s.tries })).sort((a, b) => b.rate - a.rate).slice(0, 6);
  const stepOf = k => { for (const o of ORDER) for (const st of o.l.steps) if (st.key === k) return { st, o }; return null; };
  h += `<h3>Needs practice</h3>`;
  h += weak.length ? `<div class="glist">${weak.map(x => { const f = stepOf(x.k); if (!f) return ''; return `<div class="grow"><div class="gic">${unitArt(f.o.u)}</div><div><b>${esc(f.o.u.title)}: ${esc(TYPE_WORD[f.st.type])}</b><span>${esc(f.o.l.title)} · ${x.s.wrong} mistake${x.s.wrong === 1 ? '' : 's'}, ${x.s.hints} hint${x.s.hints === 1 ? '' : 's'} in ${x.s.tries} tr${x.s.tries === 1 ? 'y' : 'ies'}</span></div></div>`; }).join('')}</div><p class="gnote">The Practice button on the lessons screen brings these back first.</p>`
    : `<p class="gnote">Nothing yet. Mistakes and hints will show up here once lessons are played.</p>`;

  // piece mastery: accuracy on "where can it go?" taps, per unit
  h += `<h3>How well each piece is known</h3><div class="glist">`;
  for (const u of visUnits()) {
    let good = 0, bad = 0, tries = 0;
    for (const l of u.lessons) for (const st of l.steps) { const s = PROG.ss[st.key]; if (!s) continue; tries += s.tries; good += s.good; if (st.type === 'quiz' || st.type === 'pick') bad += s.wrong; }
    const pct = good + bad ? Math.round(100 * good / (good + bad)) : null;
    h += `<div class="grow"><div class="gic">${unitArt(u)}</div><div class="gbar"><b>${esc(u.title)}</b><div class="pbar"><i style="width:${pct == null ? 0 : pct}%"></i></div><span>${pct == null ? 'Not practiced yet' : `${pct}% of quiz taps right`}${tries ? ` · ${tries} step${tries === 1 ? '' : 's'} played` : ''}</span></div></div>`;
  }
  h += `</div>`;

  // lesson table
  h += `<h3>Every lesson</h3><div class="scroll"><table class="gtab"><thead><tr><th>Lesson</th><th>Stars</th><th>Plays</th><th>Mistakes</th><th>Hints</th><th>Time</th><th>Last</th></tr></thead><tbody>`;
  for (const o of ORDER) {
    const s = ls(o.l.id), st = PROG.done[o.l.id];
    h += `<tr><td>${esc(o.u.title)} · ${esc(o.l.title)}</td><td>${st == null ? '–' : '★'.repeat(st)}</td><td>${s.plays}</td><td>${s.wrong}</td><td>${s.hints}</td><td>${s.ms ? mins(s.ms) : '–'}</td><td>${day(s.last)}</td></tr>`;
  }
  h += `</tbody></table></div>`;

  // recent games
  h += `<h3>Recent games</h3>`;
  h += g.length ? `<div class="scroll"><table class="gtab"><thead><tr><th>Date</th><th>Board</th><th>Against</th><th>Result</th><th>Moves</th></tr></thead><tbody>${g.slice(0, 10).map(x => `<tr><td>${day(x.t)}</td><td>${x.board === 'mini' ? '5×5' : '8×8'}</td><td>${x.opp === 'bot' ? 'Bot level ' + x.level : 'Grown-up' + (x.hcap && x.hcap !== 'none' ? ' (handicap)' : '')}</td><td>${x.res === 'win' ? 'Kid won' : x.res === 'loss' ? 'Kid lost' : 'Tie'}</td><td>${Math.ceil(x.n / 2)}</td></tr>`).join('')}</tbody></table></div>`
    : `<p class="gnote">No finished games yet.</p>`;

  // settings
  h += `<h3>Settings</h3><div class="gset">
    <button class="btn" id="g-all">${PROG.all ? 'Lock lessons in order again' : 'Unlock all lessons'}</button>
    <button class="btn" id="g-copy">Copy a progress report</button>
    <button class="btn" id="g-reset">Reset all progress</button>
  </div><p class="gnote" id="g-msg"></p>`;
  $('gbody').innerHTML = h;
  drawPlayers();
}
$('gbody').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'g-all') { PROG.all = !PROG.all; saveProg(); drawGrown(); }
  if (b.id === 'g-copy') {
    const lines = [`Chomp Chess progress, ${new Date().toLocaleDateString()}`, `Stars: ${totalStars()} · Lessons done: ${ORDER.filter(o => PROG.done[o.l.id] != null).length}/${ORDER.length} · Practice sessions: ${PROG.prac.n}`];
    for (const o of ORDER) { const s = PROG.ls[o.l.id]; if (s && s.plays) lines.push(`${o.u.title} · ${o.l.title}: ${PROG.done[o.l.id] || 0} stars, ${s.plays} plays, ${s.wrong} mistakes, ${s.hints} hints`); }
    try { navigator.clipboard.writeText(lines.join('\n')).then(() => { $('g-msg').textContent = 'Copied.'; }, () => { $('g-msg').textContent = 'Copying is blocked here.'; }); } catch (err) { $('g-msg').textContent = 'Copying is blocked here.'; }
  }
  if (b.id === 'g-reset') {
    if (b.dataset.sure) { for (const k of ['done', 'ls', 'ss']) PROG[k] = {}; PROG.games = []; PROG.prac = { n: 0, last: 0 }; PROG.all = false; saveProg(); drawGrown(); $('g-msg').textContent = 'Progress reset.'; }
    else { b.dataset.sure = '1'; b.textContent = 'Tap again to erase everything'; }
  }
});
$('g-back').addEventListener('click', () => showLearn());
