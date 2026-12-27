"""pictures for ?still and the share card, taken from the page itself: python tools/stills-v2.py URL"""
import sys, io, os
sys.path.append("/usr/lib/python3/dist-packages")
from PIL import Image
from playwright.sync_api import sync_playwright
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True, args=['--use-angle=vulkan', '--enable-gpu', '--ignore-gpu-blocklist'])

    def shot(w, h, s):
        g = b.new_context(viewport={'width': w, 'height': h}).new_page(); g.goto(sys.argv[1]); g.wait_for_timeout(2000)
        g.add_style_tag(content='.banner,.top,.cap,footer{visibility:hidden!important}')
        for k in range(1, 16): g.evaluate(f'__go({s}*{k}/15)'); g.wait_for_timeout(40)
        g.wait_for_timeout(1300); i = Image.open(io.BytesIO(g.screenshot())).convert('RGB'); g.context.close(); return i
    for n, s in (('day', 1.2), ('chin', 7.56), ('moo', 9.75), ('help', 3.0), ('foam', 4.08)): shot(1200, 675, s).resize((900, 506), Image.LANCZOS).save(f'{R}/tools/src-v2/still-{n}.webp', quality=66, method=6)
    shot(1200, 630, 9.75).save(f'{R}/tools/src-v2/public/share.jpg', quality=82); b.close()
print([(f, os.path.getsize(f'{R}/{f}')//1024) for f in ('tools/src-v2/still-day.webp', 'tools/src-v2/still-chin.webp', 'tools/src-v2/still-moo.webp', 'tools/src-v2/still-help.webp', 'tools/src-v2/still-foam.webp', 'tools/src-v2/public/share.jpg')])
