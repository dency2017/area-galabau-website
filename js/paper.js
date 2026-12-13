/* Graph-paper background with garden-design sketches that draw themselves while the page scrolls.
   The paper and the sketch layer stay fixed (position:fixed, behind .stack); only the drawing progresses.
   Scroll progress P (0…1 over the whole page) drives every stroke: each line has a start (--a) and a
   duration (--d) in P units, CSS turns that into stroke-dashoffset. Reduced motion: drawings shown complete. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Each drawing: local coordinates ~0–300; items are [tag, attrs] drawn in order; 't' = handwritten label.
  const DRAW = {
    terrasse: [ // paving plan in running bond + dimension line
      ['rect', { x: 10, y: 30, width: 260, height: 160 }],
      ...[50, 70, 90, 110, 130, 150, 170].map(y => ['line', { x1: 10, y1: y, x2: 270, y2: y }]),
      ...Array.from({ length: 8 }, (_, r) => Array.from({ length: 6 }, (_, c) => {
        const x = 10 + c * 44 + (r % 2 ? 22 : 0); return x > 12 && x < 268 ? ['line', { x1: x, y1: 30 + r * 20, x2: x, y2: 50 + r * 20 }] : null;
      })).flat().filter(Boolean),
      ['path', { d: 'M10 214 L270 214 M10 206 L10 222 M270 206 L270 222 M4 220 L16 208 M264 220 L276 208' }],
      ['t', { x: 140, y: 236, txt: 'Terrasse · Reihenverband' }],
    ],
    baum: [ // existing tree in plan view
      ['path', { d: 'M150 40 C205 38 250 80 248 135 C246 195 200 236 148 234 C92 232 50 190 52 134 C54 78 96 42 150 40 Z' }],
      ['path', { d: 'M150 72 C185 70 214 98 214 134 C214 170 186 200 150 200 C112 200 86 172 86 136 C86 100 114 74 150 72 Z' }],
      ['path', { d: 'M138 136 L162 136 M150 124 L150 148' }],
      ...Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        return ['line', { x1: 150 + c * 20, y1: 136 + s * 20, x2: 150 + c * 58, y2: 136 + s * 58 }]; }),
      ['t', { x: 150, y: 262, txt: 'Baum (Bestand)' }],
    ],
    stufen: [ // stair section with hatching
      ['path', { d: 'M10 200 L70 200 L70 170 L130 170 L130 140 L190 140 L190 110 L270 110' }],
      ['path', { d: 'M10 230 L270 230 L270 110' }],
      ...Array.from({ length: 12 }, (_, i) => ['line', { x1: 20 + i * 22, y1: 230, x2: 40 + i * 22, y2: 212 - (i > 2 ? Math.min(90, (i - 2) * 12) : 0) }]),
      ['path', { d: 'M40 76 L250 76 M40 68 L40 84 M250 68 L250 84' }],
      ['t', { x: 145, y: 64, txt: 'Blockstufen · Schnitt' }],
    ],
    aufbau: [ // layer build-up (no thicknesses – not confirmed)
      ['rect', { x: 20, y: 40, width: 220, height: 34 }],
      ...[64, 108, 152, 196].map(x => ['line', { x1: x, y1: 40, x2: x, y2: 74 }]),
      ['rect', { x: 20, y: 74, width: 220, height: 22 }],
      ['rect', { x: 20, y: 96, width: 220, height: 70 }],
      ...Array.from({ length: 16 }, (_, i) => ['circle', { cx: 32 + (i * 53) % 205, cy: 110 + (i * 29) % 48, r: 3 + (i % 3) }]),
      ['path', { d: 'M20 186 C60 180 100 192 140 184 C180 178 210 190 240 184' }],
      ['t', { x: 252, y: 62, txt: 'Pflaster', a: 'start' }],
      ['t', { x: 252, y: 90, txt: 'Bettung', a: 'start' }],
      ['t', { x: 252, y: 136, txt: 'Tragschicht', a: 'start' }],
    ],
    weg: [ // curved path with stepping stones
      ['path', { d: 'M20 240 C80 200 70 120 150 100 C220 82 230 40 280 20' }],
      ['path', { d: 'M56 252 C116 212 106 132 182 116 C250 102 262 62 300 44' }],
      ...[[48, 232], [86, 190], [104, 146], [140, 118], [184, 98], [224, 74], [262, 46]].map(([x, y], i) =>
        ['ellipse', { cx: x, cy: y, rx: 13, ry: 8, transform: `rotate(${-30 - i * 4} ${x} ${y})` }]),
      ['t', { x: 120, y: 280, txt: 'Trittplatten im Kies' }],
    ],
    nord: [ // north arrow + scale bar
      ['circle', { cx: 60, cy: 60, r: 34 }],
      ['path', { d: 'M60 20 L72 72 L60 62 L48 72 Z' }],
      ['t', { x: 60, y: 14, txt: 'N' }],
      ['path', { d: 'M10 130 L130 130 M10 124 L10 136 M40 126 L40 134 M70 124 L70 136 M100 126 L100 134 M130 124 L130 136' }],
      ['t', { x: 70, y: 156, txt: 'M 1:50' }],
    ],
  };
  // where each drawing sits (fractions of the viewport) and when it draws (scroll progress)
  const PLACE = {
    wide: { terrasse: [0.79, 0.12, 0.95, 0.02], aufbau: [0.015, 0.14, 0.85, 0.14], baum: [0.01, 0.55, 0.9, 0.3],
            stufen: [0.78, 0.62, 0.95, 0.44], weg: [0.04, 0.6, 0.8, 0.58], nord: [0.88, 0.42, 0.9, 0.74] },
    narrow: { terrasse: [0.42, 0.10, 0.62, 0.02], baum: [-0.06, 0.40, 0.6, 0.24], stufen: [0.44, 0.58, 0.62, 0.46],
              weg: [-0.04, 0.70, 0.6, 0.66], nord: [0.62, 0.30, 0.55, 0.82] },
  };
  const SPAN = 0.16; // scroll progress each drawing takes to complete

  const host = document.createElement('div');
  host.className = 'paper-bg'; host.setAttribute('aria-hidden', 'true');
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'sketch');
  host.appendChild(svg); document.body.prepend(host);
  if (reduce) svg.style.setProperty('--P', 1);

  let mode = '';
  function build() {
    const W = innerWidth, H = innerHeight, m = W < 760 ? 'narrow' : 'wide';
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    if (m === mode && svg.childNodes.length) { place(W, H); return; }
    mode = m; svg.textContent = '';
    for (const [name, [, , , start]] of Object.entries(PLACE[m])) {
      const g = document.createElementNS(NS, 'g'); g.dataset.n = name;
      const items = DRAW[name], n = items.length;
      items.forEach(([tag, at], i) => {
        const a = start + SPAN * (i / n), d = Math.max(0.012, SPAN / n * 2.2);
        let el;
        if (tag === 't') {
          el = document.createElementNS(NS, 'text'); el.textContent = at.txt;
          el.setAttribute('x', at.x); el.setAttribute('y', at.y); el.setAttribute('text-anchor', at.a || 'middle');
          el.setAttribute('class', 'sk-t');
        } else {
          el = document.createElementNS(NS, tag);
          for (const k in at) el.setAttribute(k, at[k]);
          el.setAttribute('pathLength', '1');
        }
        el.style.setProperty('--a', a.toFixed(4)); el.style.setProperty('--d', d.toFixed(4));
        g.appendChild(el);
      });
      svg.appendChild(g);
    }
    place(W, H);
  }
  function place(W, H) {
    const P = PLACE[mode];
    svg.querySelectorAll('g').forEach(g => {
      const [x, y, s] = P[g.dataset.n]; const k = s * Math.min(1.15, Math.max(0.62, Math.min(W / 1440, H / 900) * 1.05));
      g.setAttribute('transform', `translate(${(x * W).toFixed(1)} ${(y * H).toFixed(1)}) scale(${k.toFixed(3)})`);
    });
  }
  let raf = 0;
  function upd() {
    raf = 0; if (reduce) return;
    const max = document.documentElement.scrollHeight - innerHeight;
    svg.style.setProperty('--P', max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 1);
  }
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
  addEventListener('resize', () => { build(); upd(); });
  build(); upd();
})();
