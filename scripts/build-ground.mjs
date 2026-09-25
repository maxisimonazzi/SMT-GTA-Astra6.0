import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import clipping from './geometry.mjs';
import {buildMap, polygonCenter, distance} from '../dist/core.js';

// Bake the OSM road network into disjoint surfaces. No overlapping road strips
// remain in the browser, and this geometry library is only a development tool.
const source = await fs.readFile('dist/data/osm.json', 'utf8');
const map = buildMap(JSON.parse(source));
const inside = p => p.x > map.bounds.minX - 150 && p.x < map.bounds.maxX + 150 && p.z > map.bounds.minZ - 150 && p.z < map.bounds.maxZ + 150;
const groups = {road: [], paving: [], curb: [], grass: [], white: [], yellow: []};
const round = n => Math.round(n * 10000) / 10000;
function circle(p, r, count = 16) {
  return [Array.from({length: count}, (_, i) => [round(p.x + Math.cos(i * Math.PI * 2 / count) * r), round(p.z + Math.sin(i * Math.PI * 2 / count) * r)])];
}
function strip(a, b, width) {
  const len = distance(a, b), nx = (b.z - a.z) / len * width / 2, nz = -(b.x - a.x) / len * width / 2;
  return [[[a.x + nx, a.z + nz], [b.x + nx, b.z + nz], [b.x - nx, b.z - nz], [a.x - nx, a.z - nz]].map(p => p.map(round))];
}
const caps = new Map();
function stroke(name, a, b, width) {
  groups[name].push(strip(a, b, width));
  for (const p of [a, b]) {
    const key = `${name}:${round(p.x)},${round(p.z)}`;
    if (!caps.has(key) || caps.get(key).r < width / 2) caps.set(key, {name, p, r: width / 2});
  }
}
const junctionDegree = new Map();
for (const s of map.drivable) for (const id of [s.ai, s.bi]) junctionDegree.set(id, (junctionDegree.get(id) || 0) + 1);
for (const s of map.segments) {
  if (!inside(polygonCenter([s.a, s.b]))) continue;
  const w = s.width, wide = s.road.drive || s.road.tags.highway === 'pedestrian';
  if (!wide) { stroke('paving', s.a, s.b, w); continue; }
  stroke('curb', s.a, s.b, w + 5.2);
  stroke('paving', s.a, s.b, w + 4.6);
  if (!s.road.drive || s.road.tags.highway === 'living_street') continue;
  stroke('road', s.a, s.b, w);
  const dx = (s.b.x - s.a.x) / s.len, dz = (s.b.z - s.a.z) / s.len;
  if (!s.road.oneway && s.len > 18) for (let t = 6; t < s.len - 5; t += 9) {
    groups.yellow.push(strip({x: s.a.x + dx * t, z: s.a.z + dz * t}, {x: s.a.x + dx * Math.min(t + 3.4, s.len - 5), z: s.a.z + dz * Math.min(t + 3.4, s.len - 5)}, .13));
  }
  if (s.len > 30) for (const end of [0, 1]) {
    if ((junctionDegree.get(end ? s.bi : s.ai) || 0) < 3) continue;
    const base = end ? s.b : s.a, dir = end ? -1 : 1;
    for (let k = -w / 2 + 1; k < w / 2; k += 1.15) {
      const x = base.x + dx * dir * 9 + dz * k, z = base.z + dz * dir * 9 - dx * k;
      groups.white.push(strip({x: x - dx * 1.75, z: z - dz * 1.75}, {x: x + dx * 1.75, z: z + dz * 1.75}, .6));
    }
  }
}
for (const park of map.parks) {
  const c = polygonCenter(park.points);
  if (!inside(c)) continue;
  groups.grass.push([park.points.map(p => [round(p.x), round(p.z)])]);
  if (park.tags.name !== 'Plaza Independencia') continue;
  for (let i = 0; i < park.points.length - 1; i++) {
    const a = park.points[i], b = park.points[i + 1];
    stroke('paving', c, {x: (a.x + b.x) / 2, z: (a.z + b.z) / 2}, 5.5);
  }
  groups.paving.push(circle(c, 15, 48));
}
for (const {name, p, r} of caps.values()) groups[name].push(circle(p, r));
const union = polys => polys.length ? clipping.union(...polys) : [];

const boxes = Object.fromEntries(Object.entries(groups).map(([name, polys]) => [name, polys.map(polygon => {
  const p = polygon[0]; return {polygon, minX: Math.min(...p.map(p => p[0])), maxX: Math.max(...p.map(p => p[0])), minZ: Math.min(...p.map(p => p[1])), maxZ: Math.max(...p.map(p => p[1]))};
})]));
const y = {road: .065, paving: .14, curb: .14, grass: .045, white: .077, yellow: .077};
const tiles = [];
for (let x = -1250; x < 1250; x += 250) for (let z = -1250; z < 1250; z += 250) {
  const tile = [[[x, z], [x + 250, z], [x + 250, z + 250], [x, z + 250]]];
  const united = {};
  for (const [name, entries] of Object.entries(boxes)) {
    const candidates = entries.filter(p => p.maxX > x && p.minX < x + 250 && p.maxZ > z && p.minZ < z + 250).map(p => p.polygon);
    united[name] = clipping.intersection(union(candidates), tile);
  }
  const ground = {
    road: united.road,
    paving: clipping.difference(united.paving, united.road),
    curb: clipping.difference(united.curb, united.paving, united.road),
    grass: clipping.difference(united.grass, united.road, united.paving, united.curb),
    white: clipping.intersection(united.white, united.road),
    yellow: clipping.difference(clipping.intersection(united.yellow, united.road), united.white)
  };
  for (const [material, polygons] of Object.entries(ground)) {
    if (polygons.length) tiles.push({material, y: y[material], x, z, polygons});
  }
}
const result = {format: 1, sourceHash: createHash('sha256').update(source).digest('hex'), tiles};
await fs.writeFile('dist/data/ground.json', JSON.stringify(result));
console.log(`Baked ${tiles.length} ground tiles from ${map.segments.length} OSM segments.`);
