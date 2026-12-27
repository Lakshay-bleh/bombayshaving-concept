# Day 1.

**Unofficial concept by Lakshay Jain.** Not affiliated with or endorsed by Bombay Shaving Company. Design proposal only: no checkout, no forms, no tracking. Official site: https://www.bombayshavingcompany.com/

A web page that stopped shaving. The letters grow a beard, then the buttons do, then the whole screen; something is living in it. A can hisses foam over the lot, you wipe it with your hand, and a razor the width of the page ploughs through what is left. It mows a forest off a chin the size of a mountain, gets SMOOTH badly wrong, and then hands you the razor and a man who trusts you. Everything goes down the drain, and by the end it has started growing back.

- Three.js. Every hair is a ribbon bent in a vertex shader; it can grow, curl, lean away from the cursor and fly off when it is cut. The foam is a height field with a small smear simulation on top.
- Razor, can, comb, pigeon, man, cow, tap and drain are original geometry in `src/things.js`, not copies of real products. The only image files are stills for the no-motion version and the share card, taken from the page itself.
- Sound is off until you ask for it, and all of it (moo included) is computed in `src/sound.js`.
- `src/` is the source. `npm install && npm run build` writes `index.html` and `assets/` to the repo root, which GitHub Pages serves.
- `tools/shots.py` makes contact sheets, `tools/toy.py` tries every interaction, `tools/perf.py` measures load and frame rate.
- Add `?still` for the version shown with reduced motion or no WebGL.
- Fonts: Alfa Slab One and Bricolage Grotesque (SIL Open Font License 1.1).

Contact: jlakshay05@gmail.com
