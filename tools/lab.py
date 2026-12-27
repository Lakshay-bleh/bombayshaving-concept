"""close-ups of single objects from lab.html (dev server on 5266): python tools/lab.py OUTDIR name=query ..."""
import sys
from playwright.sync_api import sync_playwright
out=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=vulkan','--enable-gpu','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1366,'height':768});E=[]
    g.on('console',lambda m:m.type in('error','warning') and E.append(m.text[:900]));g.on('pageerror',lambda e:E.append(str(e)[:500]))
    for a in sys.argv[2:]:
        n,q=a.split('=',1);E.clear();g.goto('http://localhost:5266/lab.html?'+q)
        try:g.wait_for_function('window.done',timeout=15000)
        except Exception:E.append('timeout')
        g.screenshot(path=f'{out}/{n}.png');print(n,E[:3])
    b.close()
