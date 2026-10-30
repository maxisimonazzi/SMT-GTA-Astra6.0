import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import clipping from '../scripts/geometry.mjs';
import {reservedPolygons,area} from '../scripts/infill-geometry.mjs';
import {buildMap,polygonCenter,distance,SpatialHash} from '../dist/core.js';
const source=await fs.readFile(new URL('../dist/data/osm.json',import.meta.url),'utf8'),data=JSON.parse(source),map=buildMap(data);
const ground=JSON.parse(await fs.readFile(new URL('../dist/data/ground.json',import.meta.url),'utf8'));
const infill=JSON.parse(await fs.readFile(new URL('../dist/data/infill.json',import.meta.url),'utf8'));
test('dense infill stays outside real roads, sidewalks, mapped footprints and protected grounds',()=>{
 assert.equal(infill.sourceHash,createHash('sha256').update(source).digest('hex'));
 const index=new SpatialHash(50);for(const polygon of reservedPolygons(data,map,ground))index.insert({polygon},polygon[0].map(([x,z])=>({x,z})));
 for(const parcel of infill.parcels){
  const pts=parcel.points.map(([x,z])=>({x,z})),c=polygonCenter(pts),r=Math.max(...pts.map(p=>distance(c,p)));
  const nearby=index.near(c,r).map(p=>p.polygon),overlap=clipping.intersection([parcel.points],nearby);
  assert.ok(area(overlap)<.015,`Parcel ${parcel.id} overlaps protected geometry by ${area(overlap)} m²`);
  index.insert({polygon:[parcel.points]},pts);
 }
 assert.ok(infill.parcels.length>4000,'Missing urban infill');
 assert.ok(area(infill.parcels.map(p=>[p.points]))>1800000,'Blocks are still mostly empty');
});
