"""Letter outlines (cap height = 1) from Alfa Slab One for the 3D and hairy words, plus subset page fonts.
Needs fonttools and brotli:  python tools/bake.py"""
import json, os
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools import subset

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
N = R + '/node_modules/@fontsource/'
D = N + 'alfa-slab-one/files/alfa-slab-one-latin-400-normal.woff2'
f = TTFont(D); cm = f.getBestCmap(); gs = f.getGlyphSet()


def contours(ch):
    pen = DecomposingRecordingPen(gs); gs[cm[ord(ch)]].draw(pen); cs = []; c = None
    for op, a in pen.value:
        if op == 'moveTo': c = [a[0]]
        elif op == 'lineTo': c.append(a[0])
        elif op == 'curveTo':
            p0 = c[-1]; p1, p2, p3 = a
            for i in range(1, 8):
                t = i / 7; u = 1 - t
                c.append(tuple(u**3*p0[k] + 3*u*u*t*p1[k] + 3*u*t*t*p2[k] + t**3*p3[k] for k in (0, 1)))
        elif op == 'qCurveTo':
            p0 = c[-1]; off = a[:-1]; end = a[-1]
            for i, q in enumerate(off):
                e = end if i == len(off)-1 else tuple((q[k]+off[i+1][k])/2 for k in (0, 1))
                for j in range(1, 6):
                    t = j / 5
                    c.append(tuple((1-t)**2*p0[k] + 2*t*(1-t)*q[k] + t*t*e[k] for k in (0, 1)))
                p0 = e
        elif op in ('closePath', 'endPath'):
            if len(c) > 1 and c[0] == c[-1]: c.pop()
            cs.append(c)
    return cs


def area(c): return sum(a[0]*b[1]-b[0]*a[1] for a, b in zip(c, c[1:]+c[:1])) / 2


cap = max(p[1] for c in contours('H') for p in c)
G = {}
for ch in sorted(set('DAY1490HELP.PSSSHT!HELLO,HANDSOME.TIMBER!SMOOTHGLUG.SEEYOUTOMORROW.CHIN?')):
    cs = contours(ch); cs.sort(key=lambda c: -abs(area(c)))
    x0 = min(p[0] for c in cs for p in c); x1 = max(p[0] for c in cs for p in c)
    G[ch] = {'w': round((x1-x0)/cap, 3), 'p': [[round(v, 3) for p in c for v in ((p[0]-x0)/cap, p[1]/cap)] for c in cs]}
json.dump(G, open(R + '/src/glyphs.json', 'w'), separators=(',', ':'))

os.makedirs(R + '/src/fonts', exist_ok=True)


def sub(src, out):
    t = TTFont(src); o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'liga']
    s = subset.Subsetter(o); s.populate(text=''.join(map(chr, range(32, 127))) + '–‘’“”·→°'); s.subset(t)
    t.flavor = 'woff2'; t.save(R + '/src/fonts/' + out)


sub(D, 'slab.woff2')
for w in (600, 800): sub(f'{N}bricolage-grotesque/files/bricolage-grotesque-latin-{w}-normal.woff2', f'bric-{w}.woff2')
print({k: g['w'] for k, g in G.items()}, {k: os.path.getsize(R + '/src/' + k) for k in ('glyphs.json', 'fonts/slab.woff2', 'fonts/bric-600.woff2')})
