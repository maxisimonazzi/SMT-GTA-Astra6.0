import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import clipping from './geometry.mjs';
import {reservedPolygons,area} from './infill-geometry.mjs';
import {buildMap,polygonCenter,distance,randomSeed,SpatialHash} from '../dist/core.js';

// Dense, explicitly approximate lots clipped to the real street and open-space
// boundaries. Surveyed OSM footprints and known institutional grounds are kept.
const source=await fs.readFile('dist/data/osm.json','utf8'),data=JSON.parse(source),map=buildMap(data);
const ground=JSON.parse(await fs.readFile('dist/data/ground.json','utf8'));
const {minX,maxX,minZ,maxZ}=map.bounds;
const reserved=new SpatialHash(100),blocks=new SpatialHash(70),occupied=new SpatialHash(40),parcels=[],free=[];
for(const polygon of reservedPolygons(data,map,ground))reserved.insert({polygon},polygon[0].map(([x,z])=>({x,z})));
for(let x=minX+5;x<maxX-5;x+=100)for(let z=minZ+5;z<maxZ-5;z+=100){
 const tile=[[[x,z],[Math.min(x+100,maxX-5),z],[Math.min(x+100,maxX-5),Math.min(z+100,maxZ-5)],[x,Math.min(z+100,maxZ-5)]]];
 const candidates=reserved.near({x:x+50,z:z+50},72).map(b=>b.polygon);
 for(const polygon of clipping.difference(tile,...candidates)){free.push(polygon);blocks.insert({polygon},polygon[0].map(([x,z])=>({x,z})));}
}
console.log('Buildable ground tiled.');
const round=n=>Math.round(n*10000)/10000;
function addLot(candidate,id,interior=false){
 const points=candidate[0].map(([x,z])=>({x,z})),center=polygonCenter(points),radius=Math.max(...points.map(p=>distance(p,center)));
 const available=blocks.near(center,radius).map(b=>b.polygon);if(!available.length)return;
 const nearby=occupied.near(center,radius).map(b=>b.polygon);
 const subject=clipping.intersection(candidate,available),clipped=clipping.difference(subject,...nearby);
 for(const polygon of clipped){
  if(polygon.length>1)continue;
  // Reject detached hole contours created by nearly coincident parcel edges.
  if(polygon[0].reduce((n,p,i)=>{const q=polygon[0][(i+1)%polygon[0].length];return n+p[0]*q[1]-q[0]*p[1];},0)<=0)continue;
  if(nearby.length&&area(clipping.intersection(polygon,nearby))>.01)continue;
  const a=area([polygon]),ring=polygon[0],perimeter=ring.reduce((sum,p,i)=>sum+Math.hypot(p[0]-ring[(i+1)%ring.length][0],p[1]-ring[(i+1)%ring.length][1]),0);
  if(a<48||a/perimeter*2<3.1)continue;
  const pts=ring.map(([x,z])=>({x,z})),c=polygonCenter(pts);if(interior&&map.nearRoad(c,false).distance>54)continue;
  const rng=randomSeed(id+parcels.length),central=Math.hypot(c.x,c.z)<450;
  const floors=interior?1+Math.floor(rng()*2):1+Math.floor(rng()*(central?3:4));
  const height=round(3.65+floors*2.8+(rng()>.96&&!central?9:0));
  const clean=ring.map(p=>p.map(round));parcels.push({id,points:clean,height,interior});
  occupied.insert({polygon:[clean]},pts);
 }
}
let id=900000000;
for(const s of map.segments.filter(s=>(s.road.drive||s.road.tags.highway==='pedestrian')&&s.len>7)){
 const dx=(s.b.x-s.a.x)/s.len,dz=(s.b.z-s.a.z)/s.len,rng=randomSeed(s.ai+s.bi);
 for(const side of [-1,1])for(let start=0;start<s.len;){
  const end=Math.min(s.len,start+13+rng()*10),near=s.width/2+2.85,far=near+29+rng()*9;
  const polygon=[[[start+.10,near],[end-.10,near],[end-.10,far],[start+.10,far]].map(([t,n])=>[s.a.x+dx*t+dz*n*side,s.a.z+dz*t-dx*n*side])];
  if(end-start>4)addLot(polygon,id++);start=end;
 }
}
console.log('Street-front lots:',parcels.length);
const street=map.drivable.find(s=>s.road.name==='San Martín'&&s.len>40)||map.drivable[0],theta=Math.atan2(street.b.z-street.a.z,street.b.x-street.a.x),cos=Math.cos(theta),sin=Math.sin(theta);
for(let u=-1450;u<1450;u+=24)for(let v=-1450;v<1450;v+=27){
 const rect=[[u+.12,v+.12],[u+23.88,v+.12],[u+23.88,v+26.88],[u+.12,v+26.88]].map(([a,b])=>[a*cos-b*sin,a*sin+b*cos]);
 const c=polygonCenter(rect.map(([x,z])=>({x,z})));if(c.x<minX||c.x>maxX||c.z<minZ||c.z>maxZ)continue;
 addLot([rect],id++,true);
}
const result={format:1,sourceHash:createHash('sha256').update(source).digest('hex'),description:'Approximate procedural lots. Not cadastral or surveyed architecture.',parcels};
await fs.writeFile('dist/data/infill.json',JSON.stringify(result));
console.log(JSON.stringify({parcels:parcels.length,streetFront:parcels.filter(p=>!p.interior).length,area:Math.round(area(parcels.map(p=>[p.points]))),freeArea:Math.round(area(free))}));
