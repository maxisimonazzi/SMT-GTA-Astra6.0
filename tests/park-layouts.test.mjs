import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildMap, distance, pointInPolygon, project} from '../dist/core.js';
import {getParkLayout, parkWalkways, PARK_IDS} from '../dist/park-layouts.js';
import {bakeParkSurfaces} from '../scripts/build-ground.mjs';

const data=JSON.parse(await fs.readFile(new URL('../dist/data/osm.json',import.meta.url),'utf8'));
const map=buildMap(data),parks=new Map(map.parks.map(p=>[p.id,p]));

test('the four civic plazas retain their geographic anchors and leave planted sectors',()=>{
 for(const id of Object.values(PARK_IDS)){
  const park=parks.get(id),layout=getParkLayout(map,park);
  assert.equal(layout.id,id);
  assert.ok(layout.approximation.length>50,'Missing distinction between measured and approximate interiors');
  for(const p of Object.values(layout.anchors)){
   assert.ok(pointInPolygon(p,layout.clip),`Anchor outside ${park.tags.name}`);
   assert.ok(parkWalkways(layout,p),`Landmark left in a planted sector of ${park.tags.name}`);
  }
  let inside=0,walkable=0;
  const xs=park.points.map(p=>p.x),zs=park.points.map(p=>p.z);
  for(let x=Math.min(...xs)+1;x<Math.max(...xs);x+=2)for(let z=Math.min(...zs)+1;z<Math.max(...zs);z+=2){
   const p={x,z};if(!pointInPolygon(p,park.points))continue;inside++;if(parkWalkways(layout,p))walkable++;
  }
  assert.ok(walkable/inside>.14,`${park.tags.name} still lacks a connected paved composition`);
  assert.ok(walkable/inside<.75,`${park.tags.name} lost its planted sectors`);
 }
 for(const [parkId,nodeId]of [[PARK_IDS.sanMartin,2551961312],[PARK_IDS.alberdi,3981839093]]){
  const actual=project(data.elements.find(e=>e.id===nodeId));
  assert.ok(distance(actual,getParkLayout(map,parks.get(parkId)).anchors.monument)<.01,'Monument moved away from its OSM position');
 }
});

test('Independencia preserves mapped entrances, fountain and dry northern amphitheatre',()=>{
 const layout=getParkLayout(map,parks.get(PARK_IDS.independencia));
 for(const id of [112531360,112531366,112531376,112531381,112531382,112531384]){
  const road=map.roads.find(r=>r.id===id);
  for(const p of road.points)assert.ok(parkWalkways(layout,p),`Mapped access ${id} lost`);
 }
 const {libertad,amphitheatre,fountain}=layout.anchors;
 assert.ok(amphitheatre.z<libertad.z&&fountain.z>libertad.z);
 assert.ok(distance(amphitheatre,fountain)>50);
 assert.equal(layout.areas.filter(a=>a.role==='amphitheatre').length,1);
 assert.ok(layout.paths.some(p=>p.material==='granite'&&p.role==='guard'));
});

test('vegetation exclusion follows walkway widths and never extends beyond the plaza envelope',()=>{
 const layout=getParkLayout(map,parks.get(PARK_IDS.yrigoyen)),axis=layout.paths.find(p=>p.role==='axis');
 const a=axis.points[0],b=axis.points[1],len=distance(a,b),nx=-(b.z-a.z)/len,nz=(b.x-a.x)/len;
 const middle={x:(a.x+b.x)/2,z:(a.z+b.z)/2};
 assert.ok(parkWalkways(layout,{x:middle.x+nx*7,z:middle.z+nz*7}));
 const nearEdge={x:middle.x+nx*8.7,z:middle.z+nz*8.7};
 assert.equal(parkWalkways(layout,nearEdge),false);
 assert.equal(parkWalkways(layout,nearEdge,1),true);
 assert.equal(parkWalkways(layout,{x:10000,z:10000},100),false);
 assert.equal(getParkLayout(map,{id:-1,tags:{name:'Unknown'},points:[]}),null);
});

const inSurface=(p,polys)=>polys.some(rings=>pointInPolygon(p,rings[0].map(([x,z])=>({x,z})))&&!rings.slice(1).some(ring=>pointInPolygon(p,ring.map(([x,z])=>({x,z})))));
test('granite border inlays stop at path crossings and forecourts',()=>{
 const layout={clip:[{x:-20,z:-20},{x:20,z:-20},{x:20,z:20},{x:-20,z:20}],paths:[
  {id:'west-east',points:[{x:-12,z:0},{x:12,z:0}],width:4,material:'porphyry',role:'path'},
  {id:'north-south',points:[{x:0,z:-12},{x:0,z:12}],width:4,material:'porphyry',role:'path'},
  {id:'border',points:[{x:-12,z:1.5},{x:12,z:1.5}],width:.5,material:'granite',role:'guard',boundaryOf:'west-east'},
  {id:'intentional-inlay',points:[{x:8,z:-1},{x:8,z:1}],width:.5,material:'granite',role:'guard',inlay:true}
 ],areas:[{id:'court',points:[{x:6,z:-4},{x:10,z:-4},{x:10,z:4},{x:6,z:4}],material:'porphyry',role:'forecourt'}]};
 const surfaces=bakeParkSurfaces(layout);
 assert.ok(inSurface({x:-6,z:1.5},surfaces.granite),'Border along its own path disappeared');
 assert.equal(inSurface({x:0,z:1.5},surfaces.granite),false,'Border crosses the other path');
 assert.equal(inSurface({x:7,z:1.5},surfaces.granite),false,'Border continues through the forecourt');
 assert.ok(inSurface({x:8,z:0},surfaces.granite),'Intentional monument inlay was removed');
});

test('Independencia north approach has no duplicate internal granite stripes',()=>{
 const layout=getParkLayout(map,parks.get(PARK_IDS.independencia)),surfaces=bakeParkSurfaces(layout);
 const a=layout.anchors.amphitheatre,b=layout.anchors.libertad,len=distance(a,b),nx=-(b.z-a.z)/len,nz=(b.x-a.x)/len;
 const p={x:a.x+(b.x-a.x)*.4,z:a.z+(b.z-a.z)*.4};
 for(const offset of [-3,-1.5,0,1.5,3])assert.equal(inSurface({x:p.x+nx*offset,z:p.z+nz*offset},surfaces.granite),false,`Internal stripe at offset ${offset}`);
});
