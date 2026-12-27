"""be rude to it: wipe the foam, shave him badly with mouse, keyboard and touch, sound on/off, ?still, no WebGL.
python tools/toy.py URL OUTDIR"""
import sys
from playwright.sync_api import sync_playwright
url, out = sys.argv[1], sys.argv[2]
GPU = ['--use-angle=vulkan', '--enable-gpu', '--ignore-gpu-blocklist']
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True, args=GPU); E = []

    def page(w, h, m=False, br=b, q='', **k):
        c = br.new_context(viewport={'width': w, 'height': h}, has_touch=m, is_mobile=m, device_scale_factor=2 if m else 1, **k); g = c.new_page()
        g.on('console', lambda m: m.type in ('error', 'warning') and E.append(m.text[:300])); g.on('pageerror', lambda e: E.append(str(e)[:300]))
        g.on('response', lambda r: r.status >= 400 and E.append(f'{r.status} {r.url}'))
        g.goto(url + q); g.wait_for_timeout(2500); return g

    def go(g, s):
        y = g.evaluate('scrollY/__unit')
        for i in range(1, 13): g.evaluate(f'__go({y}+({s}-{y})*{i}/12)'); g.wait_for_timeout(25)
        g.wait_for_timeout(900)
    g = page(1366, 768); left = lambda g: g.evaluate('__stat.lft.join()')
    g.click('#snd'); print('sound', g.inner_text('#snd'), g.get_attribute('#snd', 'aria-pressed'))
    go(g, 4.72); g.mouse.move(300, 600)
    for i in range(24): g.mouse.move(300 + i*35, 560 + (90 if i % 2 else -40), steps=3); g.wait_for_timeout(20)
    g.screenshot(path=out + '/t0.png')
    go(g, 10.8); print('text', g.inner_text('#say'), left(g))
    f = g.evaluate('__fp()'); X = lambda x: (f['x']+x*f['s'])/f['W']*1366+683; Y = lambda y: 384-(f['y']+y*f['s'])*76.8

    def drag(pts):
        g.mouse.move(X(pts[0][0]), Y(pts[0][1])); g.mouse.down()
        for x, y in pts[1:]: g.mouse.move(X(x), Y(y), steps=10); g.wait_for_timeout(30)
        g.mouse.up(); g.wait_for_timeout(500)
    drag([(-2.2, 2.4), (-1.2, 2.4), (-.3, 2.4), (-1.6, 2.2)]); print('brow:', g.inner_text('#say'), left(g)); g.screenshot(path=out + '/t1.png')
    for x in (-2.6, -1.8, -1, -.2, .6, 1.4, 2.2, 2.8): drag([(x, -.2), (x, -2), (x, -4.2)])
    print('beard:', g.inner_text('#say'), left(g)); g.screenshot(path=out + '/t2.png')
    g.focus('#regrow'); g.keyboard.press('Enter'); g.wait_for_timeout(1500); print('regrown', left(g), g.inner_text('#say'))
    g.focus('#auto')
    for _ in range(5): g.keyboard.press('Enter'); g.wait_for_timeout(1400)
    print('keyboard:', g.inner_text('#say'), left(g)); g.screenshot(path=out + '/t3.png')
    g.click('#snd'); print('sound', g.inner_text('#snd'))
    go(g, 14.3); print('link hit', g.evaluate("(()=>{const r=document.querySelector('.lanes a:nth-child(3)').getBoundingClientRect();return document.elementFromPoint(120,r.top+r.height/2).closest('a')?.href})()"))
    print('overflow', g.evaluate('document.documentElement.scrollWidth>innerWidth')); g.context.close()
    g = page(390, 844, True); go(g, 10.8); cd = g.context.new_cdp_session(g); y0 = g.evaluate('scrollY')
    T = lambda t, x, y: cd.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [] if t == 'touchEnd' else [{'x': x, 'y': y}]})
    T('touchStart', 120, 420)
    for i in range(40): T('touchMove', 120 + i*4, 420 + (i % 10)*22); g.wait_for_timeout(16)
    T('touchEnd', 0, 0); g.wait_for_timeout(500); print('touch', left(g), 'scrolled by', g.evaluate('scrollY')-y0, g.inner_text('#say')); g.screenshot(path=out + '/t4.png')
    y0 = g.evaluate('scrollY'); T('touchStart', 370, 760)
    for i in range(20): T('touchMove', 370, 760-i*20); g.wait_for_timeout(16)
    T('touchEnd', 0, 0); g.wait_for_timeout(300); print('page still scrolls beside him', g.evaluate('scrollY')-y0)
    go(g, 5.0); T('touchStart', 60, 600)
    for i in range(30): T('touchMove', 60+i*9, 600+i//6); g.wait_for_timeout(16)
    g.screenshot(path=out + '/t5.png'); T('touchEnd', 0, 0); g.context.close()
    for n, (w, h, m) in enumerate(((1366, 768, False), (390, 844, True))):
        g = page(w, h, m, q='?still'); g.screenshot(path=f'{out}/s{n}.png', full_page=True); print('still: live?', g.evaluate("document.documentElement.classList.contains('live')"), g.evaluate('document.documentElement.scrollWidth>innerWidth')); g.context.close()
    g = page(1366, 768, reduced_motion='reduce'); print('reduced motion live?', g.evaluate("document.documentElement.classList.contains('live')")); print('errors', E[:6]); b.close()
    b2 = p.chromium.launch(channel='chrome', headless=True, args=['--disable-gpu', '--disable-software-rasterizer', '--disable-3d-apis']); g = page(1366, 768, br=b2); print('no WebGL live?', g.evaluate("document.documentElement.classList.contains('live')")); b2.close()
