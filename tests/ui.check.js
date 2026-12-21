// Source-level regression checks for layout and CI bugs found in the v0.4.0 audit.
const fs = require('fs'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const tpl = read('src/template.html'), ci = read('.github/workflows/ci.yml'), game = read('src/game.js');
let bad = 0;
const check = (ok, msg) => { if (!ok) { bad++; console.log('FAIL ' + msg); } };
// 1. Only the game toolbar may use the .bar class (a Grown-ups progress bar once reused it and collapsed the toolbar)
const barRules = tpl.match(/(^|[}\s,])\.bar[\s{.:,]/g) || [];
check(/\.bar\{display:flex/.test(tpl), 'toolbar .bar rule is missing');
check(!/\.bar\{[^}]*height:\s*\d/.test(tpl) && !/\.bar\{[^}]*overflow:\s*hidden/.test(tpl), '.bar must not set a fixed height or overflow:hidden');
check(!/class="bar"[^]*class="bar"/.test(tpl) && !/class=\\?"bar\\?"/.test(read('src/learn.js')), 'class="bar" must only be the game toolbar');
// 2. A failed deploy must fail CI
check(!/continue-on-error/.test(ci), 'ci.yml must not use continue-on-error');
// 3. Speech asks for US English and does not cancel-then-speak in the same tick
check(/u\.lang = 'en-US'/.test(game), "say() must set u.lang = 'en-US'");
check(!/speechSynthesis\.cancel\(\);\s*const u/.test(game), 'say() must not cancel right before creating and speaking');
// 4. Script animations honour reduced motion
check(/prefers-reduced-motion: reduce/.test(game) && /skipping = !!RM\.matches/.test(game), 'doMove must honour prefers-reduced-motion');
// 5. v0.5.1: Play sits in its own tray, never sticky over the options
check(!/#play\{[^}]*position:\s*sticky/.test(tpl), '#play must not be position:sticky (it covered setup options)');
check(/<div id="tray">[\s\S]*id="continue"[\s\S]*id="play"[\s\S]*<\/div><\/div>\s*<\/section>/.test(tpl), 'Continue and Play must live in #tray, outside the scrolling options');
// 6. iPad Safari must not zoom in on a double-tap, and a pinch over the board must still zoom out
check(/\*,\*::before,\*::after\{touch-action:manipulation\}/.test(tpl), 'every element needs touch-action:manipulation (it is not inherited)');
check(/#board\{[^}]*touch-action:pinch-zoom/.test(tpl), '#board must allow pinch-zoom so a zoomed page can be zoomed out');
for (const [, size] of tpl.matchAll(/(?:#who-name|\.pname)\{[^}]*font-size:(\d+)px/g)) check(+size >= 16, 'inputs under 16px make Safari zoom in');
console.log(bad ? `${bad} UI CHECK FAILURES` : 'UI CHECKS OK');
process.exitCode = bad ? 1 : 0;
