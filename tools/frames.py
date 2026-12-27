"""full-size frames: python tools/frames.py URL OUTDIR W H s1,s2,..."""
import sys
from playwright.sync_api import sync_playwright
u,o,w,h,ss=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),[float(x) for x in sys.argv[5].split(',')]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=vulkan','--enable-gpu','--ignore-gpu-blocklist']);m=w<700
    g=b.new_context(viewport={'width':w,'height':h},has_touch=m,is_mobile=m,device_scale_factor=2 if m else 1).new_page();E=[]
    g.on('console',lambda m:m.type in('error','warning') and E.append(m.text[:600]));g.on('pageerror',lambda e:E.append(str(e)[:400]))
    g.goto(u);g.wait_for_timeout(3000);y=0
    for s in ss:
        for k in range(1,13):g.evaluate(f'__go({y}+({s}-{y})*{k}/12)');g.wait_for_timeout(28)
        y=s;g.wait_for_timeout(1000);g.screenshot(path=f'{o}/f{s}.png')
    print(E[:4]);b.close()
