# End-to-end: a robot plays every lesson on the built page, tapping like a kid would.
# Needs Python Playwright and Chrome. Usage: python3 tests/e2e/run_lessons.py FIRST LAST
import asyncio, json, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
PAGE = 'file://' + os.path.join(HERE, '..', '..', 'artifact', 'index.html')
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
from playwright.async_api import async_playwright
SOL = json.load(open(os.path.join(HERE, 'solutions.json')))
START, END = int(sys.argv[1]), int(sys.argv[2])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        pg = await b.new_page(viewport={'width': 1180, 'height': 820}, has_touch=True)
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(PAGE)
        await pg.evaluate("localStorage.setItem('chompchess.profiles.v1', JSON.stringify({list:[{id:'t',name:'Tester',av:0,track:'big'}],cur:'t'}));localStorage.setItem('chompchess.learn.v1:t', JSON.stringify({done:{},all:true,story:{p:1,r:1,n:1,b:1,q:1,k:1}}))"); await pg.reload()
        await pg.click('#go-learn'); await pg.wait_for_timeout(300)
        async def sqc(s):
            return await pg.eval_on_selector(f'.sq[data-s="{s}"]', 'e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}')
        async def tap(s):
            await pg.mouse.click(*(await sqc(s)))
        async def settle():
            # skip animations by tapping the board, then wait until idle
            await pg.wait_for_timeout(120)
            await pg.mouse.click(5 + (await sqc(0))[0] - 1, (await sqc(0))[1])
            await pg.wait_for_timeout(350)
        async def stepidx():
            return await pg.evaluate("[...document.querySelectorAll('#lp-prog i')].findIndex(i=>i.classList.contains('now'))")
        async def done():
            return await pg.evaluate("document.getElementById('ov-done').classList.contains('on')")
        for li in range(START, END):
            L = SOL[li]; t0 = time.time()
            await pg.evaluate(f"document.querySelector('.node[data-i=\"{li}\"]').click()"); await pg.wait_for_timeout(400)
            for si, st in enumerate(L['steps']):
                for _ in range(60):
                    if await stepidx() == si: break
                    await pg.wait_for_timeout(100)
                if si > 0: await pg.wait_for_timeout(2300)
                if st['t'] == 'intro':
                    for k in range(st['n']):
                        mv = await pg.evaluate("+document.querySelector('.sq.mv,.sq.cap').dataset.s")
                        await tap(mv); await settle()
                elif st['t'] == 'moves':
                    for f, to in st['moves']:
                        await tap(f); await pg.wait_for_timeout(80); await tap(to); await settle()
                elif st['t'] == 'quiz':
                    if not st['sq']: await pg.click('#lp-stuck')
                    for s in st['sq']: await tap(s); await pg.wait_for_timeout(120)
                elif st['t'] == 'skip':
                    await pg.click('#lp-skip'); await pg.wait_for_timeout(300)
                elif st['t'] == 'pick':
                    await tap(st['sq']); await settle()
                elif st['t'] == 'battle':
                    for turn in range(140):
                        if await done() or await stepidx() != si: break
                        ok = await pg.evaluate("!document.getElementById('lp-hint').disabled")
                        if not ok: await pg.wait_for_timeout(250); continue
                        await pg.click('#lp-hint'); await pg.wait_for_timeout(150)
                        h = await pg.evaluate("(()=>{const s=document.querySelector('.sq.sel');const t=[...document.querySelectorAll('.sq.hint')].find(d=>d!==s);return t?+t.dataset.s:null})()")
                        if h is None: await pg.wait_for_timeout(250); continue
                        await tap(h); await pg.wait_for_timeout(200)
                        if await pg.evaluate("document.getElementById('ov-promo').classList.contains('on')"):
                            pr = await pg.evaluate("document.getElementById('lp-hint').dataset.promo || 'q'")
                            await pg.click(f'#promos button[data-t="{pr}"]')
                        await settle(); await pg.wait_for_timeout(900)
                if si == 0 and li == START: pass
            for _ in range(60):
                if await done(): break
                await pg.wait_for_timeout(100)
            ok = await done()
            stars = await pg.evaluate("document.querySelectorAll('#d-stars path[stroke=\"#2a2233\"]').length")
            print(f"{L['id']:14} {'DONE' if ok else 'STUCK'} stars={stars} {time.time()-t0:.1f}s", flush=True)
            if not ok: await pg.screenshot(path=os.path.join(HERE, f'stuck_{L["id"]}.png'))
            await pg.click('#d-map') if ok else await pg.click('#b-home')
            await pg.wait_for_timeout(300)
        pass
        print('ERRORS', errs)
        await b.close()
asyncio.run(main())
