import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import clipping from '../scripts/geometry.mjs';
import {buildMap, pointInPolygon} from '../dist/core.js';

const source = await fs.readFile(new URL('../dist/data/osm.json', import.meta.url), 'utf8');
const ground = JSON.parse(await fs.readFile(new URL('../dist/data/ground.json', import.meta.url), 'utf8'));
const area = polys => polys.reduce((total, rings) => total + rings.reduce((sum, ring, i) => {
  const a = Math.abs(ring.reduce((s, p, j) => { const q = ring[(j + 1) % ring.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  return sum + (i ? -a : a);
}, 0), 0);

test('baked ground matches the source map and has no overlapping surface layers', () => {
  assert.equal(ground.sourceHash, createHash('sha256').update(source).digest('hex'));
  const tiles = new Map();
  for (const tile of ground.tiles.filter(t => !['white', 'yellow'].includes(t.material))) {
    const key = `${tile.x},${tile.z}`;
    if (!tiles.has(key)) tiles.set(key, []);
    for (const other of tiles.get(key)) {
      const shared=clipping.intersection(tile.polygons, other.polygons);
      const perimeter=shared.flat().reduce((sum,ring)=>sum+ring.reduce((s,p,i)=>{const q=ring[(i+1)%ring.length];return s+Math.hypot(p[0]-q[0],p[1]-q[1]);},0),0);
      // Re-clipping integer contours can leave sub-0.1 mm boundary slivers.
      assert.ok(area(shared) <= perimeter*.0001+1e-7, `${key}: ${tile.material} overlaps ${other.material}`);
    }
    tiles.get(key).push(tile);
  }
  assert.ok(tiles.size > 70);
});

test('every central driveable OSM segment is covered by the baked road or paving', () => {
  const map = buildMap(JSON.parse(source));
  const surfaces = ground.tiles.filter(t => ['road', 'paving'].includes(t.material));
  const inside = (p, polygon) => pointInPolygon(p, polygon[0].map(([x, z]) => ({x, z}))) && !polygon.slice(1).some(r => pointInPolygon(p, r.map(([x, z]) => ({x, z}))));
  let checked = 0;
  for (const s of map.drivable) {
    for (const t of [.15, .5, .85]) {
      const p = {x: s.a.x + (s.b.x - s.a.x) * t, z: s.a.z + (s.b.z - s.a.z) * t};
      if (Math.abs(p.x) > 950 || Math.abs(p.z) > 950) continue;
      assert.ok(surfaces.some(tile => p.x >= tile.x && p.x <= tile.x + 250 && p.z >= tile.z && p.z <= tile.z + 250 && tile.polygons.some(poly => inside(p, poly))), `Missing road near ${s.road.name}: ${p.x},${p.z}`);
      checked++;
    }
  }
  assert.ok(checked > 1000);
});
