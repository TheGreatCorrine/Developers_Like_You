// Builds data/globe_2025.json for the reveal page's globe: land as a grid of dots, each tagged with the
// survey country it falls in (if any), plus the outlines of those five countries.
// Source: Natural Earth 1:110m (public domain) via the world-atlas package.
// Run from the repo root:  npm i --no-save world-atlas@2.0.2 topojson-client@3.1.0 d3-geo@3.1.1 && node scripts/build_globe.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { feature } from 'topojson-client';
import { geoContains } from 'd3-geo';
const w = JSON.parse(readFileSync('node_modules/world-atlas/countries-110m.json', 'utf8'));
const land = feature(w, w.objects.land), all = feature(w, w.objects.countries).features;
const NAMES = { 'Canada': 'Canada', 'Germany': 'Germany', 'India': 'India', 'United Kingdom': 'United Kingdom', 'United States of America': 'United States' };
const sel = all.filter(f => NAMES[f.properties.name]).map(f => ({ type: 'Feature', properties: { name: NAMES[f.properties.name] }, geometry: f.geometry }));
const r1 = v => Math.round(v * 10) / 10;
const dots = [];
for (let lat = -84; lat <= 84; lat += 1.6) {
  const step = 1.6 / Math.max(.25, Math.cos(lat * Math.PI / 180));
  for (let lon = -180; lon < 180; lon += step) {
    const q = [lon, lat]; if (!geoContains(land, q)) continue;
    const k = sel.findIndex(f => geoContains(f, q));
    dots.push([r1(lon), r1(lat), k + 1]);              // 0 = no survey country, else 1 + index into countries
  }
}
const round = g => JSON.parse(JSON.stringify(g, (k, v) => typeof v === 'number' ? r1(v) : v));
writeFileSync('data/globe_2025.json', JSON.stringify({ countries: sel.map(f => f.properties.name), outlines: sel.map(round), dots }));
console.log(dots.length, 'dots');
