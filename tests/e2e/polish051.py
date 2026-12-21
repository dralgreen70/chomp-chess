# Regression checks for v0.5.1: broken saved games, Coach Dad across a reload, Coach Dad in Pass-and-Play.
# Needs Python Playwright and Chrome.
import asyncio, json, os
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
PAGE = 'file://' + os.path.join(HERE, '..', '..', 'artifact', 'index.html')
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
KEY = 'chompchess.game.v1:p1'
fails = 0
def ok(c, msg):
    global fails
    if not c: fails += 1
    print(('PASS ' if c else 'FAIL ') + msg, flush=True)

CFG = {'board': 'mini', 'opp': 'bot', 'level': 1, 'hcap': 'none', 'side': 'w', 'turn': 'off'}
BROKEN = [
    ('corrupt JSON', 'not json {'),
    ('board "huge"', json.dumps({'cfg': {'board': 'huge'}, 'moves': [{'f': 6, 't': 11, 'p': None}]})),
    ('unknown opponent', json.dumps({'cfg': dict(CFG, opp='alien'), 'moves': [{'f': 6, 't': 11, 'p': None}]})),
    ('square off the board', json.dumps({'cfg': CFG, 'moves': [{'f': 6, 't': 99, 'p': None}]})),
    ('fractional square', json.dumps({'cfg': CFG, 'moves': [{'f': 6.5, 't': 11, 'p': None}]})),
    ('bad promotion piece', json.dumps({'cfg': CFG, 'moves': [{'f': 6, 't': 11, 'p': 'k'}]})),
    ('illegal move list', json.dumps({'cfg': CFG, 'moves': [{'f': 0, 't': 24, 'p': None}]})),
    ('legal then illegal', json.dumps({'cfg': CFG, 'moves': [{'f': 6, 't': 11, 'p': None}, {'f': 6, 't': 11, 'p': None}]})),
    ('moves not a list', json.dumps({'cfg': CFG, 'moves': 'e2e4'})),
]

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        errs = []
        async def page(w=1180, h=820):
            ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=True)
            pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(PAGE); await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(300)
            return pg
        stored = lambda pg: pg.evaluate(f"localStorage.getItem('{KEY}')")
        moves = lambda pg: pg.evaluate(f"(JSON.parse(localStorage.getItem('{KEY}')||'null')||{{moves:[]}}).moves.length")
        on = lambda pg, id: pg.evaluate(f"document.getElementById('{id}').classList.contains('on')")

        # 3: broken saves never throw and never leave a broken Continue button
        pg = await page()
        for name, raw in BROKEN:
            n0 = len(errs)
            await pg.evaluate(f"localStorage.setItem('{KEY}', {json.dumps(raw)})"); await pg.reload(); await pg.wait_for_timeout(300)
            hidden = await pg.evaluate("document.getElementById('continue').hidden")
            gone = await stored(pg) is None
            # also press Continue even though it is hidden, with the bad save put back after Home was drawn
            await pg.evaluate(f"localStorage.setItem('{KEY}', {json.dumps(raw)}); document.getElementById('continue').click()"); await pg.wait_for_timeout(300)
            home = await pg.evaluate("document.getElementById('home').style.display !== 'none' && !document.getElementById('game').classList.contains('on')")
            ok(hidden and gone and home and len(errs) == n0 and await stored(pg) is None and await pg.evaluate("document.getElementById('continue').hidden"),
               f'broken save ({name}): no error, no Continue, save cleared, still on Home')
        # a good save still works
        await pg.evaluate(f"localStorage.setItem('{KEY}', {json.dumps(json.dumps({'cfg': CFG, 'moves': [{'f': 6, 't': 11, 'p': None}]}))})"); await pg.reload(); await pg.wait_for_timeout(300)
        ok(not await pg.evaluate("document.getElementById('continue').hidden"), 'a good save still shows Continue')
        await pg.click('#continue'); await pg.wait_for_timeout(600)
        ok(await on(pg, 'game'), 'a good save still continues')
        await pg.context.close()

        # 4: Coach Dad's "Uh oh!" survives a reload (5x5 vs bot level 1, knight b1 to c3 hangs it)
        pg = await page()
        async def c(s): return await pg.eval_on_selector(f'.sq[data-s="{s}"]', 'e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}')
        await pg.click('#play'); await pg.wait_for_timeout(500)
        await pg.mouse.click(*(await c(1))); await pg.wait_for_timeout(150); await pg.mouse.click(*(await c(12))); await pg.wait_for_timeout(2600)
        ok(await on(pg, 'ov-coach') and await moves(pg) == 1, 'Coach Dad asks after the knight is left hanging')
        await pg.reload(); await pg.wait_for_timeout(400)
        ok(await pg.evaluate("!document.getElementById('continue').hidden"), 'Continue shows after reloading with the prompt open')
        await pg.click('#continue'); await pg.wait_for_timeout(2500)
        ok(await on(pg, 'ov-coach'), 'the "Uh oh!" prompt comes back on Continue')
        ok(await moves(pg) == 1 and await pg.evaluate("!!document.querySelector('.sq.coach[data-s=\"12\"]')"), 'the bot has not moved and the knight is still marked')
        await pg.click('#coach-undo'); await pg.wait_for_timeout(700)
        knight = await pg.evaluate("[...document.querySelectorAll('.pc')].some(e=>e.style.left==='20%'&&e.style.top==='80%')")
        ok(not await on(pg, 'ov-coach') and knight and await stored(pg) is None, 'Oops still takes the move back (knight home on b1)')
        # Keep it after a reload: the bot then plays on
        await pg.mouse.click(*(await c(1))); await pg.wait_for_timeout(150); await pg.mouse.click(*(await c(12))); await pg.wait_for_timeout(2600)
        await pg.reload(); await pg.wait_for_timeout(400); await pg.click('#continue'); await pg.wait_for_timeout(800)
        await pg.click('#coach-keep'); await pg.wait_for_timeout(3500)
        ok(await moves(pg) >= 2 and not await on(pg, 'ov-coach'), 'Keep it after a reload lets the bot play on')
        await pg.reload(); await pg.wait_for_timeout(400); await pg.click('#continue'); await pg.wait_for_timeout(800)
        ok(not await on(pg, 'ov-coach'), 'once answered, the prompt does not come back on the next Continue')
        await pg.context.close()

        # 5: no Coach Dad prompt when the grown-up leaves a piece hanging in Pass-and-Play
        pg = await page()
        await pg.evaluate("document.querySelectorAll('#o-opp .opt')[1].click()"); await pg.wait_for_timeout(150)
        await pg.click('#play'); await pg.wait_for_timeout(500)
        await pg.mouse.click(*(await c(5))); await pg.wait_for_timeout(150); await pg.mouse.click(*(await c(10))); await pg.wait_for_timeout(2600)
        ok(not await on(pg, 'ov-coach') and await moves(pg) == 1, 'couch: the kid\'s safe move gets no prompt')
        await pg.mouse.click(*(await c(16))); await pg.wait_for_timeout(150); await pg.mouse.click(*(await c(10))); await pg.wait_for_timeout(2600)
        ok(await moves(pg) == 2 and not await on(pg, 'ov-coach'), 'couch: no Coach Dad prompt when the grown-up leaves a piece hanging')
        await pg.context.close()

        # mini-games: landing in the Chomp Zone gets swallowed and spat back (and Tap skips it)
        pg = await page()
        await pg.click('#go-minis'); await pg.wait_for_timeout(300)
        for _ in range(12):  # boards are random: deal until a Chomp Zone square is in reach
            await pg.click('.mcard[data-m="hungry-rook"]'); await pg.wait_for_timeout(1000)
            spots = lambda: pg.evaluate("[...document.querySelectorAll('.pc')].map(e=>e.style.left+e.style.top).sort().join()")
            start = await spots()
            for s in range(36):
                await pg.mouse.click(*(await c(s))); await pg.wait_for_timeout(60)
                if await pg.query_selector('.sq.mv'): break
            z = await pg.evaluate("(()=>{const d=document.querySelector('.sq.mv.risky');return d?+d.dataset.s:null})()")
            if z is not None: break
            await pg.click('#b-home'); await pg.wait_for_timeout(300)
        await pg.mouse.click(*(await c(z))); await pg.wait_for_timeout(1200)
        mid = await pg.evaluate("[...document.querySelectorAll('.bub')].map(b=>b.textContent)")
        await pg.wait_for_timeout(2600)
        ok('GULP!' in mid or 'CHOMP ZONE!' in mid, f'Chomp Zone: the monster swallows the piece ({mid})')
        ok(await spots() == start and await pg.evaluate("[...document.querySelectorAll('.pc')].every(e=>!e.getAnimations().length)"), 'Chomp Zone: spat back to where it started, board unchanged')
        await pg.mouse.click(*(await c(s))); await pg.wait_for_timeout(100); await pg.mouse.click(*(await c(z))); await pg.wait_for_timeout(400)
        await pg.mouse.click(*(await c(0))); await pg.wait_for_timeout(300)
        ok(await spots() == start, 'Chomp Zone: tapping the board skips the swallow')
        await pg.click('#lp-hint'); await pg.wait_for_timeout(200)
        ok(await pg.evaluate("document.querySelectorAll('.sq.hint').length > 0"), 'Chomp Zone: the game carries on (Hint works)')
        await pg.context.close()

        # Safari zoom: no double-tap zoom anywhere in a lesson; pinching in is blocked, pinching out is not
        pg = await page()
        await pg.click('#go-learn'); await pg.wait_for_timeout(400)
        await pg.evaluate("document.querySelector('#path button:not([disabled])').click()"); await pg.wait_for_timeout(800)
        if await on(pg, 'ov-story'): await pg.click('#story-x'); await pg.wait_for_timeout(600)
        loose = await pg.evaluate("[...document.body.querySelectorAll('*')].filter(e => !['manipulation','none','pinch-zoom'].includes(getComputedStyle(e).touchAction)).length")
        ok(await on(pg, 'game') and loose == 0, f'zoom: no element in a lesson allows double-tap zoom ({loose} loose)')
        FIRE = '''(type, sel, n, scale) => { const el = document.querySelector(sel), ts = [];
          for (let i = 0; i < n; i++) ts.push(new Touch({ identifier: i, target: el, clientX: 10 + i, clientY: 10 }));
          const e = new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === 'touchend' ? [] : ts, changedTouches: ts });
          Object.defineProperty(e, 'scale', { value: scale }); el.dispatchEvent(e); return e.defaultPrevented; }'''
        fire = lambda t, s, n, k: pg.evaluate(f"({FIRE})('{t}', '{s}', {n}, {k})")
        ok(await fire('touchmove', '#board', 2, 1.2) and not await fire('touchmove', '#board', 2, .8) and not await fire('touchmove', '#board', 1, 1), 'zoom: pinch in blocked, pinch out and one-finger moves allowed')
        await pg.wait_for_timeout(500)
        first = await fire('touchend', '#board', 1, 1); second = await fire('touchend', '#board', 1, 1); btn = await fire('touchend', '#lp-hint', 1, 1)
        ok(not first and second and not btn, 'zoom: a quick second tap is stopped off the buttons, and buttons still take fast taps')
        await pg.context.close()

        ok(not errs, f'no page errors {errs}')
        await b.close()
    print('V0.5.1 CHECKS:', 'ALL PASS' if not fails else f'{fails} FAILED')
    if fails: raise SystemExit(1)
asyncio.run(main())
