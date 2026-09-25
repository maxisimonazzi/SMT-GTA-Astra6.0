import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildMap, distance} from '../dist/core.js';
import {roadClearance, junctionApproaches, cornerPositions} from '../dist/street-furniture.js';

test('Real OSM intersections: signals stay clear of every crossing carriageway', () => {
  const map = buildMap(JSON.parse(fs.readFileSync(new URL('../dist/data/osm.json', import.meta.url))));
  let count=0;
  for (const node of map.graph.values()) {
    if (distance(node,{x:0,z:0}) > 700) continue;
    const approaches = junctionApproaches(map,node);
    if (approaches.length < 3) continue;
    for (const a of approaches.filter(a=>a.incoming)) {
      for (const p of cornerPositions(map,node,a,approaches)) {
        // Independent exhaustive check, including segments outside the spatial bucket.
        for (const s of map.drivable) {
          const dx=s.b.x-s.a.x,dz=s.b.z-s.a.z;
          const t=Math.max(0,Math.min(1,((p.x-s.a.x)*dx+(p.z-s.a.z)*dz)/(dx*dx+dz*dz)));
          assert.ok(Math.hypot(p.x-s.a.x-dx*t,p.z-s.a.z-dz*t) >= s.width/2+.69);
        }
        count++;
      }
    }
  }
  assert.ok(count>100, 'Test must cover a substantial set of actual corners');
});

test('A cross street can invalidate an otherwise valid roadside pole', () => {
  const h={a:{x:-20,z:0},b:{x:20,z:0},width:10,road:{drive:true}};
  const v={a:{x:0,z:-20},b:{x:0,z:20},width:10,road:{drive:true}};
  const map={roadHash:{near:()=>[h,v]}};
  assert.ok(roadClearance(map,{x:0,z:6})<0);
  assert.ok(roadClearance(map,{x:7,z:7})>=1);
});
