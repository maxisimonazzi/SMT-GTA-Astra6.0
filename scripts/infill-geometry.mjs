import clipping from './geometry.mjs';
import {plazaEnvelopes} from '../dist/public-spaces.js';
import {cityPlaces} from '../dist/city-places.js';
import {project,pointInPolygon,nearestOnSegment} from '../dist/core.js';

export function reservedPolygons(data, map, ground) {
 const protectedSites=data.elements.filter(e=>e.geometry?.length>3&&!e.tags.building&&(
  e.tags.leisure||['parking','school','university','hospital','place_of_worship'].includes(e.tags.amenity)||
  ['railway','grass','education','cemetery'].includes(e.tags.landuse)||e.tags.tourism==='museum'
 )).map(e=>[e.geometry.map(p=>{const q=project(p);return [q.x,q.z];})]);
 const supplemental=cityPlaces(data).map(p=>[p.points.map(p=>[p.x,p.z])]);
 const footprints=map.buildings.map(b=>[b.points.map(p=>[p.x,p.z])]),setbacks=[];
 // Preserve the space between an existing street-facing wall and its sidewalk.
 // Otherwise missing setback tags can turn a thin frontage gap into a new building.
 const facades=[...map.buildings,...cityPlaces(data),...data.elements.filter(e=>e.id===87896967).map(e=>({points:e.geometry.map(project)}))];
 for(const b of facades)for(let i=0;i<b.points.length-1;i++){
  const p=b.points[i],q=b.points[i+1],dx=q.x-p.x,dz=q.z-p.z,len=Math.hypot(dx,dz);if(len<3)continue;
  const mid={x:(p.x+q.x)/2,z:(p.z+q.z)/2};let nx=dz/len,nz=-dx/len;if(pointInPolygon({x:mid.x+nx*.3,z:mid.z+nz*.3},b.points)){nx=-nx;nz=-nz;}
  const near=map.roadHash.near(mid,45).filter(s=>s.road.drive||s.road.tags.highway==='pedestrian').map(s=>({...nearestOnSegment(mid,s.a,s.b),seg:s})).sort((a,b)=>a.distance-b.distance)[0];
  if(!near||near.distance>near.seg.width/2+22||(near.x-mid.x)*nx+(near.z-mid.z)*nz<1)continue;
  const along=Math.abs((near.seg.b.x-near.seg.a.x)*dx+(near.seg.b.z-near.seg.a.z)*dz)/(near.seg.len*len);if(along<.9)continue;
  const depth=near.distance-near.seg.width/2-2.45;if(depth<.1)continue;
  setbacks.push([[[p.x,p.z],[q.x,q.z],[q.x+nx*depth,q.z+nz*depth],[p.x+nx*depth,p.z+nz*depth]]]);
 }
 const surfaces=ground.tiles.filter(t=>!['white','yellow'].includes(t.material)).flatMap(t=>t.polygons);
 const plazas=plazaEnvelopes(map).map(p=>[p.points.map(q=>[q.x,q.z])]);
 return [...surfaces,...footprints,...supplemental,...protectedSites,...setbacks,...plazas];
}
export function area(polygons) {
 return polygons.reduce((total,polygon)=>total+polygon.reduce((sum,ring,i)=>sum+(i?-1:1)*Math.abs(ring.reduce((n,p,k)=>{const q=ring[(k+1)%ring.length];return n+p[0]*q[1]-q[0]*p[1];},0))/2,0),0);
}

export const reservedGround=(data,map,ground)=>clipping.union(...reservedPolygons(data,map,ground));
