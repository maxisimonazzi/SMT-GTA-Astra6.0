import {nearestOnSegment, distance} from './core.js';

// Measure against every overlapping road, not just the nearest centreline.
export function roadClearance(map, p) {
  let clearance = Infinity;
  for (const s of map.roadHash.near(p, 25)) {
    if (!s.road.drive && s.road.tags.highway !== 'pedestrian') continue;
    clearance = Math.min(clearance, nearestOnSegment(p, s.a, s.b).distance - s.width / 2);
  }
  return clearance;
}

export function junctionApproaches(map, node) {
  const approaches = [];
  for (const s of map.roadHash.near(node, 2)) {
    if (!s.road.drive || (s.ai !== node.id && s.bi !== node.id)) continue;
    const end = s.ai === node.id ? s.b : s.a;
    const len = distance(end, node);
    const dx = (end.x - node.x) / len, dz = (end.z - node.z) / len;
    if (approaches.some(a => a.dx * dx + a.dz * dz > .96)) continue;
    const incoming = !s.road.oneway || (s.road.tags.oneway === '-1' ? s.ai === node.id : s.bi === node.id);
    approaches.push({dx, dz, width:s.width, incoming, road:s.road});
  }
  return approaches;
}

export function cornerPositions(map, node, approach, approaches) {
  const crossWidth = Math.max(...approaches.filter(a => Math.abs(a.dx * approach.dx + a.dz * approach.dz) < .8).map(a => a.width), 8);
  const candidates = [];
  for (const side of [1, -1]) for (const setback of [crossWidth / 2 + 2.4, crossWidth / 2 + 3.8, crossWidth / 2 + 5.2]) {
    const offset = approach.width / 2 + 1.25;
    const p = {x:node.x + approach.dx * setback - approach.dz * offset * side,
      z:node.z + approach.dz * setback + approach.dx * offset * side};
    if (roadClearance(map, p) >= .7) candidates.push(p);
  }
  return candidates;
}
