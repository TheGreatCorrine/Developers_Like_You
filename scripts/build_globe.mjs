// Builds data/globe_2025.json for the story's globe (js/globe.js): land as an even lattice of dots, each tagged with
// the survey country it falls in (if any); the outlines of those five countries with their centres; and, for the
// countries too small to read on the whole globe, how far the camera moves in and a finer lattice around them.
// Source: Natural Earth 1:110m (public domain) via the world-atlas package.
// Run from the repo root:  npm i --no-save world-atlas@2.0.2 topojson-client@3.1.0 d3-geo@3.1.1 && node scripts/build_globe.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { feature } from 'topojson-client';
import { geoArea, geoCentroid, geoContains, geoDistance } from 'd3-geo';
const w = JSON.parse(readFileSync('node_modules/world-atlas/countries-110m.json', 'utf8'));
const land = feature(w, w.objects.land), all = feature(w, w.objects.countries).features;
const NAMES = { 'Canada': 'Canada', 'Germany': 'Germany', 'India': 'India', 'United Kingdom': 'United Kingdom', 'United States of America': 'United States' };
const sel = all.filter(f => NAMES[f.properties.name]).map(f => ({ type: 'Feature', properties: { name: NAMES[f.properties.name] }, geometry: f.geometry }));
const STEP = 1.6;                  // degrees between dots on the whole globe
const SMALL = .22, ZMAX = 2.2;     // a country whose radius is under 22% of the globe's gets a dolly-in, at most 2.2×
const VIEW = 58;                   // degrees around a dolly-in's centre that can show on the stage
const rd = d => Math.round(d * 100) / 100;

// rows every `step` degrees of latitude, each row cut into equal arcs of about `step` degrees, so the dots stay
// evenly spaced up to the poles (the first version capped the arc and crowded the polar rows)
function lattice(step, near) {
  const out = [];
  for (let lat = -84; lat <= 84 + 1e-9; lat += step) {
    const n = Math.max(1, Math.round(360 * Math.cos(lat * Math.PI / 180) / step)), off = (Math.round(lat / step) % 2) * .5;
    for (let i = 0; i < n; i++) {
      const q = [-180 + (i + off) * 360 / n, lat];
      if (near && !near(q)) continue;
      if (!geoContains(land, q)) continue;
      out.push([rd(q[0]), rd(q[1]), sel.findIndex(f => geoContains(f, q)) + 1]);   // 0 = no survey country, else 1 + index
    }
  }
  return out;
}
// a country's centre and reach: the centroid of its largest polygon, and the farthest point of that polygon from it
function mainland(f) {
  const g = f.geometry;
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  let best = null, area = -1;
  for (const p of polys) { const a = geoArea({ type: 'Polygon', coordinates: p }); if (a > area) { area = a; best = p; } }
  const c = geoCentroid({ type: 'Polygon', coordinates: best });
  const reach = Math.max(...best[0].map(v => geoDistance(c, v)));
  return { center: c.map(rd), reach };
}
const dots = lattice(STEP);
const meta = sel.map(f => mainland(f));
const zoom = meta.map(m => rd(Math.min(ZMAX, Math.max(1, SMALL / Math.sin(m.reach)))));
// one finer lattice for each group of countries that get a dolly-in and sit close together
const focus = [];
zoom.forEach((z, k) => {
  if (z <= 1.3) return;
  const near = focus.find(F => geoDistance(F.center, meta[k].center) < 12 * Math.PI / 180 && Math.abs(F.z - z) < .2);
  if (near) { near.countries.push(k); return; }
  focus.push({ countries: [k], z, center: meta[k].center });
});
for (const F of focus) {
  const cs = F.countries.map(k => meta[k].center);
  F.center = [rd(cs.reduce((s, c) => s + c[0], 0) / cs.length), rd(cs.reduce((s, c) => s + c[1], 0) / cs.length)];
  F.step = rd(STEP / F.z); F.view = VIEW;
  F.dots = lattice(F.step, q => geoDistance(q, F.center) < VIEW * Math.PI / 180);
}
const round = g => JSON.parse(JSON.stringify(g, (k, v) => typeof v === 'number' ? Math.round(v * 10) / 10 : v));
writeFileSync('data/globe_2025.json', JSON.stringify({
  countries: sel.map(f => f.properties.name), outlines: sel.map(round), centers: meta.map(m => m.center), zoom, step: STEP, dots, focus,
}));
console.log(dots.length, 'dots;', sel.map((f, k) => `${f.properties.name} ${dots.filter(d => d[2] === k + 1).length} dots, reach ${(meta[k].reach * 180 / Math.PI).toFixed(1)}°, zoom ${zoom[k]}`).join('; '));
for (const F of focus) console.log('focus', F.countries.map(k => sel[k].properties.name).join('+'), F.dots.length, 'dots at', F.step, '°;', F.countries.map(k => `${sel[k].properties.name} ${F.dots.filter(d => d[2] === k + 1).length}`).join(', '));
