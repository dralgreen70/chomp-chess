# Regression checks for the v0.4.0 audit fixes (Phase 1). Needs Python Playwright and Chrome.
import asyncio, json, os
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
PAGE = 'file://' + os.path.join(HERE, '..', '..', 'artifact', 'index.html')
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
VIEWS = [('iPad landscape', 1180, 820), ('iPad portrait', 820, 1180), ('iPhone', 390, 844)]
SPEECH_STUB = """
(() => {
  const calls = []; window.__speech = calls;
  const stub = { speaking: false, pending: false,
    speak(u) { calls.push(['speak', u.lang, u.voice ? u.voice.name : null, performance.now()]); this.speaking = true; setTimeout(() => { this.speaking = false; }, 400); },
    cancel() { calls.push(['cancel', null, null, performance.now()]); this.speaking = false; },
    getVoices() { return [{ name: 'Fred', lang: 'en-US', localService: true }, { name: 'Samantha', lang: 'en-US', localService: true }, { name: 'Amelie', lang: 'fr-CA', localService: true }]; },
    addEventListener() {} };
  Object.defineProperty(window, 'speechSynthesis', { value: stub, configurable: true });
})();
"""
fails = 0
def ok(c, msg):
    global fails
    if not c: fails += 1
    print(('PASS ' if c else 'FAIL ') + msg, flush=True)

async def visible_and_tappable(pg, sel):
    return await pg.evaluate("""(sel) => { const e = document.querySelector(sel); if (!e) return false;
      const r = e.getBoundingClientRect(); if (r.width < 40 || r.height < 40) return false;
      if (r.top < 0 || r.left < 0 || r.bottom > innerHeight || r.right > innerWidth) return false;
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!hit && e.contains(hit); }""", sel)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        errs = []
        async def page(w, h, **kw):
            ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=True, **kw)
            pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(PAGE); await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(300)
            return pg
        # 1 + 5a: toolbar visible everywhere; Play above the fold
        for name, w, h in VIEWS:
            pg = await page(w, h)
            ok(await visible_and_tappable(pg, '#play'), f'{name}: Play button is above the fold and tappable')
            await pg.click('#play'); await pg.wait_for_timeout(500)
            bar_h = await pg.evaluate("document.querySelector('#game .bar').getBoundingClientRect().height")
            ok(bar_h >= 60, f'{name}: game toolbar is not collapsed ({bar_h:.0f}px tall)')
            for sel in ['#b-home', '#t-classic', '#t-chomp', '#t-sound', '#t-voice']:
                ok(await visible_and_tappable(pg, sel), f'{name}: {sel} fully visible and tappable in a game')
            await pg.click('#b-home'); await pg.wait_for_timeout(300)
            await pg.evaluate("localStorage.setItem('chompchess.profiles.v1', JSON.stringify({list:[{id:'t',name:'Tester',av:0,track:'big'}],cur:'t'}));localStorage.setItem('chompchess.learn.v1:t', JSON.stringify({done:{},all:true,story:{p:1,r:1,n:1,b:1,q:1,k:1}}))"); await pg.reload(); await pg.wait_for_timeout(300)
            await pg.click('#go-learn'); await pg.wait_for_timeout(300)
            await pg.evaluate("document.querySelector('.node[data-i=\"1\"]').click()"); await pg.wait_for_timeout(500)
            ok(await visible_and_tappable(pg, '#b-home'), f'{name}: Home fully visible and tappable in a lesson')
            await pg.context.close()

        # v0.5.1: Play and Continue sit in a tray below the options and never cover one
        LAYOUT = [('iPad portrait', 820, 1180), ('iPad landscape', 1180, 820), ('iPhone', 390, 844), ('iPhone SE', 375, 667), ('iPhone landscape', 844, 390)]
        SAVE = "localStorage.setItem('chompchess.game.v1:p1', JSON.stringify({t:1,cfg:{board:'mini',opp:'bot',level:1,hcap:'none',side:'w',turn:'off'},moves:[{f:6,t:11,p:null}]}))"
        OVERLAP = """() => {
          const sc = document.getElementById('home-scroll').getBoundingClientRect();
          const tray = ['#play', '#continue'].map(s => document.querySelector(s)).filter(e => !e.hidden).map(e => e.getBoundingClientRect());
          const bad = [];
          for (const e of document.querySelectorAll('#home-scroll button, #home-scroll .lab, #home-scroll .who')) {
            if (!e.offsetParent) continue;
            const r = e.getBoundingClientRect();
            // the part of it that can be seen: clipped by the scrolling area and the screen
            const v = { l: Math.max(r.left, sc.left, 0), t: Math.max(r.top, sc.top, 0), r: Math.min(r.right, sc.right, innerWidth), b: Math.min(r.bottom, sc.bottom, innerHeight) };
            if (v.r <= v.l || v.b <= v.t) continue;
            for (const p of tray) if (v.l < p.right && v.r > p.left && v.t < p.bottom && v.b > p.top) bad.push(e.id || e.textContent.trim().slice(0, 20));
          }
          return bad;
        }"""
        for name, w, h in LAYOUT:
            for cont in (False, True):
                for opp in (0, 1):
                    pg = await page(w, h)
                    if cont: await pg.evaluate(SAVE); await pg.reload(); await pg.wait_for_timeout(300)
                    await pg.evaluate(f"document.querySelectorAll('#o-opp .opt')[{opp}].click()"); await pg.wait_for_timeout(150)
                    tag = f"{name}{' + Continue' if cont else ''}, {'bot' if opp == 0 else 'grown-up'}"
                    if cont: ok(await pg.evaluate("!document.getElementById('continue').hidden"), f'{tag}: Continue is showing')
                    ok(await visible_and_tappable(pg, '#play'), f'{tag}: Play fully visible without scrolling')
                    top = await pg.evaluate(OVERLAP)
                    await pg.evaluate("(()=>{const s=document.getElementById('home-scroll');s.scrollTop=s.scrollHeight})()"); await pg.wait_for_timeout(100)
                    bottom = await pg.evaluate(OVERLAP)
                    last = await pg.evaluate("(()=>{const s=document.getElementById('home-scroll').getBoundingClientRect();const t=[...document.querySelectorAll('#home-scroll .team .opt')].pop().getBoundingClientRect();return t.bottom<=s.bottom+1&&t.top>=s.top-1})()")
                    ok(not top and not bottom and last, f'{tag}: nothing under Play at top {top} or bottom {bottom}; team pickers scroll clear: {last}')
                    await pg.context.close()

        pg = await page(1180, 820)
        async def c(s): return await pg.eval_on_selector(f'.sq[data-s="{s}"]', 'e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}')
        async def dragmv(a, z):
            x0, y0 = await c(a); x1, y1 = await c(z)
            await pg.mouse.move(x0, y0); await pg.mouse.down()
            for k in range(1, 9): await pg.mouse.move(x0 + (x1 - x0) * k / 8, y0 + (y1 - y0) * k / 8)
            await pg.mouse.up()
        saved = lambda: pg.evaluate("JSON.parse(localStorage.getItem('chompchess.game.v1:'+(JSON.parse(localStorage.getItem('chompchess.profiles.v1'))||{cur:'p1'}).cur)||'null')")
        await pg.click('#play'); await pg.wait_for_timeout(500)
        # 6c: colour-blind marks on risky squares (b3 is attacked by two monster pawns)
        await pg.mouse.click(*(await c(6))); await pg.wait_for_timeout(200)
        st = await pg.evaluate("(()=>{const d=document.querySelector('.sq[data-s=\"11\"]');const s=getComputedStyle(d,'::after');return {risky:d.classList.contains('risky'),bg:s.backgroundImage,tf:s.transform}})()")
        ok(st['risky'] and 'repeating-linear-gradient' in st['bg'] and st['tf'] != 'none', 'risky landing square is a striped diamond, not only red')
        await pg.mouse.click(*(await c(6))); await pg.wait_for_timeout(150)  # deselect
        # 3: drag to a legal square
        await dragmv(6, 11); await pg.wait_for_timeout(2600)
        s1 = await saved()
        ok(s1 and s1['moves'][0] == {'f': 6, 't': 11, 'p': None}, 'drag-and-drop makes the move')
        n1 = len(s1['moves']) if s1 else 0
        # 3: illegal drop snaps back (pawn c2 cannot jump two squares on the mini board)
        await dragmv(7, 17); await pg.wait_for_timeout(600)
        s2 = await saved()
        pos7 = await pg.evaluate("[...document.querySelectorAll('.pc')].some(e=>e.style.left==='40%'&&e.style.top==='60%'&&!e.style.transform)")
        ok(len(s2['moves']) == n1 and pos7 and await pg.evaluate("!document.querySelector('.sq.sel')"), 'illegal drop snaps back, changes nothing and clears the selection')
        # 3: tap-then-tap still works
        # (the bot's reply is random, so use a pawn that can still step forward rather than always c2-c3)
        tf = tt = None
        for f in (7, 8, 9, 5):
            await pg.mouse.click(*(await c(f))); await pg.wait_for_timeout(150)
            t = await pg.evaluate("(()=>{const d=document.querySelector('.sq.mv');return d?+d.dataset.s:null})()")
            if t is not None: tf, tt = f, t; break
            await pg.mouse.click(*(await c(f))); await pg.wait_for_timeout(100)
        await pg.mouse.click(*(await c(tt))); await pg.wait_for_timeout(2600)
        s3 = await saved()
        ok(len(s3['moves']) > n1 and {'f': tf, 't': tt, 'p': None} in s3['moves'], f'tap-then-tap still moves ({tf} to {tt})')
        # 4: game survives a reload; Continue Game on Home
        before = len(s3['moves'])
        await pg.reload(); await pg.wait_for_timeout(400)
        ok(await visible_and_tappable(pg, '#continue'), 'Continue Game shows on Home after a reload')
        await pg.click('#continue'); await pg.wait_for_timeout(700)
        back = await pg.evaluate("document.getElementById('game').classList.contains('on')")
        pawn = await pg.evaluate("[...document.querySelectorAll('.pc')].some(e=>e.style.left==='20%'&&e.style.top==='40%')")
        ok(back and pawn and len((await saved())['moves']) == before, 'Continue Game restores the same position')
        if await pg.evaluate("document.getElementById('ov-coach').classList.contains('on')"): await pg.click('#coach-keep'); await pg.wait_for_timeout(300)
        # 5b: intro Next hidden until a move
        await pg.click('#b-home'); await pg.wait_for_timeout(300)
        await pg.evaluate("localStorage.setItem('chompchess.profiles.v1', JSON.stringify({list:[{id:'t',name:'Tester',av:0,track:'big'}],cur:'t'}));localStorage.setItem('chompchess.learn.v1:t', JSON.stringify({done:{},all:true,story:{p:1,r:1,n:1,b:1,q:1,k:1}}))"); await pg.reload(); await pg.wait_for_timeout(300)
        await pg.click('#go-learn'); await pg.wait_for_timeout(300)
        await pg.evaluate("document.querySelector('.node[data-i=\"0\"]').click()"); await pg.wait_for_timeout(600)
        ok(await pg.evaluate("getComputedStyle(document.getElementById('lp-go')).display === 'none'"), 'intro Next is hidden before the first move')
        mv = await pg.evaluate("+document.querySelector('.sq.mv').dataset.s"); await pg.mouse.click(*(await c(mv))); await pg.wait_for_timeout(900)
        ok(await pg.evaluate("getComputedStyle(document.getElementById('lp-go')).display !== 'none'"), 'intro Next appears after the first move')
        await pg.context.close()

        # 6b: reduced motion makes captures instant and skips confetti
        pg = await page(1180, 820, reduced_motion='reduce')
        await pg.evaluate("localStorage.setItem('chompchess.profiles.v1', JSON.stringify({list:[{id:'t',name:'Tester',av:0,track:'big'}],cur:'t'}));localStorage.setItem('chompchess.learn.v1:t', JSON.stringify({done:{},all:true,story:{p:1,r:1,n:1,b:1,q:1,k:1}}))"); await pg.reload(); await pg.wait_for_timeout(300)
        await pg.click('#go-learn'); await pg.wait_for_timeout(300)
        await pg.evaluate("document.querySelector('.node[data-i=\"1\"]').click()"); await pg.wait_for_timeout(600)
        await pg.mouse.click(*(await c(5))); await pg.wait_for_timeout(100); await pg.mouse.click(*(await c(10))); await pg.wait_for_timeout(250)
        res = await pg.evaluate("({pcs: document.querySelectorAll('.pc').length, fx: document.querySelectorAll('#fx > *').length})")
        ok(res['pcs'] == 1 and res['fx'] == 0, f'reduced motion: capture finishes at once with no confetti ({res})')
        await pg.context.close()

        # 6a: speech asks for US English, picks a clear voice, no cancel-then-speak in the same tick
        ctx = await b.new_context(viewport={'width': 1180, 'height': 820}, has_touch=True)
        await ctx.add_init_script(SPEECH_STUB)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(PAGE); await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(300)
        await pg.click('#play'); await pg.wait_for_timeout(100)
        await pg.click('#t-chomp'); await pg.wait_for_timeout(50); await pg.click('#t-chomp'); await pg.wait_for_timeout(500)
        calls = await pg.evaluate("window.__speech")
        speaks = [x for x in calls if x[0] == 'speak']
        ok(speaks and all(x[1] == 'en-US' for x in speaks), 'every utterance is en-US')
        vname = await pg.evaluate("document.documentElement.dataset.voice")
        ok(vname == 'Samantha', f'prefers a clear US voice (got {vname})')
        same_tick = any(calls[i][0] == 'cancel' and calls[i + 1][0] == 'speak' and calls[i + 1][3] - calls[i][3] < 50 for i in range(len(calls) - 1))
        ok(bool(calls) and calls[0][0] == 'speak' and not same_tick and len(speaks) >= 2, f'no speak() right after cancel(); newest line wins ({len(speaks)} spoken)')
        await ctx.close()
        ok(not errs, f'no page errors {errs}')
        await b.close()
    print('PHASE 1 CHECKS:', 'ALL PASS' if not fails else f'{fails} FAILED')
asyncio.run(main())
