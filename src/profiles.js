// ====================== PROFILES & PRIZES ======================
const AVS = [
  ['army', 'p', 'w', '#ffe08a'], ['monster', 'p', 'b', '#e3d3ff'], ['army', 'n', 'w', '#bfe8ff'], ['monster', 'n', 'w', '#bff3ea'],
  ['army', 'r', 'b', '#cdf2b5'], ['monster', 'q', 'b', '#ffd0e2'], ['monster', 'k', 'w', '#ffdcb8'], ['army', 'b', 'w', '#e4e4ff'],
];
const avatarSvg = i => { const a = AVS[i % AVS.length]; return `<span class="avb" style="background:${a[3]}">${svgPiece(a[0], a[1], a[2])}</span>`; };
const kidColor = () => (mode === 'lesson' ? 'w' : (S.side || 'w'));
const skinFor = p => (p.c === kidColor() && PROG.prize.skin) || '';

function drawWho() {
  const p = curProfile(), html = avatarSvg(p.av) + `<b>${esc(p.name)}</b>`;
  for (const id of ['who', 'l-who']) { const e = $(id); if (e) e.innerHTML = html; }
  const fresh = PRIZES.filter(prizeOpen).length - PROG.seen;
  const b = $('l-prize'); if (b) b.classList.toggle('new', fresh > 0);
}
// ---------- who's playing? ----------
let newAv = 0, newTrack = 'little';
function openWho() {
  ac();
  const list = PROFILES.list.map(p => `<button class="pbtn${p.id === PROFILES.cur ? ' cur' : ''}" data-id="${p.id}">${avatarSvg(p.av)}<span>${esc(p.name)}</span></button>`).join('');
  $('who-list').innerHTML = list + (PROFILES.list.length < 4 ? `<button class="pbtn add" id="who-add"><span class="avb plus">+</span><span>New player</span></button>` : '');
  $('who-new').hidden = true; $('who-list').hidden = false;
  $('ov-who').classList.add('on'); say("Who's playing?");
}
function drawNewForm() {
  $('who-avs').innerHTML = AVS.map((_, i) => `<button class="avpick${i === newAv ? ' on' : ''}" data-av="${i}" aria-label="Picture ${i + 1}">${avatarSvg(i)}</button>`).join('');
  for (const t of ['little', 'big']) $('who-' + t).setAttribute('aria-pressed', String(newTrack === t));
}
$('who').addEventListener('click', openWho);
$('l-who').addEventListener('click', openWho);
$('ov-who').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.id) {
    switchProfile(b.dataset.id); SFX.select(); say(`Hi, ${curProfile().name}!`);
    $('ov-who').classList.remove('on');
    if (screen === 'learn') drawPath(); else if (screen === 'home') drawHome(); else showLearn();
    snap(); return;
  }
  if (b.id === 'who-add') { newAv = PROFILES.list.length % AVS.length; newTrack = 'little'; $('who-name').value = ''; drawNewForm(); $('who-list').hidden = true; $('who-new').hidden = false; say('Pick your picture!'); return; }
  if (b.dataset.av != null) { newAv = +b.dataset.av; SFX.select(); drawNewForm(); return; }
  if (b.id === 'who-little' || b.id === 'who-big') { newTrack = b.id === 'who-big' ? 'big' : 'little'; drawNewForm(); return; }
  if (b.id === 'who-go') {
    const n = PROFILES.list.length + 1, id = 'p' + Date.now().toString(36);
    const name = ($('who-name').value || '').trim().slice(0, 16) || 'Player ' + n;
    PROFILES.list.push({ id, name, av: newAv, track: newTrack }); switchProfile(id);
    SFX.win(); say(`Welcome, ${name}!`); $('ov-who').classList.remove('on');
    if (screen === 'home') drawHome(); else showLearn(); snap(); return;
  }
  if (b.id === 'who-x') $('ov-who').classList.remove('on');
});
$('who-form').addEventListener('submit', e => e.preventDefault());

// ---------- prize shelf ----------
const PRIZE_ART = {
  disco: `<svg viewBox="0 0 100 100" stroke="${K}" stroke-width="3"><path d="M50 4v14" /><circle cx="50" cy="52" r="32" fill="#c9d3e6"/>${[0, 1, 2, 3, 4].map(r => [0, 1, 2, 3, 4, 5].map(c => `<rect x="${24 + c * 9}" y="${26 + r * 10}" width="8" height="9" fill="${['#ffd23f', '#4cb8ff', '#ff5a4e', '#b07dff', '#62d26f'][(r + c) % 5]}" stroke="none" opacity=".75"/>`).join('')).join('')}<circle cx="50" cy="52" r="32" fill="none"/></svg>`,
  rocket: `<svg viewBox="0 0 100 100" stroke="${K}" stroke-width="3" stroke-linejoin="round"><path d="M50 6c18 14 22 36 14 58H36C28 42 32 20 50 6z" fill="#fff"/><circle cx="50" cy="34" r="8" fill="#4cb8ff"/><path d="M36 64l-12 14 16-4zM64 64l12 14-16-4z" fill="#ff5a4e"/><path d="M42 70q8 22 16 0" fill="#ffd23f"/></svg>`,
  party: `<svg viewBox="0 0 100 100" stroke="${K}" stroke-width="3" stroke-linejoin="round">${[['#ff5a4e', 30, 36], ['#ffd23f', 52, 28], ['#4cb8ff', 70, 40], ['#62d26f', 42, 50]].map(([c, x, y]) => `<path d="M${x} ${y + 18}q4 16 -4 30" fill="none" stroke-width="2"/><ellipse cx="${x}" cy="${y}" rx="12" ry="15" fill="${c}"/>`).join('')}</svg>`,
};
function drawPrizes() {
  const stars = totalStars();
  $('prize-n').innerHTML = STARSVG(true) + stars;
  $('prize-list').innerHTML = PRIZES.map(p => {
    const open = stars >= p.stars, on = p.kind === 'skin' ? PROG.prize.skin === p.id : !!PROG.prize.caps[p.id];
    const art = p.kind === 'skin' ? `<span class="pc-skin" data-skin="${p.id}"><span class="spr">${svgPiece(themeOf('w'), 'k', 'w')}</span></span>` : PRIZE_ART[p.id];
    return `<button class="prize${open ? '' : ' locked'}${on ? ' on' : ''}" data-p="${p.id}" aria-pressed="${on}">${art}${open ? (on ? '<span class="tick">✓</span>' : '') : `<span class="need">${LOCK}<b>${p.stars}</b></span>`}</button>`;
  }).join('');
}
function openPrizes() {
  ac(); PROG.seen = PRIZES.filter(prizeOpen).length; saveProg(); drawWho();
  drawPrizes(); $('ov-prize').classList.add('on'); say('Your prize shelf! Tap a prize to use it.');
}
$('l-prize').addEventListener('click', openPrizes);
$('prize-x').addEventListener('click', () => $('ov-prize').classList.remove('on'));
$('prize-list').addEventListener('click', e => {
  const b = e.target.closest('.prize'); if (!b) return;
  const p = PRIZES.find(x => x.id === b.dataset.p);
  if (!prizeOpen(p)) { SFX.wobble(); say(`Collect ${p.stars} stars to unlock this one!`); return; }
  if (p.kind === 'skin') PROG.prize.skin = PROG.prize.skin === p.id ? '' : p.id;
  else PROG.prize.caps[p.id] = !PROG.prize.caps[p.id];
  saveProg(); SFX.sparkle(); drawPrizes();
  say(p.kind === 'skin' ? (PROG.prize.skin ? 'New look for your team!' : 'Back to normal!') : (PROG.prize.caps[p.id] ? 'New chomp move unlocked!' : 'Turned off.'));
});
// called after stars change: celebrate newly reached prizes
function prizeCheck(before) {
  const now = totalStars(), got = PRIZES.filter(p => before < p.stars && now >= p.stars);
  if (got.length) setTimeout(() => say('You unlocked a new prize! Look at your prize shelf.'), 2600);
  drawWho();
}

// ---------- bonus captures (prizes) ----------
CAP.disco = async function (c) {
  const { el, vEl, vSpr, d, s, cx, cy } = c;
  SFX.move(); await A(el, [tr(0, 0), tr(d.x * .6, d.y * .6)], { duration: 300 });
  [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone({ f, d: .12, type: 'square', v: .05, delay: i * .1 }));
  for (let i = 0; i < 4; i++) { const n = fx('♪', cx + (i - 1.5) * s * .35, cy - s * .5, s * .3, s * .3); if (n) { n.style.cssText += `;font:900 ${s * .3}px system-ui;color:${CONF[i]}`; A(n, [tr(0, 0), { ...tr(0, -s * .8), opacity: 0 }], { duration: 900, delay: i * 120 }).then(() => n.remove()); } }
  await A(vSpr, [{ transform: 'rotate(0) scale(1)', filter: 'hue-rotate(0deg)' }, { transform: 'rotate(360deg) scale(1.1)', filter: 'hue-rotate(180deg)' }, { transform: 'rotate(1080deg) scale(0)', filter: 'hue-rotate(360deg)' }], { duration: 900, easing: 'ease-in' });
  A(vEl, [{ opacity: 1 }, { opacity: 0 }], { duration: 60 }); confetti(cx, cy, 16, s); bubble('DISCO!', cx, cy - s * .7);
  await A(el, [tr(d.x * .6, d.y * .6), tr(d.x, d.y)], { duration: 260 });
};
CAP.rocket = async function (c) {
  const { el, vEl, d, s, cx, cy } = c;
  const r = fx(PRIZE_ART.rocket, cx, cy + s * .3, s * .5, s * .5);
  SFX.whoosh(); await A(r, [{ ...tr(0, s * .4), opacity: 0 }, { ...tr(0, 0), opacity: 1 }], { duration: 300 });
  SFX.boom(); puff(cx, cy + s * .35, s, 6);
  A(r, [tr(0, 0), tr(0, -s * 4)], { duration: 700, easing: 'ease-in' }).then(() => r.remove());
  A(vEl, [tr(0, 0, 'rotate(0)'), { ...tr(s * .2, -s * 4, 'rotate(40deg)'), opacity: 0 }], { duration: 760, easing: 'ease-in' });
  bubble('BLAST OFF!', cx, cy - s * .7);
  await wait(420); SFX.move();
  await A(el, [tr(0, 0), tr(d.x, d.y)], { duration: 360 });
};
CAP.party = async function (c) {
  const { el, vEl, vSpr, d, s, cx, cy } = c;
  SFX.move(); await A(el, [tr(0, 0), tr(d.x * .55, d.y * .55)], { duration: 300 });
  SFX.pop(); confetti(cx, cy, 34, s); bubble('PARTY!', cx, cy - s * .7);
  A(vSpr, [{ transform: 'scale(1)' }, { transform: 'scale(0)' }], { duration: 200 });
  const cols = ['#ff5a4e', '#ffd23f', '#4cb8ff', '#62d26f'];
  for (let i = 0; i < 4; i++) {
    const b = fx(`<svg viewBox="0 0 30 50"><path d="M15 30q3 10 -2 20" fill="none" stroke="${K}" stroke-width="1.5"/><ellipse cx="15" cy="15" rx="11" ry="14" fill="${cols[i]}" stroke="${K}" stroke-width="2"/></svg>`, cx + (i - 1.5) * s * .22, cy, s * .3, s * .5);
    if (b) A(b, [tr(0, 0), { ...tr((i - 1.5) * s * .3, -s * 3.2), opacity: 0 }], { duration: 1300, delay: i * 90, easing: 'ease-in' }).then(() => b.remove());
  }
  await wait(380); A(vEl, [{ opacity: 1 }, { opacity: 0 }], { duration: 60 });
  await A(el, [tr(d.x * .55, d.y * .55), tr(d.x, d.y)], { duration: 260 });
};
const bonusCaps = moverColor => (moverColor === kidColor() ? Object.keys(PROG.prize.caps).filter(k => PROG.prize.caps[k] && CAP[k] && prizeOpen(PRIZES.find(p => p.id === k))) : []);

// ---------- grown-ups: players ----------
function drawPlayers() {
  const box = document.createElement('div');
  box.innerHTML = `<h3>Players</h3><div class="glist">${PROFILES.list.map(p => `<div class="grow prow" data-id="${p.id}"><div class="gic">${avatarSvg(p.av)}</div><div class="pedit">
    <label>Name <input type="text" class="pname" value="${esc(p.name)}" maxlength="16"></label>
    <div class="ptrack"><button class="btn${p.track === 'little' ? ' sel' : ''}" data-t="little">Ages 5–6</button><button class="btn${p.track === 'big' ? ' sel' : ''}" data-t="big">Ages 7–10 (all lessons)</button>${PROFILES.list.length > 1 ? '<button class="btn pdel">Remove</button>' : ''}</div>
    ${p.id === PROFILES.cur ? '<span>Playing now · the numbers above are for this player</span>' : ''}</div></div>`).join('')}</div>`;
  $('gbody').appendChild(box);
}
$('gbody').addEventListener('change', e => {
  const row = e.target.closest('.prow'); if (!row || !e.target.classList.contains('pname')) return;
  const p = PROFILES.list.find(x => x.id === row.dataset.id); p.name = e.target.value.trim().slice(0, 16) || p.name; saveProfiles(); drawWho();
});
$('gbody').addEventListener('click', e => {
  const b = e.target.closest('.prow button'); if (!b) return;
  const row = b.closest('.prow'), p = PROFILES.list.find(x => x.id === row.dataset.id);
  if (b.dataset.t) { p.track = b.dataset.t; saveProfiles(); if (p.id === PROFILES.cur) buildOrder(); drawGrown(); return; }
  if (b.classList.contains('pdel')) {
    if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Tap again to remove ' + p.name; return; }
    PROFILES.list = PROFILES.list.filter(x => x !== p);
    try { localStorage.removeItem(LEGACY + ':' + p.id); localStorage.removeItem('chompchess.game.v1:' + p.id); } catch (err) {}
    if (PROFILES.cur === p.id) switchProfile(PROFILES.list[0].id); else saveProfiles();
    drawGrown();
  }
});
