import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import clipping from '../scripts/geometry.mjs';
import {area} from '../scripts/infill-geometry.mjs';
import {cityPlaces} from '../dist/city-places.js';
import {buildMap,project,pointInPolygon} from '../dist/core.js';
const data=JSON.parse(await fs.readFile(new URL('../dist/data/osm.json',import.meta.url),'utf8')),map=buildMap(data),places=cityPlaces(data);
const ground=JSON.parse(await fs.readFile(new URL('../dist/data/ground.json',import.meta.url),'utf8'));
test('supplemental landmark envelopes do not occupy carriageways or each other',()=>{
 const roads=ground.tiles.filter(t=>t.material==='road').flatMap(t=>t.polygons);
 for(let i=0;i<places.length;i++){
  const p=places[i],poly=[p.points.map(v=>[v.x,v.z])];
  assert.ok(area(clipping.intersection(poly,roads))<.1,p.id+' intrudes into a street');
  for(const q of places.slice(i+1))assert.ok(area(clipping.intersection(poly,[q.points.map(v=>[v.x,v.z])]))<.2,p.id+' overlaps '+q.id);
 }
});
test('Independencia has mapped statue and fountain positions, and named plazas fit inside the play area',()=>{
 const park=map.parks.find(p=>p.id===83586371);
 assert.ok(pointInPolygon(project({lat:-26.8304818,lon:-65.2038419}),park.points));
 assert.ok(data.elements.some(e=>e.id===560408497&&e.tags.amenity==='fountain'));
 for(const id of [83586371,87317878,90620241,368765199])for(const p of map.parks.find(p=>p.id===id).points){
  assert.ok(p.x>map.bounds.minX&&p.x<map.bounds.maxX&&p.z>map.bounds.minZ&&p.z<map.bounds.maxZ,'A park was cut by the playable boundary');
 }
});

test('Hacienda replaces its own OSM footprint, including the mapped chamfer',()=>{
 const place=places.find(p=>p.id==='hacienda'),source=map.buildings.find(p=>p.id===109353323);
 assert.equal(place.osmId,source.id);assert.deepEqual(place.points,source.points);
 assert.equal(place.approximateFootprint,false);
});

test('Padilla and FET do not overlap mapped neighbouring buildings',()=>{
 for(const id of ['padilla','fet']){
  const p=places.find(p=>p.id===id),poly=[p.points.map(v=>[v.x,v.z])];
  for(const b of map.buildings)assert.ok(area(clipping.intersection(poly,[b.points.map(v=>[v.x,v.z])]))<.2,id+' overlaps mapped building '+b.id);
 }
});
