# Phase 2 checks: profiles, age tracks, prizes, Coach Dad, playing second, board turning, mini-games, stories.
import asyncio, os
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
PAGE = 'file://' + os.path.join(HERE, '..', '..', 'artifact', 'index.html')
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
fails = 0
def ok(c, msg):
    global fails
    if not c: fails += 1
    print(('PASS ' if c else 'FAIL ') + msg, flush=True)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        errs = []
        pg = await b.new_page(viewport={'width': 1180, 'height': 820}, has_touch=True)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        async def c(s): return await pg.eval_on_selector(f'.sq[data-s="{s}"]', 'e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}')
        async def fresh(js=''):
            await pg.goto(PAGE); await pg.evaluate("localStorage.clear();" + js); await pg.reload(); await pg.wait_for_timeout(300)
        units = lambda: pg.evaluate("[...document.querySelectorAll('.unit h2')].map(e=>e.textContent)")

        # ---- profiles & tracks ----
        await fresh()
        prof = await pg.evaluate("JSON.parse(localStorage.getItem('chompchess.profiles.v1'))")
        ok(prof['list'][0]['track'] == 'little', 'a brand-new install starts on the ages 5–6 track')
        await pg.click('#go-learn'); await pg.wait_for_timeout(300)
        u = await units()
        ok('Openings' not in u and 'Big kid lessons' in u and u.index("Who's got your back?") < u.index('Checkmate'), f'little track hides big-kid units; defending comes before checkmate ({u})')
        await pg.click('#l-who'); await pg.click('#who-add'); await pg.click('.avpick[data-av="3"]'); await pg.fill('#who-name', 'Sis'); await pg.click('#who-big'); await pg.click('#who-go'); await pg.wait_for_timeout(400)
        u2 = await units()
        ok('Openings' in u2 and await pg.inner_text('#l-who') == '', f'new 7–10 player sees every unit ({len(u2)} units)')
        await pg.evaluate("document.querySelector('.node[data-i=\"0\"]').click()"); await pg.wait_for_timeout(600)
        ok(await pg.evaluate("document.getElementById('ov-story').classList.contains('on')"), 'story time plays before the first pawn lesson')
        await pg.wait_for_timeout(1500); await pg.click('#story-x'); await pg.wait_for_timeout(400)
        ok(await pg.evaluate("document.getElementById('game').classList.contains('lesson')"), 'closing the story starts the lesson')
        await pg.click('#b-home'); await pg.wait_for_timeout(300)
        ok(await pg.evaluate("!!document.querySelector('.storyb[data-story=\"p\"]')"), 'the story can be replayed from the unit header')
        # separate progress
        await pg.evaluate("(()=>{const P=JSON.parse(localStorage.getItem('chompchess.profiles.v1'));const id=P.cur;const d=JSON.parse(localStorage.getItem('chompchess.learn.v1:'+id));d.done={'pawn-1':3,'pawn-2':3,'pawn-3':3,'pawn-boss':3,'rook-1':3,'rook-2':3};localStorage.setItem('chompchess.learn.v1:'+id,JSON.stringify(d))})()")
        await pg.reload(); await pg.wait_for_timeout(300); await pg.click('#go-learn'); await pg.wait_for_timeout(300)
        s_sis = await pg.inner_text('#lstars')
        await pg.click('#l-who'); await pg.click('.pbtn[data-id="p1"]'); await pg.wait_for_timeout(400)
        s_p1 = await pg.inner_text('#lstars')
        ok(s_sis.strip() == '18' and s_p1.strip() == '0', f'each player keeps their own stars ({s_sis.strip()} vs {s_p1.strip()})')
        # ---- prizes ----
        await pg.click('#l-who'); await pg.click('.pbtn:not(.add):not(.cur)'); await pg.wait_for_timeout(400)
        ok(await pg.evaluate("document.getElementById('l-prize').classList.contains('new')"), 'prize badge appears when stars unlock something')
        await pg.click('#l-prize'); await pg.wait_for_timeout(200)
        open_ = await pg.evaluate("[...document.querySelectorAll('.prize')].map(b=>b.dataset.p+':'+!b.classList.contains('locked')).join()")
        ok('gold:true' in open_ and 'disco:true' in open_ and 'rainbow:false' in open_, f'18 stars unlock gold and disco only ({open_})')
        await pg.click('.prize[data-p="rainbow"]'); await pg.click('.prize[data-p="gold"]'); await pg.click('.prize[data-p="disco"]'); await pg.click('#prize-x')
        await pg.evaluate("document.querySelector('.node[data-i=\"1\"]').click()"); await pg.wait_for_timeout(600)
        sk = await pg.evaluate("[...document.querySelectorAll('.pc')].map(e=>e.dataset.skin)")
        ok('gold' in sk and sk.count('gold') == 1, f'equipped skin shows on the kid piece only ({sk})')
        await pg.mouse.click(*(await c(5))); await pg.mouse.click(*(await c(10))); await pg.wait_for_timeout(2600)
        ok(await pg.evaluate("document.querySelectorAll('.pc').length === 1 || document.querySelector('#lp-prog i.done')"), 'a capture with bonus animations on still completes')
        await pg.click('#b-home'); await pg.wait_for_timeout(300)

        # ---- coach dad, play second, board turning ----
        await fresh("localStorage.setItem('chompchess.v1', JSON.stringify({side:'w',opp:'bot',board:'mini',level:1,coach:true}))")
        await pg.click('#play'); await pg.wait_for_timeout(400)
        await pg.mouse.click(*(await c(1))); await pg.mouse.click(*(await c(12))); await pg.wait_for_timeout(1800)
        ok(await pg.evaluate("document.getElementById('ov-coach').classList.contains('on')"), 'Coach Dad flags a knight left hanging')
        await pg.click('#coach-undo'); await pg.wait_for_timeout(400)
        ok(await pg.evaluate("[...document.querySelectorAll('.pc')].some(e=>e.style.left==='20%'&&e.style.top==='80%') && !document.querySelector('.sq.last')"), 'Oops takes the move back before the bot replies')
        await pg.mouse.click(*(await c(7))); await pg.mouse.click(*(await c(12))); await pg.wait_for_timeout(2400)
        ok(await pg.evaluate("!document.getElementById('ov-coach').classList.contains('on') && !!document.querySelector('.sq.last')"), 'a safe move gets no warning and the bot replies')
        await fresh("localStorage.setItem('chompchess.v1', JSON.stringify({side:'b',opp:'bot',board:'mini',level:1}))")
        await pg.click('#play'); await pg.wait_for_timeout(2600)
        ok(await pg.evaluate("document.querySelector('.sq[data-s=\"20\"]').getBoundingClientRect().top > document.querySelector('.sq[data-s=\"0\"]').getBoundingClientRect().top && !!document.querySelector('.sq.last')"), 'kid playing second: bot opens, kid pieces at the bottom')
        await fresh("localStorage.setItem('chompchess.v1', JSON.stringify({side:'w',opp:'couch',board:'mini',turn:'across',coach:false}))")
        await pg.click('#play'); await pg.wait_for_timeout(300)
        await pg.mouse.click(*(await c(7))); await pg.mouse.click(*(await c(12))); await pg.wait_for_timeout(1600)
        rot = await pg.evaluate("document.getElementById('board').classList.contains('rot')")
        await pg.mouse.click(*(await c(18))); await pg.mouse.click(*(await c(13))); await pg.wait_for_timeout(1600)
        ok(rot and await pg.evaluate("!document.getElementById('board').classList.contains('rot')"), 'sit-across rotates for the grown-up and back for the kid')

        # ---- mini-games: each played to the end by following hints ----
        await fresh()
        for mid in ['hungry-rook', 'hungry-queen', 'knight-hop', 'kp-race']:
            await pg.click('#go-minis'); await pg.wait_for_timeout(300)
            await pg.click(f'.mcard[data-m="{mid}"]'); await pg.wait_for_timeout(600)
            await pg.wait_for_timeout(400); await pg.evaluate("document.dispatchEvent(new Event('x'))")
            ok(await pg.evaluate("document.querySelectorAll('.sq.guarded').length") == 0, f'{mid}: no stray shields on the board')
            done = False
            for turn in range(160):
                if await pg.evaluate("document.getElementById('ov-done').classList.contains('on')"): done = True; break
                if not await pg.evaluate("!document.getElementById('lp-hint').disabled"): await pg.wait_for_timeout(300); continue
                await pg.click('#lp-hint'); await pg.wait_for_timeout(150)
                h = await pg.evaluate("(()=>{const s=document.querySelector('.sq.sel');const t=[...document.querySelectorAll('.sq.hint')].find(d=>d!==s);return t?+t.dataset.s:null})()")
                if h is None: await pg.wait_for_timeout(300); continue
                await pg.mouse.click(*(await c(h))); await pg.wait_for_timeout(250)
                if await pg.evaluate("document.getElementById('ov-promo').classList.contains('on')"): await pg.click('#promos button[data-t="q"]')
                await pg.wait_for_timeout(900)
            ok(done, f'mini-game {mid} can be finished')
            await pg.click('#d-map'); await pg.wait_for_timeout(300)
            await pg.click('#m-home'); await pg.wait_for_timeout(300)
        best = await pg.evaluate("JSON.parse(localStorage.getItem('chompchess.learn.v1:p1')).mini")
        ok(len(best) == 4, f'mini-game best scores are saved ({best})')
        ok(not errs, f'no page errors {errs}')
        await b.close()
    print('PHASE 2 CHECKS:', 'ALL PASS' if not fails else f'{fails} FAILED')
asyncio.run(main())
