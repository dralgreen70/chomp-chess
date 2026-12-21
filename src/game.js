// ====================== SPRITES ======================
const K = '#2a2233';
const PAL = {
  army: { w: ['#e3bb6b', '#b38a3a', '#f5dca4'], b: ['#62ad40', '#3e7c27', '#93d36f'] },
  monster: { w: ['#3fd0c0', '#1d9c8e', '#b2f3eb'], b: ['#b27dff', '#7b44df', '#e0caff'] },
  classic: { w: ['#fbf7ee', '#d6ccb6', '#ffffff'], b: ['#3c3a4a', '#24232e', '#6e6c80'] },
};
const eye = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + r * .18}" cy="${y + r * .15}" r="${r * .5}" fill="${K}" stroke="none"/><circle cx="${x + r * .35}" cy="${y - r * .1}" r="${r * .17}" fill="#fff" stroke="none"/>`;
const dot = (x, y, r = 2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K}" stroke="none"/>`;
const star = (cx, cy, R, r = R * .45) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(1) + ' ' + (cy + q * Math.sin(a)).toFixed(1); } return d + 'Z'; };
const shadow = `<ellipse cx="50" cy="91" rx="30" ry="5" fill="rgba(0,0,0,.2)" stroke="none"/>`;
const base = D => `<ellipse cx="50" cy="86" rx="25" ry="7" fill="${D}"/>`;
const legs = (M, y = 62, h = 22) => `<rect x="40" y="${y}" width="9" height="${h}" rx="3" fill="${M}"/><rect x="51" y="${y}" width="9" height="${h}" rx="3" fill="${M}"/>`;

const ART = {
  army: {
    p: ([M, D, L]) => `<g transform="translate(50 92) scale(.88) translate(-50 -92)">${shadow}${base(D)}${legs(M)}<rect x="35" y="42" width="30" height="26" rx="9" fill="${M}"/><path d="M66 16l6 2-6 46-6-1z" fill="${D}"/><circle cx="50" cy="33" r="11" fill="${L}"/><path d="M36 32a14 13 0 0 1 28 0z" fill="${D}"/><rect x="33" y="29" width="34" height="5" rx="2.5" fill="${D}"/>${dot(46, 37)}${dot(54, 37)}<path d="M46 41q4 3 8 0" fill="none" stroke-width="2"/></g>`,
    r: ([M, D, L]) => `${shadow}<rect x="10" y="62" width="80" height="25" rx="12.5" fill="${D}"/>${[24, 41, 59, 76].map(x => `<circle cx="${x}" cy="74.5" r="6.5" fill="${L}"/>`).join('')}<rect x="16" y="47" width="68" height="17" rx="5" fill="${M}"/><circle cx="50" cy="22" r="8" fill="${L}"/><path d="M41 22a9 8.5 0 0 1 18 0z" fill="${D}"/>${dot(47, 24, 1.6)}${dot(53, 24, 1.6)}<path d="M29 47q0-18 21-18t21 18z" fill="${M}"/><rect x="62" y="32" width="32" height="8" rx="3" fill="${D}"/><path d="${star(32, 55.5, 5)}" fill="${L}" stroke-width="1.5"/>`,
    n: ([M, D, L]) => `<path d="M12 44L44 66M50 44V62M88 44L56 66" fill="none" stroke-width="2"/><path d="M8 44Q50-8 92 44q-10.5-7-21 0q-10.5-7-21 0q-10.5-7-21 0q-10.5-7-21 0z" fill="${L}"/><path d="M50 5Q36 22 29 43M50 5Q64 22 71 43" fill="none" stroke-width="2"/><rect x="39" y="78" width="7" height="13" rx="3" fill="${M}" transform="rotate(14 42 78)"/><rect x="54" y="78" width="7" height="13" rx="3" fill="${M}" transform="rotate(-14 58 78)"/><rect x="40" y="64" width="20" height="18" rx="7" fill="${M}"/><circle cx="50" cy="58" r="8.5" fill="${L}"/><path d="M40.5 57a9.5 9 0 0 1 19 0z" fill="${D}"/>${dot(47, 60, 1.6)}${dot(53, 60, 1.6)}`,
    b: ([M, D, L]) => `${shadow}${base(D)}<path d="M18 82L86 14" stroke="#ff3b3b" stroke-width="2.5" stroke-dasharray="3 4" fill="none"/>${legs(M, 64, 20)}<rect x="35" y="44" width="30" height="26" rx="9" fill="${M}"/><rect x="20" y="46" width="60" height="7" rx="3" fill="${D}" transform="rotate(-45 50 50)"/><rect x="47" y="36" width="13" height="7" rx="3" fill="${K}" transform="rotate(-45 53 40)"/><circle cx="86" cy="14" r="5" fill="#ff3b3b"/><circle cx="48" cy="33" r="11" fill="${L}"/><path d="M35 30q2-12 16-12q12 0 12 9q-14-3-28 3z" fill="${D}"/><path d="M41 35h5" fill="none" stroke-width="2.5"/>${dot(53, 35)}<path d="M45 40h6" fill="none" stroke-width="2"/>`,
    q: ([M, D, L]) => `${shadow}${base(D)}<path d="M31 44L22 86h56l-9-42z" fill="${D}"/>${legs(M, 62, 24)}<rect x="34" y="40" width="32" height="28" rx="9" fill="${M}"/><circle cx="43" cy="52" r="3.5" fill="#ffd23f" stroke-width="1.5"/><circle cx="51" cy="52" r="3.5" fill="#ff5a4e" stroke-width="1.5"/><path d="M63 44L88 32v26L63 50z" fill="${L}"/><circle cx="50" cy="29" r="11" fill="${L}"/><path d="M36 25q14-16 28 0v3H36z" fill="${D}"/><rect x="33" y="25" width="35" height="5" rx="2.5" fill="${K}" stroke="none"/><path d="${star(50, 17, 5.5)}" fill="#ffd23f" stroke-width="1.5"/>${dot(46, 32)}${dot(54, 32)}<path d="M43 37q7 4 14 0" fill="none" stroke-width="3.5"/>`,
    k: ([M, D, L]) => `${shadow}${base(D)}<path d="M76 10V86" fill="none" stroke-width="3"/><path d="M78 12h17l-5 7 5 7H78z" fill="#ff5a4e"/>${legs(M, 63, 22)}<rect x="33" y="42" width="32" height="27" rx="9" fill="${M}"/><rect x="60" y="46" width="18" height="7" rx="3.5" fill="${M}"/><rect x="33" y="58" width="32" height="5" fill="${D}"/><path d="${star(49, 60.5, 4)}" fill="#ffd23f" stroke-width="1.2"/><circle cx="49" cy="33" r="11" fill="${L}"/><path d="M35 32a14 13 0 0 1 28 0z" fill="${D}"/><path d="M37 22V7l6 7 6-10 6 10 6-7v15z" fill="#ffd23f"/>${dot(45, 36)}${dot(53, 36)}<path d="M45 40q4 3 8 0" fill="none" stroke-width="2"/>`,
  },
  monster: {
    p: ([M, D, L]) => `<g transform="translate(50 92) scale(.9) translate(-50 -92)">${shadow}<ellipse cx="38" cy="85" rx="9" ry="5" fill="${D}"/><ellipse cx="62" cy="85" rx="9" ry="5" fill="${D}"/><path d="M50 40Q48 28 55 23" fill="none"/><circle cx="56" cy="22" r="5" fill="${L}"/><path d="M26 82Q20 42 50 40Q80 42 74 82Z" fill="${M}"/><circle cx="36" cy="72" r="3.5" fill="${L}" stroke="none"/><circle cx="66" cy="68" r="3" fill="${L}" stroke="none"/>${eye(50, 58, 11)}<path d="M40 74q10 7 20 0z" fill="#fff"/></g>`,
    r: ([M, D, L]) => `${shadow}<rect x="12" y="68" width="76" height="20" rx="10" fill="${D}"/>${[25, 42, 58, 75].map(x => `<circle cx="${x}" cy="78" r="5" fill="${L}"/>`).join('')}<rect x="20" y="14" width="13" height="14" rx="3" fill="${M}"/><rect x="43.5" y="14" width="13" height="14" rx="3" fill="${M}"/><rect x="67" y="14" width="13" height="14" rx="3" fill="${M}"/><rect x="16" y="22" width="68" height="50" rx="11" fill="${M}"/><circle cx="25" cy="64" r="3" fill="${L}" stroke="none"/><circle cx="76" cy="34" r="3.5" fill="${L}" stroke="none"/>${eye(37, 40, 7.5)}${eye(63, 40, 7.5)}<path d="M28 29l15 5M72 29l-15 5" fill="none" stroke-width="4.5" stroke-linecap="round"/><rect x="30" y="52" width="40" height="13" rx="5" fill="${K}"/><path d="M34 52l3.5 6 3.5-6M46.5 52l3.5 6 3.5-6M59 52l3.5 6 3.5-6" fill="#fff" stroke="none"/>`,
    n: ([M, D, L]) => `${shadow}<path d="M10 22q6-9 12 0M80 14q6-9 12 0" fill="none" stroke-width="2.5" stroke-linecap="round"/><path d="M26 86Q10 72 24 60L36 70Q30 78 38 86z" fill="${D}"/><path d="M74 86Q90 72 76 60L64 70Q70 78 62 86z" fill="${D}"/><circle cx="34" cy="40" r="12" fill="${M}"/><circle cx="66" cy="40" r="12" fill="${M}"/><ellipse cx="50" cy="64" rx="29" ry="22" fill="${M}"/><ellipse cx="50" cy="72" rx="16" ry="10" fill="${L}" stroke="none"/>${eye(34, 40, 7.5)}${eye(66, 40, 7.5)}<path d="M31 60Q50 76 69 60" fill="#ff7a8a"/>`,
    b: ([M, D, L]) => `${shadow}<path d="M58 36L94 6M42 36L6 6" stroke="#ff3b3b" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M58 36L94 6M42 36L6 6" stroke="#ffd0d0" stroke-width="1.5" fill="none"/><ellipse cx="40" cy="86" rx="8" ry="4.5" fill="${D}"/><ellipse cx="60" cy="86" rx="8" ry="4.5" fill="${D}"/><path d="M50 14Q77 40 75 68Q73 86 50 86Q27 86 25 68Q23 40 50 14z" fill="${M}"/><path d="M36 66q14 6 28 0M38 74q12 5 24 0" fill="none" stroke="${L}" stroke-width="3"/><circle cx="50" cy="44" r="14" fill="#fff"/><circle cx="50" cy="44" r="7" fill="#ff3b3b" stroke="none"/><circle cx="50" cy="44" r="3" fill="${K}" stroke="none"/><path d="M42 58l4 4 4-4 4 4 4-4" fill="none" stroke-width="2.5"/>`,
    q: ([M, D, L]) => `${shadow}<path d="M30 32Q14 14 22 2Q32 18 40 24z" fill="${L}"/><path d="M70 32Q86 14 78 2Q68 18 60 24z" fill="${L}"/><path d="M14 86Q10 30 50 24Q90 30 86 86z" fill="${M}"/><path d="M39 25l4-9 7 6 7-6 4 9z" fill="#ffd23f" stroke-width="2"/><circle cx="24" cy="70" r="4" fill="${L}" stroke="none"/><circle cx="77" cy="74" r="5" fill="${L}" stroke="none"/><circle cx="72" cy="60" r="2.5" fill="${L}" stroke="none"/>${eye(35, 48, 7.5)}${eye(65, 48, 7.5)}${eye(50, 37, 6)}<path d="M29 62Q50 84 71 62z" fill="${K}"/><path d="M35 63l4 7 4-6M57 63l4 6 4-7" fill="#fff" stroke="none"/>`,
    k: ([M, D, L]) => `${shadow}<path d="M22 54Q16 86 30 88h40q14-2 8-34z" fill="#ff5a4e"/><ellipse cx="38" cy="86" rx="9" ry="5" fill="${D}"/><ellipse cx="62" cy="86" rx="9" ry="5" fill="${D}"/><ellipse cx="50" cy="60" rx="28" ry="25" fill="${M}"/><path d="M31 40V16l9.5 10L50 10l9.5 16L69 16v24z" fill="#ffd23f"/><circle cx="50" cy="31" r="3.5" fill="#ff5a4e" stroke-width="1.5"/>${eye(40, 56, 7.5)}${eye(60, 56, 7.5)}<path d="M38 70q12 9 24 0" fill="none" stroke-width="3"/><path d="M44 72.5v4h4v-2.5M52 74.5v2h4v-4" fill="#fff" stroke-width="1.5"/>`,
  },
  classic: {
    p: ([M]) => `${shadow}<rect x="26" y="76" width="48" height="11" rx="4" fill="${M}"/><path d="M38 76q2-18 6-28h12q4 10 6 28z" fill="${M}"/><circle cx="50" cy="35" r="12" fill="${M}"/><rect x="36" y="45" width="28" height="6" rx="3" fill="${M}"/>`,
    r: ([M]) => `${shadow}<rect x="22" y="76" width="56" height="11" rx="4" fill="${M}"/><path d="M31 76l4-36h30l4 36z" fill="${M}"/><path d="M28 42V20h9v8h8v-8h10v8h8v-8h9v22z" fill="${M}"/><path d="M33 46h34" fill="none" stroke-width="2.5"/>`,
    n: ([M, , L]) => `${shadow}<rect x="22" y="76" width="56" height="11" rx="4" fill="${M}"/><path d="M30 76c0-16 6-24 16-32c-6 0-12 4-16 8c-6 2-10-2-8-8c4-12 12-22 22-26l2-8l6 7c16 2 24 16 24 32c0 12-4 20-4 27z" fill="${M}"/>${dot(46, 28, 3)}<path d="M60 22q8 14 6 40" fill="none" stroke="${L}" stroke-width="3"/>`,
    b: ([M]) => `${shadow}<rect x="24" y="76" width="52" height="11" rx="4" fill="${M}"/><path d="M36 76q2-16 8-24h12q6 8 8 24z" fill="${M}"/><path d="M50 15C66 26 66 42 57 50H43C34 42 34 26 50 15z" fill="${M}"/><circle cx="50" cy="12" r="4.5" fill="${M}"/><path d="M54 25l-8 11" fill="none" stroke-width="3"/><rect x="38" y="48" width="24" height="6" rx="3" fill="${M}"/>`,
    q: ([M]) => `${shadow}<rect x="22" y="76" width="56" height="11" rx="4" fill="${M}"/><path d="M32 76l6-28h24l6 28z" fill="${M}"/><path d="M30 48L25 22l13 13 5-19 7 17 7-17 5 19 13-13-5 26z" fill="${M}"/>${[[25, 20], [43, 14], [57, 14], [75, 20], [50, 28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${M}"/>`).join('')}`,
    k: ([M]) => `${shadow}<rect x="22" y="76" width="56" height="11" rx="4" fill="${M}"/><path d="M32 76l6-28h24l6 28z" fill="${M}"/><path d="M33 48q-5-20 17-22q22 2 17 22z" fill="${M}"/><path d="M46 6h8v7h7v8h-7v6h-8v-6h-7v-8h7z" fill="${M}"/>`,
  },
};
const ROCK = `<svg viewBox="0 0 100 100" stroke="${K}" stroke-width="3" stroke-linejoin="round"><ellipse cx="50" cy="89" rx="36" ry="6" fill="rgba(0,0,0,.2)" stroke="none"/><path d="M13 86L21 54 39 34 62 29 81 45 89 86z" fill="#aaa3b8"/><path d="M39 34l6 22-14 10M62 29l-2 21 19 8" fill="none" stroke="#7d7590"/><path d="M25 55l13-15" stroke="#e2dde9" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M18 86q6-11 12 0M68 86q5-10 11 0" fill="#62c35a" stroke-width="2"/></svg>`;
function svgPiece(theme, t, c) {
  if (t === 'x') return ROCK;
  const pal = PAL[theme][c];
  const sw = theme === 'classic' ? 3.2 : 3;
  const stroke = theme === 'classic' && c === 'b' ? '#0d0c12' : K;
  return `<svg viewBox="0 0 100 100" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round">${ART[theme][t](pal)}</svg>`;
}
const HAT = {
  army: `<svg viewBox="0 0 60 40" stroke="${K}" stroke-width="3" stroke-linejoin="round"><path d="M8 30a22 22 0 0 1 44 0z" fill="#62ad40"/><rect x="3" y="28" width="54" height="7" rx="3.5" fill="#3e7c27"/></svg>`,
  crown: `<svg viewBox="0 0 60 40" stroke="${K}" stroke-width="3" stroke-linejoin="round"><path d="M6 36V8l12 12 12-16 12 16 12-12v28z" fill="#ffd23f"/><circle cx="30" cy="25" r="4" fill="#ff5a4e"/></svg>`,
};
const GRENADE = `<svg viewBox="0 0 40 40" stroke="${K}" stroke-width="2.5"><ellipse cx="20" cy="24" rx="12" ry="14" fill="#4f8a32"/><path d="M12 20h16M12 28h16M20 10v28" stroke="#2f5a1c" stroke-width="2"/><rect x="15" y="4" width="10" height="7" rx="2" fill="#888"/><circle cx="29" cy="6" r="4" fill="none"/></svg>`;
const SHIELD = `<svg class="shld" viewBox="0 0 40 40" stroke="#2a2233" stroke-width="2.5" stroke-linejoin="round"><path d="M20 3l14 5v11c0 9-6 15-14 18C12 34 6 28 6 19V8z" fill="#45c35e"/><path d="M13 20l5 5 9-10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`;
const TEETH = `<svg class="teeth" viewBox="0 0 40 40" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"><path d="M3 8h34v12H3z" fill="#ff3b3b"/><path d="M6 20l4 8 4-8 4 8 4-8 4 8 4-8 4 8 2-8" fill="#fff"/><path d="M3 32h34" /></svg>`;

// ====================== STATE ======================
const LS = 'chompchess.v1';
const S = Object.assign({ board: 'mini', opp: 'bot', level: 1, hcap: 'none', teamW: 'army', teamB: 'monster', classic: false, chomp: true, sound: true, voice: true, side: 'w', turn: 'off', coach: true },
  (() => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } })());
const save = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {} };
let mode = 'game', L = null;
let G = null, screen = 'home', sel = -1, selMoves = [], hintMv = null, busy = false, thinking = false, botTimer = null, over = null, taught = new Set();
const kidSide = () => S.side || 'w';
const $ = id => document.getElementById(id);
const els = new Map();
const teamOf = c => (c === 'w' ? S.teamW : S.teamB);
const themeOf = c => (S.classic ? 'classic' : teamOf(c));
const isBot = c => (mode === 'lesson' ? c === 'b' && !!(L && L.st && L.st.type === 'battle') : S.opp === 'bot' && c !== kidSide());
const NAME = {
  army: { w: 'Tan Army', b: 'Green Army', p: 'foot soldier', r: 'tank', n: 'paratrooper', b2: 'sniper', q: 'commander', k: 'general' },
  monster: { w: 'Teal Monsters', b: 'Purple Monsters', p: 'baby monster', r: 'rock monster', n: 'frog monster', b2: 'laser monster', q: 'mega boss', k: 'monster king' },
  classic: { p: 'pawn', r: 'rook', n: 'knight', b2: 'bishop', q: 'queen', k: 'king' },
};
const HOW = { p: 'marches forward, and captures diagonally!', r: 'drives in straight lines!', n: 'jumps in an L shape, right over other pieces!', b: 'zaps along diagonals!', q: 'goes any direction, as far as it wants!', k: 'takes one step at a time. Keep it safe!' };
const pieceName = (theme, t) => NAME[theme][t === 'b' ? 'b2' : t];

// ====================== SOUND (Web Audio, synthesized) ======================
let AC = null;
function ac() { if (!S.sound) return null; try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return null; } return AC; }
function tone({ f = 440, f2, d = .15, type = 'sine', v = .2, delay = 0, vib = 0, lp = 0 }) {
  const a = ac(); if (!a) return; const t = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain(); o.type = type;
  o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  if (vib) { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = vib; lg.gain.value = f * .25; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + d + .05); }
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  let out = o; if (lp) { const fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); out = fl; }
  out.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .05);
}
let NB = null;
function noise({ d = .3, v = .3, f = 1000, f2, type = 'lowpass', delay = 0 }) {
  const a = ac(); if (!a) return; const t = a.currentTime + delay;
  if (!NB) { NB = a.createBuffer(1, a.sampleRate, a.sampleRate); const ch = NB.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
  const s = a.createBufferSource(); s.buffer = NB; const fl = a.createBiquadFilter(); fl.type = type;
  fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
  const g = a.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(fl).connect(g).connect(a.destination); s.start(t); s.stop(t + d + .05);
}
const SFX = {
  select: () => tone({ f: 620, f2: 900, d: .09, type: 'triangle', v: .14 }),
  move: () => { tone({ f: 330, f2: 220, d: .12, type: 'triangle', v: .2 }); noise({ d: .06, v: .08, f: 3000, type: 'highpass' }); },
  rumble: () => noise({ d: .35, v: .25, f: 220, f2: 120 }),
  hop: () => { tone({ f: 260, f2: 820, d: .16, v: .2 }); tone({ f: 820, f2: 300, d: .16, delay: .16, v: .14 }); },
  boing: () => { tone({ f: 180, f2: 700, d: .22, v: .22, vib: 14 }); },
  gulp: () => { tone({ f: 300, f2: 120, d: .14, v: .25 }); tone({ f: 260, f2: 90, d: .16, delay: .2, v: .25 }); },
  burp: () => { tone({ f: 120, f2: 70, d: .5, type: 'sawtooth', v: .3, vib: 22, lp: 700 }); noise({ d: .4, v: .12, f: 500 }); },
  squish: () => { noise({ d: .28, v: .4, f: 1400, f2: 180, type: 'bandpass' }); tone({ f: 220, f2: 55, d: .3, v: .25 }); },
  whoosh: () => noise({ d: .3, v: .2, f: 400, f2: 3000, type: 'bandpass' }),
  whack: () => { noise({ d: .12, v: .5, f: 1800, type: 'highpass' }); tone({ f: 200, f2: 80, d: .14, type: 'square', v: .14 }); },
  whistle: () => tone({ f: 1700, f2: 500, d: .6, v: .07 }),
  boom: () => { noise({ d: .8, v: .7, f: 1200, f2: 60 }); tone({ f: 90, f2: 35, d: .6, v: .4 }); },
  clang: () => { tone({ f: 1250, d: .45, type: 'square', v: .06 }); tone({ f: 1770, d: .5, type: 'triangle', v: .1 }); tone({ f: 2630, d: .35, v: .08 }); noise({ d: .08, v: .3, f: 4000, type: 'highpass' }); },
  bonk: () => { tone({ f: 500, f2: 160, d: .18, type: 'triangle', v: .3 }); },
  cannon: () => { noise({ d: .25, v: .5, f: 900, f2: 100 }); tone({ f: 140, f2: 60, d: .2, v: .3 }); },
  inflate: () => tone({ f: 200, f2: 900, d: .4, type: 'triangle', v: .12, vib: 18 }),
  pop: () => { tone({ f: 500, f2: 1500, d: .07, v: .3 }); noise({ d: .12, v: .4, f: 2500, type: 'highpass' }); },
  check: () => { tone({ f: 523, d: .14, type: 'square', v: .09 }); tone({ f: 392, d: .26, type: 'square', v: .09, delay: .16 }); },
  win: () => { [523, 659, 784, 1047].forEach((f, i) => tone({ f, d: .22, type: 'triangle', v: .2, delay: i * .13 })); [523, 659, 784].forEach(f => tone({ f, d: .9, type: 'triangle', v: .12, delay: .6 })); },
  wobble: () => tone({ f: 200, f2: 150, d: .22, v: .12, vib: 16 }),
  sparkle: () => [1200, 1600, 2100].forEach((f, i) => tone({ f, d: .12, v: .08, delay: i * .07 })),
  undo: () => tone({ f: 750, f2: 300, d: .22, type: 'triangle', v: .16 }),
  power: () => [440, 554, 659, 880].forEach((f, i) => tone({ f, d: .12, type: 'square', v: .06, delay: i * .06 })),
};

// ====================== VOICE (Web Speech) ======================
let VOICE = null, lastUtt = null, sayT = null;
function pickVoice() { // a clear US English voice when the device has one
  try {
    const vs = speechSynthesis.getVoices(), us = vs.filter(v => /^en[-_]US/i.test(v.lang));
    const pref = ['Samantha', 'Ava', 'Allison', 'Susan', 'Karen', 'Google US English', 'Microsoft Aria', 'Microsoft Jenny'];
    VOICE = pref.map(n => us.find(v => v.name.indexOf(n) === 0)).find(Boolean) || us.find(v => v.localService) || us[0] || vs.find(v => /^en/i.test(v.lang)) || null;
    document.documentElement.dataset.voice = VOICE ? VOICE.name : '';
  } catch (e) { VOICE = null; }
}
if ('speechSynthesis' in window) { pickVoice(); try { speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) {} }
function say(text) {
  if (!S.voice || !('speechSynthesis' in window)) return;
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; u.rate = 1; u.pitch = 1.2;
    try { if (VOICE) u.voice = VOICE; } catch (e) {} // a voice the browser refuses must never silence the app
    lastUtt = u; // keep a reference: iOS can drop an utterance that gets garbage-collected
    clearTimeout(sayT);
    if (speechSynthesis.speaking || speechSynthesis.pending) {
      speechSynthesis.cancel(); // iOS Safari drops a speak() issued in the same tick as cancel(), so wait a moment
      sayT = setTimeout(() => { try { speechSynthesis.speak(u); } catch (e) {} }, 120);
    } else speechSynthesis.speak(u);
  } catch (e) {}
}
const pick = a => a[(Math.random() * a.length) | 0];

// ====================== HOME / SETUP ======================
const ICON = {
  mini: `<svg viewBox="0 0 50 50"><rect x="5" y="5" width="40" height="40" rx="6" fill="#83b957" stroke="${K}" stroke-width="2.5"/>${Array.from({ length: 25 }, (_, i) => (i % 5 + ((i / 5) | 0)) % 2 ? '' : `<rect x="${5 + (i % 5) * 8}" y="${5 + ((i / 5) | 0) * 8}" width="8" height="8" fill="#f4edcb"/>`).join('')}</svg>`,
  full: `<svg viewBox="0 0 50 50"><rect x="5" y="5" width="40" height="40" rx="5" fill="#83b957" stroke="${K}" stroke-width="2.5"/>${Array.from({ length: 64 }, (_, i) => (i % 8 + ((i / 8) | 0)) % 2 ? '' : `<rect x="${5 + (i % 8) * 5}" y="${5 + ((i / 8) | 0) * 5}" width="5" height="5" fill="#f4edcb"/>`).join('')}</svg>`,
  bot: `<svg viewBox="0 0 50 50" stroke="${K}" stroke-width="2.5"><path d="M25 6v6" /><circle cx="25" cy="5" r="3" fill="#ff5a4e"/><rect x="9" y="12" width="32" height="26" rx="9" fill="#9fdcff"/><circle cx="19" cy="24" r="4" fill="#fff"/><circle cx="31" cy="24" r="4" fill="#fff"/><path d="M19 31q6 4 12 0" fill="none"/><rect x="5" y="20" width="4" height="10" rx="2" fill="#ffd23f"/><rect x="41" y="20" width="4" height="10" rx="2" fill="#ffd23f"/><rect x="15" y="38" width="20" height="8" rx="3" fill="#9fdcff"/></svg>`,
  couch: `<svg viewBox="0 0 50 50" stroke="${K}" stroke-width="2.5"><circle cx="16" cy="13" r="7" fill="#ffcf9e"/><path d="M5 40q0-18 11-18t11 18z" fill="#4cb8ff"/><circle cx="36" cy="21" r="5.5" fill="#ffcf9e"/><path d="M27 42q0-14 9-14t9 14z" fill="#ff5a4e"/><rect x="3" y="40" width="44" height="7" rx="3" fill="#b07d4f"/></svg>`,
  still: `<svg viewBox="0 0 50 50" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"><rect x="8" y="8" width="34" height="34" rx="5" fill="#83b957"/><path d="M8 25h34M25 8v34" stroke="#f4edcb" stroke-width="5"/><circle cx="25" cy="25" r="5" fill="#ffd23f"/></svg>`,
  pass: `<svg viewBox="0 0 50 50" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"><rect x="13" y="6" width="24" height="38" rx="5" fill="#cfe9ff"/><path d="M6 20q-2-12 10-12M44 30q2 12-10 12" fill="none" stroke-linecap="round"/><path d="M14 4l3 5-6 1zM36 46l-3-5 6-1z" fill="${K}"/></svg>`,
  across: `<svg viewBox="0 0 50 50" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"><circle cx="25" cy="9" r="5" fill="#ffcf9e"/><circle cx="25" cy="41" r="5" fill="#ffcf9e"/><rect x="12" y="17" width="26" height="16" rx="3" fill="#83b957"/><path d="M40 20q6 5 0 10" fill="none"/><path d="M38 31l3 0-1-3z" fill="${K}"/></svg>`,
  none: `<svg viewBox="0 0 50 50"><circle cx="25" cy="25" r="18" fill="#9be38a" stroke="${K}" stroke-width="2.5"/><path d="M16 26l6 6 12-13" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};
const crossed = inner => `<svg viewBox="0 0 100 100"><g opacity=".85">${inner}</g><path d="M14 14L86 86" stroke="#ff3b3b" stroke-width="11" stroke-linecap="round"/></svg>`;
const inner = (theme, t, c) => svgPiece(theme, t, c).replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/^/, `<g stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">`) + '</g>';
const levelFace = n => `<svg viewBox="0 0 50 50"><rect x="6" y="8" width="38" height="34" rx="10" fill="${['#b8f0a0', '#9fdcff', '#ffd98a', '#ff9f8f'][n - 1]}" stroke="${K}" stroke-width="2.5"/>${Array.from({ length: n }, (_, i) => `<path d="${star(25 - (n - 1) * 5 + i * 10, 20, 5)}" fill="#ffd23f" stroke="${K}" stroke-width="1.5"/>`).join('')}<path d="${n < 3 ? 'M17 31q8 7 16 0' : n < 4 ? 'M17 33h16' : 'M17 35q8-6 16 0'}" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/></svg>`;

function opts(id, key, items) {
  $(id).innerHTML = items.map(([val, icon, label]) => `<button class="opt${items.length > 3 ? ' small' : ''}" data-k="${key}" data-v="${val}" aria-pressed="${String(S[key]) === String(val)}">${icon}<span>${label}</span></button>`).join('');
}
function drawHome() {
  opts('o-board', 'board', [['mini', ICON.mini, '5×5 Mini'], ['full', ICON.full, '8×8 Big']]);
  opts('o-opp', 'opp', [['bot', ICON.bot, 'Gentle Bot'], ['couch', ICON.couch, 'Grown-up']]);
  opts('o-level', 'level', [1, 2, 3, 4].map(n => [n, levelFace(n), ['Sleepy', 'Easy', 'Tricky', 'Sharp'][n - 1]]));
  const gb = S.teamB;
  opts('o-hcap', 'hcap', [['none', ICON.none, 'Fair'], ['q', crossed(inner(gb, 'q', 'b')), 'No queen'], ['r', crossed(inner(gb, 'r', 'b')), 'No rooks'], ['qr', crossed(inner(gb, 'q', 'b')), 'No Q + R']]);
  opts('o-tw', 'teamW', [['army', svgPiece('army', 'r', 'w'), 'Army'], ['monster', svgPiece('monster', 'r', 'w'), 'Monsters']]);
  opts('o-tb', 'teamB', [['army', svgPiece('army', 'r', 'b'), 'Army'], ['monster', svgPiece('monster', 'r', 'b'), 'Monsters']]);
  opts('o-side', 'side', [['w', svgPiece(S.teamW, 'p', 'w'), 'Kid goes 1st'], ['b', svgPiece(S.teamB, 'p', 'b'), 'Kid goes 2nd']]);
  opts('o-turn', 'turn', [['off', ICON.still, 'Board stays'], ['pass', ICON.pass, 'Pass the iPad'], ['across', ICON.across, 'Sit across']]);
  $('r-level').style.display = S.opp === 'bot' ? '' : 'none';
  $('r-hcap').style.display = S.opp === 'couch' ? '' : 'none';
  $('r-turn').style.display = S.opp === 'couch' ? '' : 'none';
  const other = S.opp === 'bot' ? 'Gentle Bot' : 'Grown-up';
  $('who-w').textContent = (kidSide() === 'w' ? 'Kid' : other) + ' (goes first)';
  $('who-b').textContent = kidSide() === 'b' ? 'Kid' : other;
  $('go-learn-n').innerHTML = STARSVG(true) + totalStars();
  drawWho();
  const sg = savedGame();
  $('continue').hidden = !sg;
  if (sg) $('continue-sub').textContent = `${sg.cfg.board === 'mini' ? '5×5' : '8×8'} vs ${sg.cfg.opp === 'bot' ? 'Bot' : 'Grown-up'} · move ${Math.ceil(sg.moves.length / 2)}`;
  const sc = $('scene');
  sc.querySelectorAll('.s').forEach(e => e.remove());
  [['r', 'w', 2], ['n', 'w', 22], ['n', 'b', 48], ['r', 'b', 68]].forEach(([t, c, x]) => {
    const d = document.createElement('div'); d.className = 's'; d.style.left = x + '%';
    d.innerHTML = svgPiece(c === 'w' ? S.teamW : S.teamB, t, c); sc.appendChild(d);
  });
}
document.querySelector('#home .setup').addEventListener('click', e => {
  const b = e.target.closest('.opt'); if (!b) return;
  const k = b.dataset.k; let v = b.dataset.v; if (k === 'level') v = +v;
  S[k] = v; save(); SFX.select(); drawHome(); snap();
});

// ====================== SAVED GAME (survives Safari reloading a background tab) ======================
const gkey = () => 'chompchess.game.v1:' + curProfile().id;
function saveGame() {
  if (mode !== 'game' || !G || over) return;
  if (!G.history.length) return clearGame();
  try { localStorage.setItem(gkey(), JSON.stringify({ t: Date.now(), cfg: { board: S.board, opp: S.opp, level: S.level, hcap: S.hcap, side: kidSide(), turn: S.turn }, coach: coachOpen, moves: G.history.map(u => ({ f: u.m.from, t: u.m.to, p: u.m.promo || null })) })); } catch (e) {}
}
function clearGame() { try { localStorage.removeItem(gkey()); } catch (e) {} }
// A saved game is only offered if it could really be replayed; anything else is thrown away.
function validSave(s) {
  if (!s || typeof s !== 'object' || !s.cfg || typeof s.cfg !== 'object') return false;
  const c = s.cfg, n = c.board === 'mini' ? 25 : c.board === 'full' ? 64 : 0;
  if (!n || (c.opp !== 'bot' && c.opp !== 'couch')) return false;
  if (c.hcap != null && typeof c.hcap !== 'string') return false;
  if (c.side != null && c.side !== 'w' && c.side !== 'b') return false;
  if (!Array.isArray(s.moves) || !s.moves.length) return false;
  const sq = v => typeof v === 'number' && Math.floor(v) === v && v >= 0 && v < n;
  if (!s.moves.every(m => m && sq(m.f) && sq(m.t) && (m.p == null || 'qrbn'.indexOf(m.p) >= 0 && m.p.length === 1))) return false;
  try { replayGame(s.cfg, s.moves); return true; } catch (e) { return false; }
}
function savedGame() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(gkey())); } catch (e) { s = undefined; }
  if (s === null) return null; // nothing saved
  if (validSave(s)) return s;
  clearGame(); return null;
}
function continueGame() {
  const s = savedGame(); if (!s) { drawHome(); return; }
  const keep = Object.assign({}, S);
  try { Object.assign(S, s.cfg); startGame(s.moves, !!s.coach); save(); }
  catch (e) { // a save that can't be replayed: forget it and stay on Home
    Object.assign(S, keep); clearGame(); mode = 'game'; G = null; show('home'); drawHome();
  }
}

// ====================== GAME SETUP ======================
// Set up a board for these settings and replay moves on it; an illegal move means the save is corrupt.
function replayGame(cfg, moves) {
  const side = cfg.side || 'w';
  const hc = cfg.opp === 'couch' && cfg.hcap && cfg.hcap !== 'none' ? { handicap: cfg.hcap.split(''), handicapSide: side === 'w' ? 'b' : 'w' } : {};
  const g = Engine.newGame(cfg.board, hc);
  if (moves) for (const r of moves) {
    const m = Engine.status(g).over ? null : Engine.legal(g, r.f).find(m => m.to === r.t && (m.promo || null) === (r.p || null));
    if (!m) throw new Error('corrupt saved game');
    Engine.make(g, m);
  }
  return g;
}
function startGame(replay, coachResume) {
  G = replayGame(S, replay); coachOpen = false;
  over = null; sel = -1; selMoves = []; hintMv = null; busy = false; thinking = false; taught = new Set();
  clearTimeout(botTimer); botTimer = null;
  mode = 'game'; L = null;
  buildBoard();
  show('game');
  render();
  if (!replay) { clearGame(); say(kidSide() === 'w' ? (S.opp === 'bot' ? "Let's play! You go first." : "Let's play! Kid goes first.") : (S.opp === 'bot' ? "Let's play! You go second, so the bot starts." : "Let's play! The grown-up goes first.")); }
  else say('Welcome back! Your turn.');
  const st = Engine.status(G);
  // Coach Dad's "Uh oh!" was open when the game was saved: ask again instead of letting the bot move
  const h = coachResume && !st.over && S.coach && G.history.length && G.history[G.history.length - 1].m && G.board[G.history[G.history.length - 1].m.to] && G.board[G.history[G.history.length - 1].m.to].c === kidSide() ? hanging(kidSide()) : [];
  if (st.over) endGame(st, true); else if (h.length) { renderSide(); coachAsk(h[0]); } else next();
  snap();
}
function buildBoard() {
  els.forEach(e => e.remove()); els.clear();
  const sq = $('sqs'); sq.style.gridTemplateColumns = `repeat(${G.W},1fr)`; sq.style.gridTemplateRows = `repeat(${G.H},1fr)`;
  let h = '';
  for (let row = 0; row < G.H; row++) for (let f = 0; f < G.W; f++) {
    const r = G.H - 1 - row; h += `<div class="sq${(f + r) % 2 === 0 ? ' d' : ''}" data-s="${r * G.W + f}">${TEETH}${SHIELD}<div class="itm"></div></div>`;
  }
  sq.innerHTML = h;
  $('fx').innerHTML = '';
  VIEW = computeView(); placeSquares(); $('board').classList.toggle('rot', VIEW.rot);
}
function show(name) {
  leaveLesson();
  screen = name;
  if (name !== 'game') { mode = 'game'; L = null; clearTimeout(botTimer); botTimer = null; }
  $('home').style.display = name === 'home' ? '' : 'none';
  $('learn').style.display = name === 'learn' ? 'block' : 'none';
  $('grown').style.display = name === 'grown' ? 'block' : 'none';
  $('minis').style.display = name === 'minis' ? 'block' : 'none';
  $('game').classList.toggle('on', name === 'game');
  $('game').classList.toggle('lesson', mode === 'lesson');
  for (const o of ['ov-end', 'ov-promo', 'ov-done', 'ov-gate', 'ov-coach']) $(o).classList.remove('on');
  if (name === 'home') drawHome();
}
$('play').addEventListener('click', () => { ac(); startGame(); });

// ====================== RENDERING ======================
// The board view can be flipped (kid's pieces, or the side to move, at the bottom) and rotated (sitting across the table).
let VIEW = { flip: false, rot: false };
function computeView() {
  if (mode !== 'game' || !G) return { flip: false, rot: false };
  const kid = kidSide(), bottom = S.opp === 'couch' && S.turn === 'pass' ? G.turn : kid;
  return { flip: bottom === 'b', rot: S.opp === 'couch' && S.turn === 'across' && G.turn !== kid };
}
const dCol = sq => (VIEW.flip ? G.W - 1 - (sq % G.W) : sq % G.W);
const dRow = sq => (VIEW.flip ? ((sq / G.W) | 0) : G.H - 1 - ((sq / G.W) | 0));
function placeSquares() {
  document.querySelectorAll('#sqs .sq').forEach(d => { const s = +d.dataset.s; d.style.gridColumn = dCol(s) + 1; d.style.gridRow = dRow(s) + 1; });
}
function syncView() {
  const v = computeView();
  if (v.flip === VIEW.flip && v.rot === VIEW.rot) return;
  const turned = v.flip !== VIEW.flip;
  VIEW = v; placeSquares(); $('board').classList.toggle('rot', v.rot);
  if (turned && !RM.matches) $('board').animate([{ opacity: .2 }, { opacity: 1 }], { duration: 350 });
}
const pos = sq => { const s = $('board').clientWidth / G.W; return { x: dCol(sq) * s, y: dRow(sq) * s, s }; };
function render() {
  const seen = new Set(), W = G.W, H = G.H;
  syncView();
  const ck = Engine.status(G).check ? Engine.kingSq(G, G.turn) : -1;
  G.board.forEach((p, i) => {
    if (!p) return; seen.add(p.id);
    let el = els.get(p.id);
    if (!el) { el = document.createElement('div'); el.className = 'pc'; el.innerHTML = '<div class="spr"></div>'; $('pcs').appendChild(el); els.set(p.id, el); }
    if (el.getAnimations) el.getAnimations({ subtree: true }).forEach(a => a.cancel());
    const key = themeOf(p.c) + p.t + p.c;
    if (el.dataset.key !== key) { el.dataset.key = key; el.firstChild.innerHTML = svgPiece(themeOf(p.c), p.t, p.c); }
    el.style.cssText = `left:${dCol(i) * 100 / W}%;top:${dRow(i) * 100 / H}%;width:${100 / W}%;height:${100 / H}%`;
    el.classList.remove('top', 'wob');
    el.dataset.skin = skinFor(p);
    el.classList.toggle('incheck', i === ck);
    el.classList.toggle('turn', !over && p.c === G.turn && !isBot(p.c) && p.t !== 'k');
  });
  for (const [id, el] of els) if (!seen.has(id)) { el.remove(); els.delete(id); }
  renderMarks(); if (mode === 'lesson') renderLP(); else renderSide(); renderToggles();
}
function renderMarks() {
  const last = G.history.length ? G.history[G.history.length - 1].m : null;
  const human = !over && !isBot(G.turn);
  const chompOn = mode === 'lesson' ? !!(L && L.st && L.st.chomp && (L.st.type !== 'battle' || S.chomp)) : S.chomp;
  const danger = new Set();
  if (chompOn && human) G.board.forEach((p, i) => { if (p && p.c === G.turn && Engine.attacked(G, i, Engine.opp(G.turn))) danger.add(i); });
  const risky = new Set();
  if (chompOn) for (const m of selMoves) { Engine.make(G, m); if (Engine.attacked(G, m.to, G.turn)) risky.add(m.to); Engine.unmake(G); }
  let zoneSet = new Set();
  if (mode === 'lesson' && L && L.st && L.st.zone) zoneSet = new Set([...Quest.zone(Engine, G)].filter(s => !(G.board[s] && G.board[s].t === 'x')));
  document.querySelectorAll('.sq').forEach(d => {
    const s = +d.dataset.s, mv = selMoves.find(m => m.to === s);
    d.classList.toggle('last', !!last && (last.from === s || last.to === s));
    d.classList.toggle('sel', s === sel);
    d.classList.toggle('mv', !!mv && !mv.captured);
    d.classList.toggle('cap', !!mv && !!mv.captured);
    d.classList.toggle('risky', risky.has(s));
    d.classList.toggle('danger', danger.has(s));
    d.classList.toggle('hint', !!hintMv && (hintMv.from === s || hintMv.to === s));
    const ls = mode === 'lesson' && L && L.st;
    d.classList.toggle('good', !!ls && L.found.has(s));
    d.classList.toggle('zone', !!ls && zoneSet.has(s));
    d.classList.toggle('tgt', !!ls && s === L.target);
    d.classList.toggle('protect', !!ls && s === L.protect);
    d.classList.toggle('guarded', !!(ls && L.st.shield && G.board[s] && G.board[s].c === 'w' && G.board[s].t !== 'k' && Engine.attacked(G, s, 'w')));
    const it = (ls && L.items[s]) || '', itm = d.querySelector('.itm');
    if (itm && itm.dataset.k !== it) { itm.dataset.k = it; itm.innerHTML = it ? ITEM[it] : ''; }
  });
}
function renderSide() {
  if (mode === 'lesson') return renderLP();
  const caps = { w: [], b: [] };
  for (const u of G.history) if (u.captured) caps[u.piece.c].push(u.captured);
  for (const c of ['w', 'b']) {
    const pl = $((c === 'w') !== VIEW.flip ? 'pw' : 'pb');
    pl.querySelector('.av').innerHTML = svgPiece(themeOf(c), 'k', c);
    pl.querySelector('.tray').innerHTML = caps[c].sort((a, b) => Engine.VAL[b.t] - Engine.VAL[a.t]).map(p => svgPiece(themeOf(p.c), p.t, p.c)).join('');
    pl.classList.toggle('now', !over && G.turn === c);
    pl.classList.toggle('thinking', thinking && G.turn === c);
  }
  $('undo').disabled = !G.history.length;
  $('hint').disabled = !!over || isBot(G.turn);
}
const TOG = {
  classic: () => svgPiece('classic', 'n', 'w'),
  chomp: () => `<svg viewBox="0 0 40 40" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"><path d="M4 8h32v12H4z" fill="#ff3b3b"/><path d="M6 20l4 8 4-8 4 8 4-8 4 8 4-8 4 8 2-8" fill="#fff"/><path d="M4 33h32" fill="none"/></svg>`,
  sound: () => `<svg viewBox="0 0 40 40" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"><path d="M6 15h7l9-8v26l-9-8H6z" fill="#ffd23f"/><path d="M27 14q5 6 0 12M31 10q9 10 0 20" fill="none" stroke-linecap="round"/></svg>`,
  voice: () => `<svg viewBox="0 0 40 40" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"><circle cx="17" cy="20" r="12" fill="#ffcf9e"/>${dot(13, 17, 1.8)}${dot(21, 17, 1.8)}<ellipse cx="17" cy="25" rx="4" ry="3" fill="#ff5a4e"/><path d="M31 13q4 7 0 14M35 9q7 11 0 22" fill="none" stroke-linecap="round"/></svg>`,
};
TOG.coach = () => `<svg viewBox="0 0 40 40" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"><circle cx="20" cy="13" r="8" fill="#ffcf9e"/><path d="M12 11q8-9 16 0" fill="#7a5230"/><path d="M6 38q0-14 14-14t14 14z" fill="#4cb8ff"/><path d="M27 27l8-3v6z" fill="#ffd23f"/></svg>`;
const TOGLAB = { classic: 'Classic', chomp: 'Chomp Zone', sound: 'Sound', voice: 'Voice', coach: 'Coach Dad' };
function renderToggles() {
  for (const k of Object.keys(TOG)) { const b = $('t-' + k); b.innerHTML = TOG[k]() + `<small>${TOGLAB[k]}</small>`; b.classList.toggle('off', !S[k]); b.setAttribute('aria-pressed', S[k]); }
}
for (const k of Object.keys(TOG)) $('t-' + k).addEventListener('click', () => {
  S[k] = !S[k]; save(); if (k === 'voice' && !S.voice) try { speechSynthesis.cancel(); } catch (e) {}
  SFX.select();
  if (k === 'classic') say(S.classic ? 'Classic chess pieces!' : 'Toy pieces!');
  if (k === 'chomp') say(S.chomp ? 'Chomp Zone on! Red means danger.' : 'Chomp Zone off.');
  if (k === 'coach') say(S.coach ? 'Coach Dad is on. I will warn you about pieces that can be chomped.' : 'Coach Dad is off.');
  if (!busy) render(); else renderToggles();
  snap();
});

// ====================== INPUT ======================
// Pressing your own piece selects it (legal spots glow); drag it to a glowing spot, or lift and tap one.
let drag = null, dropped = false;
function sqAt(x, y) {
  const r = $('board').getBoundingClientRect(), s = r.width / G.W;
  let col = Math.floor((x - r.left) / s), row = Math.floor((y - r.top) / s);
  if (col < 0 || col >= G.W || row < 0 || row >= G.H) return -1;
  if (VIEW.rot) { col = G.W - 1 - col; row = G.H - 1 - row; }
  return VIEW.flip ? row * G.W + (G.W - 1 - col) : (G.H - 1 - row) * G.W + col;
}
function canDrag(sq) {
  const p = G.board[sq];
  if (!p || p.c !== G.turn || isBot(G.turn)) return false;
  if (mode === 'lesson' && (!L || L.lock || L.st.type === 'quiz' || L.st.type === 'pick')) return false;
  return true;
}
$('board').addEventListener('pointerdown', e => {
  e.preventDefault(); ac();
  if (busy) { skip(); return; }
  if (over || !G || drag) return;
  const sq = sqAt(e.clientX, e.clientY); if (sq < 0) return;
  if (canDrag(sq)) {
    const wasSel = sel === sq;
    if (!wasSel) tap(sq);
    drag = { sq, x: e.clientX, y: e.clientY, wasSel, started: false, id: e.pointerId, el: null };
    try { $('board').setPointerCapture(e.pointerId); } catch (err) {}
    return;
  }
  tap(sq);
});
$('board').addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.started) {
    if (Math.hypot(dx, dy) < 8 || sel !== drag.sq) return;
    const p = G.board[drag.sq]; drag.el = p && els.get(p.id);
    if (!drag.el) { drag = null; return; }
    drag.started = true; drag.el.classList.add('top', 'drag');
  }
  const k = VIEW.rot ? -1 : 1;
  drag.el.style.transform = `translate(${k * dx}px,${k * dy}px) scale(1.15)`;
});
function endDrag(e, cancel) {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null;
  try { $('board').releasePointerCapture(e.pointerId); } catch (err) {}
  if (!d.started) { if (d.wasSel && !cancel) tap(d.sq); return; } // plain tap on the selected piece: deselect, as before
  const to = cancel ? -1 : sqAt(e.clientX, e.clientY);
  d.el.classList.remove('drag'); d.el.style.transform = '';
  if (to >= 0 && to !== d.sq && selMoves.some(m => m.to === to)) { dropped = true; tap(to); return; }
  if (to === d.sq) return; // put back where it was: stays selected
  const k = VIEW.rot ? -1 : 1;
  try { d.el.animate([{ transform: `translate(${k * (e.clientX - d.x)}px,${k * (e.clientY - d.y)}px) scale(1.15)` }, { transform: 'translate(0,0)' }], { duration: RM.matches ? 1 : 220, easing: 'ease-out' }); } catch (err) {}
  SFX.wobble();
  sel = -1; selMoves = []; hintMv = null; renderMarks(); // a fresh start for the next tap
}
$('board').addEventListener('pointerup', e => endDrag(e, false));
$('board').addEventListener('pointercancel', e => endDrag(e, true));
function wobble(sq) { const p = G.board[sq]; const el = p && els.get(p.id); if (!el) return; el.classList.remove('wob'); void el.offsetWidth; el.classList.add('wob'); SFX.wobble(); setTimeout(() => el.classList.remove('wob'), 460); }
async function tap(sq) {
  if (mode === 'lesson') { if (!L || L.lock) return; if (lessonTap(sq)) return; }
  if (isBot(G.turn)) { if (G.board[sq]) wobble(sq); return; }
  const p = G.board[sq];
  if (sel >= 0) {
    const ms = selMoves.filter(m => m.to === sq);
    if (ms.length) {
      let m = ms[0];
      if (ms.length > 1) { const pr = mode === 'lesson' && L.st.type !== 'line' ? 'q' : await promoPick(G.board[sel].c); m = ms.find(x => x.promo === pr); }
      return doMove(m);
    }
    if (p && p.c === G.turn && sq !== sel) return select(sq);
    if (sq === sel) { sel = -1; selMoves = []; renderMarks(); return; }
    wobble(sel); return;
  }
  if (p && p.c === G.turn) select(sq); else if (p) wobble(sq);
}
function select(sq) {
  sel = sq; selMoves = Engine.legal(G, sq); hintMv = hintMv && hintMv.from === sq ? hintMv : null;
  const p = G.board[sq];
  if (!selMoves.length) { wobble(sq); if (Engine.inCheck(G, G.turn)) say('Protect your king!'); }
  else SFX.select();
  const th = themeOf(p.c), key = th + p.t;
  if (mode === 'game' && !taught.has(key)) { taught.add(key); say(`The ${pieceName(th, p.t)} ${HOW[p.t]}`); }
  renderMarks();
}
function promoPick(c) {
  return new Promise(res => {
    const box = $('promos');
    box.innerHTML = ['q', 'r', 'b', 'n'].map(t => `<button data-t="${t}" aria-label="${t}">${svgPiece(themeOf(c), t, c)}</button>`).join('');
    $('ov-promo').classList.add('on'); say('Power up! Pick a new piece.');
    box.onclick = e => { const b = e.target.closest('button'); if (!b) return; $('ov-promo').classList.remove('on'); box.onclick = null; res(b.dataset.t); };
  });
}

// ====================== ANIMATION KIT ======================
let skipping = false; const active = new Set(), waiters = new Set();
const RM = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)')) || { matches: false };
function A(el, kf, o) {
  const a = el.animate(kf, { duration: skipping ? 1 : (o.duration || 300), easing: o.easing || 'ease', fill: 'forwards', delay: skipping ? 0 : (o.delay || 0) });
  active.add(a); if (skipping) a.finish();
  return a.finished.catch(() => {}).then(() => active.delete(a));
}
function wait(ms) { if (skipping) return Promise.resolve(); return new Promise(r => { const o = { r }; o.t = setTimeout(() => { waiters.delete(o); r(); }, ms); waiters.add(o); }); }
function skip() { if (skipping) return; skipping = true; for (const o of waiters) { clearTimeout(o.t); o.r(); } waiters.clear(); for (const a of active) try { a.finish(); } catch (e) {} }
const tr = (x, y, extra = '') => ({ transform: `translate(${x}px,${y}px) ${extra}` });
function fx(html, x, y, w, h, cls = 'fxi') { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.cssText = `left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px`; $('fx').appendChild(d); return d; }
function bubble(text, x, y) {
  if (skipping || RM.matches) return; const d = document.createElement('div'); d.className = 'bub'; d.textContent = text; d.style.left = x + 'px'; d.style.top = y + 'px'; $('fx').appendChild(d);
  A(d, [{ transform: 'translate(-50%,-50%) rotate(-8deg) scale(0)' }, { transform: 'translate(-50%,-50%) rotate(-8deg) scale(1.25)', offset: .25 }, { transform: 'translate(-50%,-50%) rotate(-8deg) scale(1)', offset: .4 }, { transform: 'translate(-50%,-70%) rotate(-8deg) scale(1)', opacity: 0 }], { duration: 900 }).then(() => d.remove());
}
const CONF = ['#ff5a4e', '#ffd23f', '#4cb8ff', '#62d26f', '#b27dff', '#ff8ad8'];
function confetti(x, y, n, s) {
  if (skipping || RM.matches) return;
  for (let i = 0; i < n; i++) {
    const d = fx('', x, y, s * .09, s * .14); d.style.background = pick(CONF); d.style.borderRadius = '3px';
    const vx = (Math.random() * 2 - 1) * s * 1.6, vy = -s * (0.6 + Math.random() * 1.2);
    A(d, [tr(0, 0), tr(vx * .6, vy, `rotate(${Math.random() * 360}deg)`), { ...tr(vx, vy + s * 2.2, `rotate(${Math.random() * 900}deg)`), opacity: 0 }], { duration: 900 + Math.random() * 300, easing: 'cubic-bezier(.2,.7,.5,1)' }).then(() => d.remove());
  }
}
function puff(x, y, s, n = 7) {
  if (skipping || RM.matches) return;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, d = fx('', x, y, s * .45, s * .45); d.style.background = '#fff'; d.style.borderRadius = '50%'; d.style.border = '3px solid rgba(42,34,51,.25)';
    A(d, [{ ...tr(0, 0, 'scale(.3)'), opacity: 1 }, { ...tr(Math.cos(a) * s * .55, Math.sin(a) * s * .35 - s * .1, 'scale(1.1)'), opacity: 0 }], { duration: 650, easing: 'ease-out' }).then(() => d.remove());
  }
}
function sparkStar(x, y, s, color = '#ffd23f') {
  if (skipping || RM.matches) return;
  const d = fx(`<svg viewBox="0 0 40 40"><path d="${star(20, 20, 19, 7)}" fill="${color}" stroke="${K}" stroke-width="2"/></svg>`, x, y, s * .7, s * .7);
  A(d, [{ transform: 'scale(0) rotate(0)' }, { transform: 'scale(1.2) rotate(40deg)', offset: .3 }, { transform: 'scale(.2) rotate(90deg)', opacity: 0 }], { duration: 500 }).then(() => d.remove());
}
function dizzy(x, y, s) {
  if (skipping || RM.matches) return;
  for (let i = 0; i < 3; i++) {
    const d = fx(`<svg viewBox="0 0 20 20"><path d="${star(10, 10, 9)}" fill="#ffd23f" stroke="${K}" stroke-width="1.5"/></svg>`, x, y, s * .22, s * .22);
    const k = [];
    for (let j = 0; j <= 8; j++) { const a = (j / 8) * Math.PI * 2 + i * 2.1; k.push(tr(Math.cos(a) * s * .3, Math.sin(a) * s * .1)); }
    A(d, k, { duration: 700, easing: 'linear' }).then(() => d.remove());
  }
}

// ---- Capture routines (each ≤ ~1.8 s, all skippable) ----
const CAP = {
  async swallow(c) {
    const { el, vEl, spr, d, s, cx, cy } = c;
    SFX.hop();
    const hop = A(el, [tr(0, 0), tr(d.x / 2, d.y / 2 - s * .45, 'scale(1.15)'), tr(d.x, d.y)], { duration: 420, easing: 'ease-in-out' });
    await wait(240);
    A(vEl, [{ ...tr(0, 0, 'scale(1)'), opacity: 1 }, { ...tr(0, -s * .12, 'scale(.12)'), opacity: 0 }], { duration: 240, easing: 'ease-in' });
    await hop;
    SFX.gulp();
    await A(spr, [{ transform: 'scale(1,1)' }, { transform: 'scale(1.35,1.2)' }, { transform: 'scale(.9,1.12)' }, { transform: 'scale(1.12,.94)' }, { transform: 'scale(1,1)' }], { duration: 520 });
    SFX.burp(); bubble('BURP!', cx + s * .2, cy - s * .65);
    const hat = fx(c.vTheme === 'army' ? HAT.army : HAT.crown, cx, cy - s * .25, s * .5, s * .34);
    A(spr, [{ transform: 'scale(1)' }, { transform: 'scale(1.08,.9) rotate(-6deg)' }, { transform: 'scale(1)' }], { duration: 300 });
    const dir = cx > $('board').clientWidth / 2 ? -1 : 1;
    await A(hat, [tr(0, 0, 'rotate(0)'), tr(dir * s * .6, -s * 1.0, `rotate(${dir * 200}deg)`), { ...tr(dir * s * 1.4, s * 1.6, `rotate(${dir * 540}deg)`), opacity: 0 }], { duration: 760, easing: 'ease-out' });
  },
  async stomp(c) {
    const { el, vEl, spr, vSpr, d, s, cx, cy } = c;
    SFX.boing();
    await A(el, [tr(0, 0), { ...tr(d.x * .5, d.y * .5 - s * 1.25, 'scale(1.35)'), offset: .55 }, tr(d.x, d.y)], { duration: 640, easing: 'cubic-bezier(.35,0,.65,1)' });
    SFX.squish(); puff(cx, cy + s * .32, s, 6); bubble('SQUISH!', cx, cy - s * .7);
    A(vSpr, [{ transform: 'scale(1,1)' }, { transform: 'scale(1.6,.12)' }], { duration: 130, easing: 'ease-in' });
    A(spr, [{ transform: 'scale(1.35,.72)' }, { transform: 'scale(.92,1.08)' }, { transform: 'scale(1,1)' }], { duration: 360 });
    await wait(520);
    await A(vEl, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 });
  },
  async whack(c) {
    const { el, vEl, spr, d, s, cx, cy } = c;
    await A(el, [tr(0, 0), tr(d.x * .55, d.y * .55)], { duration: 300, easing: 'ease-out' });
    SFX.whoosh();
    A(spr, [{ transform: 'rotate(0)' }, { transform: 'rotate(-360deg)' }], { duration: 400, easing: 'ease-in-out' });
    await wait(230);
    SFX.whack(); sparkStar(cx, cy, s); bubble('WHACK!', cx, cy - s * .7);
    const dir = d.x >= 0 ? 1 : -1;
    A(vEl, [tr(0, 0, 'rotate(0)'), { ...tr(dir * s * 3.2, -s * 2.4, `rotate(${dir * 720}deg) scale(.6)`), opacity: 0 }], { duration: 760, easing: 'cubic-bezier(.2,.6,.4,1)' });
    await wait(180);
    await A(el, [tr(d.x * .55, d.y * .55), tr(d.x, d.y)], { duration: 280 });
    await wait(280);
  },
  async grenade(c) {
    const { el, vEl, spr, d, dv, s, cx, cy, fx0 } = c;
    A(spr, [{ transform: 'rotate(0)' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(0)' }], { duration: 300 });
    SFX.whistle();
    const gr = fx(GRENADE, fx0.x, fx0.y, s * .36, s * .36);
    await A(gr, [tr(0, 0, 'rotate(0)'), tr(dv.x / 2, dv.y / 2 - s * 1.3, 'rotate(320deg)'), tr(dv.x, dv.y, 'rotate(640deg)')], { duration: 620, easing: 'linear' });
    gr.remove(); SFX.boom(); puff(cx, cy, s, 9); confetti(cx, cy, 26, s); bubble('BOOM!', cx, cy - s * .75);
    A(vEl, [tr(0, 0, 'rotate(0)'), { ...tr(s * .5, -s * 2.8, 'rotate(540deg) scale(.7)'), opacity: 0 }], { duration: 720, easing: 'cubic-bezier(.1,.7,.3,1)' });
    await wait(480);
    SFX.move();
    await A(el, [tr(0, 0), tr(d.x, d.y)], { duration: 380, easing: 'ease-in-out' });
  },
  async clang(c) {
    const { el, vEl, spr, vSpr, d, s, cx, cy } = c;
    const len = Math.hypot(d.x, d.y) || 1, k = Math.max(0, 1 - (s * .55) / len);
    await A(el, [tr(0, 0), tr(d.x * k, d.y * k)], { duration: 300, easing: 'ease-in' });
    SFX.clang(); sparkStar(cx - (d.x / len) * s * .3, cy - (d.y / len) * s * .3, s, '#fff'); bubble('CLANG!', cx, cy - s * .7);
    A(spr, [{ transform: 'rotate(0)' }, { transform: 'rotate(-20deg)' }, { transform: 'rotate(0)' }], { duration: 220 });
    A(vSpr, [{ transform: 'rotate(0)' }, { transform: 'rotate(10deg)' }, { transform: 'rotate(-10deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(0)' }], { duration: 560 });
    dizzy(cx, cy - s * .45, s);
    await wait(600);
    SFX.bonk();
    A(vSpr, [{ transform: 'rotate(0)', opacity: 1 }, { transform: 'rotate(90deg)', opacity: 1, offset: .7 }, { transform: 'rotate(90deg)', opacity: 0 }], { duration: 480, easing: 'ease-in' });
    await wait(260);
    await A(el, [tr(d.x * k, d.y * k), tr(d.x, d.y)], { duration: 260 });
  },
  async pop(c) {
    const { el, vEl, spr, vSpr, d, dv, s, cx, cy, fx0 } = c;
    SFX.cannon();
    A(spr, [{ transform: 'translateX(0)' }, { transform: `translateX(${-Math.sign(dv.x || 1) * s * .08}px) scale(1.06,.94)` }, { transform: 'translateX(0)' }], { duration: 260 });
    const ball = fx('', fx0.x, fx0.y, s * .2, s * .2); ball.style.cssText += `;background:${K};border-radius:50%;box-shadow:inset -3px -3px 0 rgba(255,255,255,.3)`;
    await A(ball, [tr(0, 0), tr(dv.x, dv.y)], { duration: 260, easing: 'linear' });
    ball.remove(); SFX.inflate();
    await A(vSpr, [{ transform: 'scale(1)' }, { transform: 'scale(1.25,1.3)' }, { transform: 'scale(1.2,1.45)' }, { transform: 'scale(1.6)' }], { duration: 440, easing: 'ease-in' });
    SFX.pop(); confetti(cx, cy, 30, s); bubble('POP!', cx, cy - s * .7);
    A(vEl, [{ opacity: 1 }, { opacity: 0 }], { duration: 60 });
    await wait(260);
    SFX.move();
    await A(el, [tr(0, 0), tr(d.x, d.y)], { duration: 360, easing: 'ease-in-out' });
  },
  async bonk(c) {
    const { el, vEl, d, s, cx, cy } = c;
    await A(el, [tr(0, 0), tr(d.x * .6, d.y * .6)], { duration: 260, easing: 'ease-in' });
    SFX.bonk(); sparkStar(cx, cy, s, '#fff');
    const len = Math.hypot(d.x, d.y) || 1;
    A(vEl, [tr(0, 0, 'rotate(0)'), { ...tr(d.x / len * s * 1.5, d.y / len * s * 1.5 - s * .6, 'rotate(160deg) scale(.7)'), opacity: 0 }], { duration: 520, easing: 'ease-out' });
    await A(el, [tr(d.x * .6, d.y * .6), tr(d.x, d.y)], { duration: 240 });
    await wait(200);
  },
};
function chooseCap(theme, t) {
  if (theme === 'classic') return 'bonk';
  if (theme === 'monster') {
    const fav = { p: 'swallow', n: 'stomp', r: 'stomp', b: 'whack', q: 'swallow', k: 'whack' }[t];
    return t === 'n' || Math.random() < .6 ? fav : pick(['swallow', 'stomp', 'whack']);
  }
  const fav = { p: 'clang', n: 'grenade', r: 'pop', b: 'pop', q: 'grenade', k: 'clang' }[t];
  return Math.random() < .6 ? fav : pick(['grenade', 'clang', 'pop']);
}
async function slide(el, from, to, t) {
  const a = pos(from), b = pos(to), dx = b.x - a.x, dy = b.y - a.y, s = a.s;
  if (t === 'n') {
    SFX.hop();
    await A(el, [tr(0, 0), tr(dx / 2, dy / 2 - s * .85, 'scale(1.22)'), tr(dx, dy)], { duration: 520, easing: 'ease-in-out' });
    A(el.firstChild, [{ transform: 'scale(1.25,.78)' }, { transform: 'scale(1)' }], { duration: 220 });
  } else {
    if (t === 'r' && themeOf((G.board[from] || {}).c || 'w') !== 'classic') SFX.rumble(); else SFX.move();
    await A(el, [tr(0, 0), tr(dx, dy)], { duration: 380, easing: 'cubic-bezier(.4,.1,.3,1)' });
  }
}

// ====================== COACH DAD: flags a piece the kid just left hanging ======================
let coachPre = null, coachOpen = false;
function hanging(c) { // kid pieces the other side could win by chomping (exchange counted)
  const o = c === 'w' ? 'b' : 'w', turn = G.turn, ep = G.ep, out = [];
  G.turn = o;
  for (const m of Engine.legal(G)) {
    if (!m.captured || m.captured.c !== c || m.captured.t === 'k' || out.some(h => h.s === m.to)) continue;
    if (Quest.see(Engine, G, m) > 0) out.push({ s: m.to, p: m.captured, by: G.board[m.from] });
  }
  G.turn = turn; G.ep = ep; return out;
}
function coachAsk(h) {
  const c = h.p.c, o = c === 'w' ? 'b' : 'w';
  $('coach-pcs').innerHTML = svgPiece(themeOf(c), h.p.t, c) + `<span>${UICON.sword}</span>` + svgPiece(themeOf(o), h.by.t, o);
  document.querySelectorAll('.sq.coach').forEach(d => d.classList.remove('coach'));
  const d = document.querySelector(`.sq[data-s="${h.s}"]`); if (d) d.classList.add('coach');
  $('ov-coach').classList.add('on'); SFX.check(); coachOpen = true;
  say(`Uh oh! Your ${pieceName(themeOf(c), h.p.t)} can be chomped by the ${pieceName(themeOf(o), h.by.t)}. Want to take it back?`);
}
function coachDone(undo) {
  $('ov-coach').classList.remove('on'); coachOpen = false;
  document.querySelectorAll('.sq.coach').forEach(d => d.classList.remove('coach'));
  if (undo) { Engine.unmake(G); over = null; sel = -1; selMoves = []; hintMv = null; SFX.undo(); say('Okay! Try another move.'); render(); saveGame(); snap(); return; }
  say('Okay, your choice!'); saveGame(); next();
}
$('coach-undo').addEventListener('click', () => coachDone(true));
$('coach-keep').addEventListener('click', () => coachDone(false));

// ====================== MOVES & TURNS ======================
async function doMove(m) {
  const fromDrop = dropped; dropped = false;
  coachPre = mode === 'game' && S.coach && G.board[m.from].c === kidSide() ? new Set(hanging(kidSide()).map(h => h.p.id)) : null;
  busy = true; skipping = !!RM.matches; sel = -1; selMoves = []; hintMv = null; renderMarks();
  const mover = G.board[m.from], el = els.get(mover.id), victim = m.captured;
  el.classList.add('top'); el.classList.remove('turn');
  const jobs = [];
  if (m.castle) {
    const R = mover.c === 'w' ? 0 : 7, rf = m.castle === 'K' ? R * 8 + 7 : R * 8, rt = m.castle === 'K' ? R * 8 + 5 : R * 8 + 3;
    jobs.push(wait(120).then(() => slide(els.get(G.board[rf].id), rf, rt, 'r')));
  }
  if (victim) {
    const vEl = els.get(victim.id);
    const vsq = m.ep ? m.to + (mover.c === 'w' ? -G.W : G.W) : m.to;
    const a = pos(m.from), b = pos(m.to), v = pos(vsq), s = a.s;
    const c = {
      el, vEl, spr: el.firstChild, vSpr: vEl.firstChild, s,
      d: { x: b.x - a.x, y: b.y - a.y }, dv: { x: v.x - a.x, y: v.y - a.y },
      cx: v.x + s / 2, cy: v.y + s / 2, fx0: { x: a.x + s / 2, y: a.y + s * .35 }, vTheme: themeOf(victim.c),
    };
    const bc = bonusCaps(mover.c);
    jobs.push(CAP[bc.length && Math.random() < .45 ? pick(bc) : chooseCap(themeOf(mover.c), mover.t)](c));
  } else if (!fromDrop) jobs.push(slide(el, m.from, m.to, mover.t));
  else SFX.move();
  await Promise.all(jobs);
  Engine.make(G, m);
  skipping = false; $('fx').innerHTML = '';
  if (m.promo) { SFX.power(); }
  render();
  if (m.promo) { const b = pos(m.to); confetti(b.x + b.s / 2, b.y + b.s / 2, 20, b.s); }
  busy = false;
  afterMove(m, mover, victim);
  saveGame(); snap();
}
function afterMove(m, mover, victim) {
  if (mode === 'lesson') return lessonAfter(m, mover, victim);
  const st = Engine.status(G);
  if (st.over) return endGame(st);
  if (coachPre && mover.c === kidSide()) {
    const fresh = hanging(kidSide()).filter(h => !coachPre.has(h.p.id)); coachPre = null;
    if (fresh.length) { renderSide(); return coachAsk(fresh[0]); }
  }
  if (st.check) { SFX.check(); say(isBot(G.turn) ? 'Check! Nice!' : 'Check! Protect your king!'); }
  else if (victim) {
    if (!isBot(mover.c) && Math.random() < .6) say(pick(['Chomp! Great job!', 'Nice capture!', 'Got one!', 'Awesome!']));
    if (isBot(mover.c) && Math.random() < .5) say('Uh oh! They got one. Watch out for the Chomp Zone!');
  }
  next();
}
function next() {
  renderSide();
  if (over || !isBot(G.turn)) return;
  thinking = true; renderSide();
  botTimer = setTimeout(() => {
    botTimer = null;
    if (!G || over || !isBot(G.turn) || screen !== 'game') { thinking = false; return; }
    const m = Engine.botMove(G, mode === 'lesson' ? L.level : S.level); thinking = false; renderSide();
    if (m) doMove(m);
  }, S.level >= 3 ? 350 : 650);
}
function endGame(st, quiet) {
  over = st; render(); clearGame();
  if (!quiet) logGame(st);
  const winC = st.winner, t = $('end-t');
  if (st.result === 'mate') {
    const kidWin = winC === kidSide();
    t.textContent = S.opp === 'bot' ? (kidWin ? 'You win!' : 'Bot wins!') : (kidWin ? 'Kid wins!' : 'Grown-up wins!');
    $('end-av').innerHTML = svgPiece(themeOf(winC), 'k', winC);
    if (!quiet) { SFX.win(); say(`Checkmate! ${NAME[teamOf(winC)][winC]} win${S.opp === 'bot' && kidWin ? '! Great job!' : '!'}`); rain(); }
  } else {
    t.textContent = "It's a tie!";
    $('end-av').innerHTML = `<div style="display:flex;height:100%">${svgPiece(themeOf('w'), 'k', 'w')}${svgPiece(themeOf('b'), 'k', 'b')}</div>`;
    if (!quiet) { SFX.sparkle(); say(st.result === 'stalemate' ? "Stalemate! Nobody can move, so it's a tie. Good game!" : "It's a tie! Good game!"); }
  }
  setTimeout(() => { if (over === st && screen === 'game') $('ov-end').classList.add('on'); }, quiet ? 0 : 700);
}
function rain() {
  if (RM.matches) return;
  const box = $('rain');
  for (let i = 0; i < 70; i++) {
    const d = document.createElement('div'); const w = 8 + Math.random() * 10;
    d.style.cssText = `position:absolute;left:${Math.random() * 100}%;top:-20px;width:${w}px;height:${w * 1.5}px;background:${pick(CONF)};border-radius:3px`;
    box.appendChild(d);
    d.animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(${(Math.random() - .5) * 200}px,${innerHeight + 40}px) rotate(${Math.random() * 1000}deg)` }], { duration: 1800 + Math.random() * 1600, delay: Math.random() * 900, easing: 'cubic-bezier(.3,.2,.6,1)', fill: 'forwards' }).finished.then(() => d.remove());
  }
}

