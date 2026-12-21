const PWA = /*@@PWA_FLAG@@*/false;
// ====================== NO SURPRISE ZOOM (iPad Safari) ======================
// Little hands double-tap and rest extra fingers on the screen. Block zooming IN, but always let a pinch
// zoom OUT, so a page that is already zoomed can never get stuck that way.
let lastTap = 0;
document.addEventListener('touchend', e => {
  const now = Date.now(), quick = now - lastTap < 400; lastTap = now;
  if (quick && e.cancelable && !(e.target.closest && e.target.closest('button,input,label,a'))) e.preventDefault();
}, { passive: false });
document.addEventListener('touchmove', e => {
  if (e.touches.length > 1 && e.scale > 1 && e.cancelable) e.preventDefault();
}, { passive: false });
// ====================== BUTTONS ======================
$('undo').addEventListener('click', () => {
  if (busy || !G.history.length) return;
  clearTimeout(botTimer); botTimer = null; thinking = false;
  do { Engine.unmake(G); } while (G.history.length && isBot(G.turn));
  over = null; sel = -1; selMoves = []; hintMv = null; $('ov-end').classList.remove('on');
  SFX.undo(); say(pick(['Oops! Try again.', 'Let\'s try that again!', 'Rewind!']));
  render(); next(); saveGame(); snap();
});
$('hint').addEventListener('click', () => {
  if (busy || over || isBot(G.turn)) return;
  thinking = true; renderSide();
  setTimeout(() => {
    const m = Engine.hint(G); thinking = false; if (!m) return renderSide();
    hintMv = m; sel = m.from; selMoves = Engine.legal(G, m.from);
    SFX.sparkle(); say('Try this one!');
    render();
  }, 30);
});
$('b-home').addEventListener('click', () => { SFX.select(); if (mode === 'lesson' && L && L.l.mini) showMinis(); else if (mode === 'lesson') showLearn(); else show('home'); snap(); });
$('continue').addEventListener('click', () => { ac(); continueGame(); });
$('e-home').addEventListener('click', () => { show('home'); snap(); });
$('e-again').addEventListener('click', () => startGame());
$('e-look').addEventListener('click', () => $('ov-end').classList.remove('on'));
addEventListener('resize', () => { if (screen === 'game' && !busy) render(); });

// ====================== KEEP STATE ACROSS RELOADS ======================
function hot() { try { return (window.claude && window.claude.hot) || null; } catch (e) { return null; } }
function snap() {
  const h = hot(); if (!h || !h.snapshot) return;
  try { h.snapshot(() => ({ S, screen, mode, li: L ? L.i : null, moves: G && screen === 'game' && mode === 'game' ? G.history.map(u => ({ f: u.m.from, t: u.m.to, p: u.m.promo || null })) : null })); } catch (e) {}
}
function restore(d) {
  if (!d || !d.S) return;
  Object.assign(S, d.S);
  if (d.mode === 'lesson' && d.li != null && d.li >= 0 && ORDER[d.li]) startLesson(d.li);
  else if (d.screen === 'minis') showMinis();
  else if (d.screen === 'learn' || d.screen === 'grown' || d.mode === 'lesson') showLearn();
  else if (d.screen === 'game' && d.moves) { try { startGame(d.moves); } catch (e) { show('home'); } } else if (screen === 'home') drawHome();
}
// Offline support when hosted as its own site (GitHub Pages); does nothing inside Claude.
if (PWA && 'serviceWorker' in navigator) { try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {} }
// Start right away; a reload-restore (when the viewer offers one) only adds to this.
show('home');
const h0 = hot();
if (h0 && h0.ready) { try { h0.ready(d => { if (screen === 'home' && !G) restore(d); }); } catch (e) {} }
else if (h0 && h0.data) restore(h0.data);
snap();
