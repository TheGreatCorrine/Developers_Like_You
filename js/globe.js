/* The story's globe: one canvas under every scene of the 1920×1080 stage. Land is drawn as dots from
   data/globe_2025.json (Natural Earth 1:110m, built by scripts/build_globe.mjs).
   - The reveal (#sR): it turns to the reader's country from 70° east, moves in when the country is small (with a finer
     lattice there), a pulse marks where the reader's row landed, and a column over each survey country counts the
     developers like them there.
   - Then it sinks to the bottom-right corner and turns to the country the charts are scoped to. It stays quiet while a
     chart is read and comes up a little in the pause before each chapter.
   - The end (#s13): it rises as a horizon under the credits; nothing is drawn behind them.
   The reader (HEAD: the reader, or the person whose branch is checked out) has the globe's own colour, LOCKED below;
   another scope country is ink.
   Dots shrink and fade toward the edge, and the far side of the light is dimmer. Colours come from the page's variables, so the themes and colour-vision modes apply.
   index.html calls globe.frame(t, scope, head) every animation frame, and globe.landing() for where the row lands. */
function StoryGlobe(stage, G, opt) {
  'use strict';
  // The globe's colour for the reader is locked to #3388BB: it is not a page variable, so the light/dark theme or a
  // stylesheet cannot change it. Only the colour-vision modes may, through this fixed table: red-green readers tell this
  // blue apart, so it stays; blue-yellow readers see it as a grey as light as the land dots, so it goes darker to read by
  // lightness (as the page's HEAD does); greyscale is the page's own filter on #stage. Change it here only, on purpose.
  const LOCKED = Object.freeze({ std: '#3388BB', rg: '#3388BB', by: '#1F5F8B', mono: '#3388BB', on: '#FFFFFF' });
  const W = 1920, H = 1080, RAD = Math.PI / 180, ALL = opt.all;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
  const P = (t, a, d) => cl((t - a) / d), ss = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const eio = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const cv = document.createElement('canvas'); cv.id = 'globe'; cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:absolute;left:0;top:0;width:1920px;height:1080px;pointer-events:none;opacity:0';
  stage.prepend(cv);                                     // under every scene, and inside the stage's display-setting filters
  const ctx = cv.getContext('2d');

  // every dot as a unit vector, so a frame is a few multiplications per dot
  const unit = ([lon, lat]) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
  function pack(list) {
    const n = list.length, x = new Float32Array(n), y = new Float32Array(n), z = new Float32Array(n), c = new Uint8Array(n);
    list.forEach((d, i) => { const u = unit(d); x[i] = u[0]; y[i] = u[1]; z[i] = u[2]; c[i] = d[2]; });
    return { n, x, y, z, c };
  }
  const base = pack(G.dots);
  const focus = (G.focus || []).map(F => {
    const u = unit(F.center), cosV = Math.cos(F.view * RAD), inCap = new Uint8Array(base.n);
    for (let i = 0; i < base.n; i++) inCap[i] = base.x[i] * u[0] + base.y[i] * u[1] + base.z[i] * u[2] > cosV ? 1 : 0;
    return { countries: F.countries, z: F.z, dots: pack(F.dots), inCap };
  });
  const K = loc => G.countries.indexOf(loc);
  const centre = loc => { const k = K(loc); return k < 0 ? [-30, 25] : G.centers[k]; };

  // when things happen, read from the scenes themselves
  const span = (id, d) => { const e = document.getElementById(id); return e ? [+e.dataset.a, +e.dataset.b] : d; };
  const RV = span('sR', [25, 30.6]), FIELD = span('s4', [31.1, 38.55]), END = span('s13', [137.1, 1e9]);
  const CHAP = [...document.querySelectorAll('.scene')].filter(e => e.querySelector('.chap')).map(e => +e.dataset.a);

  // where the globe sits: beside the reveal's words (where its own canvas was), sunk in the bottom-right corner, a horizon at the end
  const REVEAL = { cx: 1470, cy: 530, R: 400, lift: 12 }, PARK = { cx: 1780, cy: 1300, R: 460, lift: 46 }, HORIZON = { cx: 960, cy: 2140, R: 1150, lift: 74 };
  const LIGHT = (() => { const v = [-.45, .55, .7], l = Math.hypot(...v); return v.map(a => a / l); })();   // east, north, towards the reader
  function strength(ts) {                                // how loud the globe may be: full at the reveal, a whisper under a chart
    if (ts < RV[0] - .15) return 0;
    if (ts < RV[1] - .3) return ss(RV[0] - .15, RV[0] + .25, ts);
    if (ts < END[0]) {
      let k = lerp(1, .36, ss(RV[1] - .3, FIELD[0] + 1.2, ts));
      for (const a of CHAP) { const d = ts - a; if (d > -.8 && d < 2.2) k = Math.max(k, .36 + .24 * ss(-.8, -.15, d) * (1 - ss(1.1, 2.2, d))); }
      return k;
    }
    return lerp(.36, .85, ss(END[0], END[0] + 2, ts));
  }

  let C = null;                                          // colours from the page's variables
  const readColours = () => {
    const s = getComputedStyle(document.documentElement), v = n => s.getPropertyValue(n).trim();
    C = { dot: v('--mute2'), ink: v('--navy'), you: LOCKED[document.documentElement.dataset.cvd] || LOCKED.std, mute: v('--mute'), rule: v('--rule'), grat: v('--rule2'), card: v('--card'), tint: v('--tint'), bg: v('--bg'), onYou: LOCKED.on };
  };
  readColours();
  let dirty = true;
  new MutationObserver(() => { readColours(); dirty = true; }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-cvd'] });
  let ratio = 1;
  function size() {
    const s = stage.getBoundingClientRect().width / W || 1;
    ratio = Math.min(2, (window.devicePixelRatio || 1) * s);
    cv.width = Math.round(W * ratio); cv.height = Math.round(H * ratio); dirty = true;
  }
  addEventListener('resize', size); size();

  let rot = null, last = 0, lastKey = '', lastDraw = 0, counts = null, countsKey = '';
  const wrap = d => ((d + 540) % 360) - 180;

  function frame(t, scope, head) {
    const now = performance.now(), dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    const ts = t - .15;                                  // the scenes' own clock (render() shifts time the same way)
    const op = strength(ts);
    cv.style.opacity = op < .003 ? 0 : 1;
    if (op < .003) return;
    const litA = Math.min(1, Math.max(op, Math.min(.55, op * 2)));
    const you = head && head.country, youK = K(you);

    // the pose: the reveal, handed over to the corner, then the horizon
    const turn = eio(P(ts, RV[0], 1.5));
    const Z = youK >= 0 ? G.zoom[youK] : 1, zi = eio(P(ts, RV[0] + 1.35, 1)) * (1 - eio(P(ts, RV[1] - .9, .9))), z = 1 + (Z - 1) * zi;
    const cY = centre(you), rv = { cx: REVEAL.cx, cy: REVEAL.cy + (z - 1) * REVEAL.R * Math.sin(REVEAL.lift * RAD), R: REVEAL.R * z, lam: -cY[0] + 70 * (1 - turn), phi: -cY[1] + REVEAL.lift };
    const sc = scope && scope !== ALL ? scope : you, cS = centre(sc);
    const end = eio(P(ts, END[0], 2)), hand = eio(P(ts, RV[1] - .3, 2.2));
    const pk = { cx: lerp(PARK.cx, HORIZON.cx, end), cy: lerp(PARK.cy, HORIZON.cy, end), R: lerp(PARK.R, HORIZON.R, end), lam: -cS[0], phi: -cS[1] + lerp(PARK.lift, HORIZON.lift, end) };
    const goal = hand <= 0 ? rv : { cx: lerp(rv.cx, pk.cx, hand), cy: lerp(rv.cy, pk.cy, hand), R: lerp(rv.R, pk.R, hand), lam: rv.lam + wrap(pk.lam - rv.lam) * hand, phi: lerp(rv.phi, pk.phi, hand) };
    // follow the story exactly until the corner; after that, a new scope country turns in over about 1.6 s
    if (!rot || ts < RV[1] + 2 || reduced.matches) rot = { ...goal };
    else { const k = 1 - Math.exp(-dt * 3); rot.lam += wrap(goal.lam - rot.lam) * k; rot.phi += (goal.phi - rot.phi) * k; rot.cx = goal.cx; rot.cy = goal.cy; rot.R = goal.R; }

    // what is lit: at the reveal the reader's country; afterwards the scope country (the reader's colour only when it is HEAD's)
    const revealing = hand < .5, sK = scope && scope !== ALL ? K(scope) : -1;
    const lit = revealing ? youK : sK, litColour = lit >= 0 && lit === youK ? C.you : C.ink;
    const cols = revealing ? eio(P(ts, RV[0] + 1.6, 1)) * (1 - hand * 2) : 0;
    if (cols > 0 && head && head.heat) {
      const key = head.heat.join();
      if (key !== countsKey) { countsKey = key; counts = opt.counts(head.heat[0], head.heat[1]); }
    }
    const pulsing = !reduced.matches && youK >= 0 && ((ts >= RV[0] + 1.15 && ts < RV[1]) || ts >= END[0] + 1);
    const fadeL = hand < 1 ? 130 * zi : 0, clipTop = end > 0 ? 975 : -1;
    const key = [rot.cx, rot.cy, rot.R, rot.lam, rot.phi].map(v => v.toFixed(2)).join() + `|${lit}|${litColour}|${youK}|${cols.toFixed(3)}|${zi.toFixed(3)}|${fadeL.toFixed(1)}|${clipTop}|${op.toFixed(3)}`;
    if (!dirty && key === lastKey && !(pulsing && now - lastDraw > 33)) return;
    dirty = false; lastKey = key; lastDraw = now;
    draw(rot, { a: op, litA, z, lit, litColour, youK, focusK: youK, zi, cols, pulse: pulsing ? (now / 1600) % 1 : -1, youDot: youK >= 0, fadeL, clipTop, unzoomedR: rot.R / z });
  }

  function draw(p, o) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const lam = p.lam * RAD, phi = p.phi * RAD, cL = Math.cos(lam), sL = Math.sin(lam), cP = Math.cos(phi), sP = Math.sin(phi), { cx, cy, R } = p;
    const proj = d3.geoOrthographic().rotate([p.lam, p.phi]).scale(R).translate([cx, cy]).clipAngle(90).precision(.4), path = d3.geoPath(proj, ctx);
    // the sphere: lit from the upper left, a darker rim, a faint halo
    const g = ctx.createRadialGradient(cx - .3 * R, cy - .38 * R, R * .05, cx, cy, R);
    g.addColorStop(0, C.card); g.addColorStop(.75, C.tint); g.addColorStop(1, mix(C.tint, C.rule, .3));
    ctx.globalAlpha = o.a; ctx.beginPath(); path({ type: 'Sphere' }); ctx.fillStyle = g; ctx.fill();
    const halo = ctx.createRadialGradient(cx, cy, R, cx, cy, R * 1.045);
    halo.addColorStop(0, mix(C.rule, C.bg, .45)); halo.addColorStop(1, mix(C.rule, C.bg, 1));
    ctx.save(); ctx.globalAlpha = .55 * o.a; ctx.beginPath(); ctx.arc(cx, cy, R * 1.045, 0, 2 * Math.PI); ctx.arc(cx, cy, R, 2 * Math.PI, 0, true); ctx.fillStyle = halo; ctx.fill(); ctx.restore();
    ctx.beginPath(); path({ type: 'Sphere' }); ctx.strokeStyle = C.rule; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.beginPath(); path(d3.geoGraticule10()); ctx.strokeStyle = C.grat; ctx.lineWidth = 1; ctx.stroke();

    // dots, smaller and fainter toward the edge and away from the light, in a few alpha bands (plain circles: rotated
    // ellipses cost about 20 times as much once the dolly-in shows thousands of dots)
    const r0 = cl(1.7 * Math.sqrt(o.unzoomedR / 400), 1.5, 3), NB = 9, bands = Array.from({ length: NB }, () => new Path2D()), litPath = new Path2D();
    const F = o.focusK >= 0 ? focus.find(f => f.countries.includes(o.focusK)) : null, fb = F ? ss(.35, .65, o.zi) : 0;
    const x0 = 1000 + (o.fadeL ? 0 : -1e4), Lf = o.lit >= 0 ? focus.find(f => f.countries.includes(o.lit)) : null, lit1 = o.lit + 1;
    const plot = (D, i, a0) => {
      const x1 = D.x[i] * cL - D.y[i] * sL, y1 = D.x[i] * sL + D.y[i] * cL, z1 = D.z[i];
      const depth = x1 * cP - z1 * sP; if (depth <= .02) return;
      const east = y1, north = z1 * cP + x1 * sP, sx = cx + R * east, sy = cy - R * north;
      if (sx < x0 || sx < -6 || sx > W + 6 || sy < -6 || sy > H + 6 || (o.clipTop > 0 && sy < o.clipTop - 30)) return;
      const lam2 = Math.max(0, east * LIGHT[0] + north * LIGHT[1] + depth * LIGHT[2]);
      const on = o.lit >= 0 && D.c[i] === o.lit + 1;
      const r = on ? r0 * 1.45 * (Lf && D === Lf.dots ? Math.min(1, .45 + .55 * (o.z - 1) / (Lf.z - 1)) : 1) : r0 * (.55 + .45 * depth), path2 = on ? litPath : bands[Math.min(NB - 1, Math.floor(cl((.12 + .68 * depth * depth) * (.6 + .4 * lam2) * a0) * NB / .82))];
      path2.moveTo(sx + r, sy); path2.arc(sx, sy, r, 0, 2 * Math.PI);
    };
    for (let i = 0; i < base.n; i++) { if (Lf && base.c[i] === lit1) continue; const a = F && F.inCap[i] ? 1 - fb : 1; if (a > .02) plot(base, i, a); }
    if (F && fb > .02) for (let i = 0; i < F.dots.n; i++) if (!(Lf === F && F.dots.c[i] === lit1)) plot(F.dots, i, fb);
    if (Lf) for (let i = 0; i < Lf.dots.n; i++) if (Lf.dots.c[i] === lit1) plot(Lf.dots, i, 1);
    ctx.fillStyle = C.dot;
    bands.forEach((b, i) => { ctx.globalAlpha = (i + .5) * .82 / NB * o.a; ctx.fill(b); });
    ctx.globalAlpha = o.litA;
    if (o.lit >= 0) {
      ctx.globalAlpha = o.litA * (1 - .45 * o.cols); ctx.fillStyle = o.litColour; ctx.fill(litPath); ctx.globalAlpha = o.litA;
      ctx.beginPath(); path(G.outlines[o.lit]); ctx.globalAlpha = .08 * o.litA; ctx.fill(); ctx.globalAlpha = o.litA;
      ctx.strokeStyle = o.litColour; ctx.lineWidth = 2; ctx.stroke();
    }

    // the pins: developers like the reader (same role, same years) in each survey country, standing up from its centre.
    // Each stem has a halo in the card colour and each count sits in a pill (the reader's like the page's HEAD tag), so
    // they read over the dots. Length always follows the count. The reader's pin stands upright unless it would run
    // through another country's centre, then leans a little; every other pin takes the first lean (upright, then further
    // and further to either side) whose stem and label clear everything already placed, or is left out.
    if (o.cols > 0 && counts) {
      const max = Math.max(1, ...counts), NAME = { 'United States': 'US', 'United Kingdom': 'UK' }, pins = [];
      G.countries.forEach((name, k) => {
        const u = unit(G.centers[k]), x1 = u[0] * cL - u[1] * sL, y1 = u[0] * sL + u[1] * cL, depth = x1 * cP - u[2] * sP; if (depth < .55) return;
        const bx = cx + R * y1, by = cy - R * (u[2] * cP + x1 * sP); if (bx < 1060 || bx > W - 60 || by < 120) return;
        pins.push({ mine: k === o.youK, n: counts[k], bx, by, len: (46 + 104 * counts[k] / max) * o.cols, a: cl((depth - .55) * 6) * o.cols, label: k === o.youK ? nfmt(counts[k]) : `${NAME[name] || name} ${nfmt(counts[k])}` });
      });
      pins.sort((p, q) => (q.mine - p.mine) || (q.n - p.n));                  // the reader's first, then the larger counts
      ctx.font = `700 19px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineCap = 'round';   // 19px bold is large text: white on the locked blue (3.9:1) clears 3:1
      const segs = [], boxes = [], H2 = 30;
      const segDist = (p, q, r, t) => {                                       // shortest distance between segments pq and rt
        const d = (a, b, c) => { const vx = c[0] - b[0], vy = c[1] - b[1], l = vx * vx + vy * vy || 1, k = cl(((a[0] - b[0]) * vx + (a[1] - b[1]) * vy) / l); return Math.hypot(a[0] - b[0] - k * vx, a[1] - b[1] - k * vy); };
        const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        if (cr(p, q, r) * cr(p, q, t) < 0 && cr(r, t, p) * cr(r, t, q) < 0) return 0;
        return Math.min(d(p, r, t), d(q, r, t), d(r, p, q), d(t, p, q));
      };
      const boxSeg = (B, p, q) => Math.min(...[[B.x, B.y, B.x + B.w, B.y], [B.x + B.w, B.y, B.x + B.w, B.y + B.h], [B.x, B.y + B.h, B.x + B.w, B.y + B.h], [B.x, B.y, B.x, B.y + B.h]].map(e => segDist([e[0], e[1]], [e[2], e[3]], p, q)),
        (p[0] > B.x && p[0] < B.x + B.w && p[1] > B.y && p[1] < B.y + B.h) ? 0 : 1e9);
      const overlap = (A, B) => A.x < B.x + B.w + 8 && A.x + A.w + 8 > B.x && A.y < B.y + B.h + 6 && A.y + A.h + 6 > B.y;
      const bases = pins.map(q => [q.bx, q.by]);
      for (const p of pins) {
        const w = ctx.measureText(p.label).width + 24, b0 = [p.bx, p.by], others = bases.filter(q => q[0] !== p.bx || q[1] !== p.by);
        let best = null;
        for (const deg of p.mine ? [0, -22, 22, -40, 40] : [0, 28, -28, 52, -52, 76, -76]) {
          const r = deg * RAD, tip = [p.bx + p.len * Math.sin(r), p.by - p.len * Math.cos(r)];
          const box = deg === 0 ? { x: tip[0] - w / 2, y: tip[1] - H2 - 6, w, h: H2 } : deg > 0 ? { x: tip[0] + 6, y: tip[1] - H2 / 2, w, h: H2 } : { x: tip[0] - 6 - w, y: tip[1] - H2 / 2, w, h: H2 };
          const out = box.x < 1010 || box.x + box.w > W - 10 || box.y < 10;
          const covers = p.mine && others.some(q => (q[0] > box.x - 16 && q[0] < box.x + box.w + 16 && q[1] > box.y - 16 && q[1] < box.y + box.h + 16) || segDist(q, q, b0, tip) < 12);
          const hit = out || covers || boxes.some(q => overlap(box, q)) || segs.some(sg => segDist(b0, tip, sg[0], sg[1]) < 10 || boxSeg(box, sg[0], sg[1]) < 6) || boxes.some(q => boxSeg(q, b0, tip) < 6);
          if (!hit) { best = { tip, box }; break; }
        }
        if (!best && p.mine) { const tip = [p.bx, p.by - p.len]; best = { tip, box: { x: tip[0] - w / 2, y: tip[1] - H2 - 6, w, h: H2 } }; }   // the reader's pin always shows
        if (!best) continue;                                                  // nowhere clear: this pin is left out
        p.tip = best.tip; p.box = best.box; segs.push([b0, p.tip]); boxes.push(p.box); p.shown = true;
      }
      const stem = (p, colour, width) => { ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(p.bx, p.by); ctx.lineTo(p.tip[0], p.tip[1]); ctx.stroke(); };
      for (const p of pins.filter(q => q.shown).reverse()) {                  // the reader's pin last, on top
        ctx.globalAlpha = p.a;
        stem(p, C.card, p.mine ? 9 : 7); stem(p, p.mine ? C.you : C.mute, p.mine ? 4 : 2.5);
        ctx.beginPath(); ctx.arc(p.tip[0], p.tip[1], p.mine ? 5 : 4, 0, 2 * Math.PI); ctx.fillStyle = p.mine ? C.you : C.mute; ctx.fill(); ctx.strokeStyle = C.card; ctx.lineWidth = 2; ctx.stroke();
        ctx.globalAlpha = p.a * ss(.45, 1, o.cols); const { x, y, w, h } = p.box;
        ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fillStyle = p.mine ? C.you : C.card; ctx.fill();
        if (!p.mine) { ctx.strokeStyle = C.rule; ctx.lineWidth = 1.5; ctx.stroke(); }
        ctx.fillStyle = p.mine ? C.onYou : C.ink; ctx.fillText(p.label, x + w / 2, y + h / 2 + 1);
      }
      ctx.globalAlpha = 1; ctx.textBaseline = 'alphabetic';
    }
    // HEAD: a dot where the reader is, and a pulse where their row landed
    if (o.youDot && o.youK >= 0) {
      const u = unit(G.centers[o.youK]), x1 = u[0] * cL - u[1] * sL, y1 = u[0] * sL + u[1] * cL, depth = x1 * cP - u[2] * sP;
      if (depth > .05) {
        const x = cx + R * y1, y = cy - R * (u[2] * cP + x1 * sP);
        if (o.pulse >= 0) { ctx.beginPath(); ctx.arc(x, y, 7 + 22 * o.pulse, 0, 2 * Math.PI); ctx.strokeStyle = C.you; ctx.lineWidth = 2; ctx.globalAlpha = .7 * (1 - o.pulse) * o.litA; ctx.stroke(); }
        ctx.globalAlpha = o.litA;
        ctx.beginPath(); ctx.arc(x, y, 5.5, 0, 2 * Math.PI); ctx.fillStyle = C.you; ctx.fill(); ctx.strokeStyle = C.card; ctx.lineWidth = 2; ctx.stroke();
      }
    }
    // keep clear of the words: the reveal's column on the left while moving in, the credits at the end
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'destination-out';
    if (o.fadeL > 1) { const e = ctx.createLinearGradient(1000, 0, 1000 + o.fadeL, 0); e.addColorStop(0, '#000'); e.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = e; ctx.fillRect(0, 0, 1000 + o.fadeL, H); }
    if (o.clipTop > 0) { const e = ctx.createLinearGradient(0, o.clipTop - 15, 0, o.clipTop + 25); e.addColorStop(0, '#000'); e.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = e; ctx.fillRect(0, 0, W, o.clipTop + 25); }
    ctx.globalCompositeOperation = 'source-over';
  }
  const MONO = "ui-monospace,'Cascadia Mono','SF Mono',Menlo,Consolas,monospace", nfmt = d3.format(',');
  function mix(a, b, k) {                                // two CSS colours mixed in sRGB, via a 1×1 canvas
    const m = mix.c || (mix.c = document.createElement('canvas').getContext('2d', { willReadFrequently: true }));
    const rgb = c => { m.clearRect(0, 0, 1, 1); m.fillStyle = c; m.fillRect(0, 0, 1, 1); return m.getImageData(0, 0, 1, 1).data; };
    const A = rgb(a), B = rgb(b); return `rgb(${[0, 1, 2].map(i => Math.round(A[i] + (B[i] - A[i]) * k)).join(',')})`;
  }
  // where the reader's row lands at the reveal: their country once the globe has turned (the same spot for every country)
  const landing = () => [REVEAL.cx, REVEAL.cy - REVEAL.R * Math.sin(REVEAL.lift * RAD)];
  return { frame, landing };
}
