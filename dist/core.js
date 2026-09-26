// Pure geography, routing and collision helpers, shared with the tests.
export const ORIGIN={lat:-26.8302729,lon:-65.2041063};
export const SCALE_X=111320*Math.cos(ORIGIN.lat*Math.PI/180),SCALE_Z=111320;
export const project=({lat,lon})=>({x:(lon-ORIGIN.lon)*SCALE_X,z:-(lat-ORIGIN.lat)*SCALE_Z});
export const unproject=({x,z})=>[ORIGIN.lat-z/SCALE_Z,ORIGIN.lon+x/SCALE_X];
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const angleDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function randomSeed(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
export function nearestOnSegment(p,a,b){const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1),0,1);const x=a.x+dx*t,z=a.z+dz*t;return{x,z,t,distance:Math.hypot(p.x-x,p.z-z)};}
export function pointInPolygon(p,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if(((a.z>p.z)!==(b.z>p.z))&&(p.x<(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+a.x))inside=!inside;}return inside;}
export function polygonArea(poly){let area=0;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];area+=a.x*b.z-b.x*a.z;}return Math.abs(area)*.5;}
export function polygonCenter(poly){const unique=poly.length>2&&distance(poly[0],poly.at(-1))<.01?poly.slice(0,-1):poly;return{x:unique.reduce((s,p)=>s+p.x,0)/unique.length,z:unique.reduce((s,p)=>s+p.z,0)/unique.length};}
export function circlePolygon(p,r,poly){let closest=null;for(let i=0;i<poly.length;i++){const q=nearestOnSegment(p,poly[i],poly[(i+1)%poly.length]);if(!closest||q.distance<closest.distance)closest=q;}const inside=pointInPolygon(p,poly);if(!inside&&closest.distance>=r)return null;let dx=p.x-closest.x,dz=p.z-closest.z,len=Math.hypot(dx,dz);if(len<.0001){dx=p.x-polygonCenter(poly).x;dz=p.z-polygonCenter(poly).z;len=Math.hypot(dx,dz)||1;}let sign=inside?-1:1;return{nx:sign*dx/len,nz:sign*dz/len,depth:inside?r+closest.distance:r-closest.distance};}
export class SpatialHash{
 constructor(size=32){this.size=size;this.cells=new Map();}
 key(x,z){return`${Math.floor(x/this.size)},${Math.floor(z/this.size)}`;}
 insert(item,points){const minX=Math.floor(Math.min(...points.map(p=>p.x))/this.size),maxX=Math.floor(Math.max(...points.map(p=>p.x))/this.size),minZ=Math.floor(Math.min(...points.map(p=>p.z))/this.size),maxZ=Math.floor(Math.max(...points.map(p=>p.z))/this.size);for(let x=minX;x<=maxX;x++)for(let z=minZ;z<=maxZ;z++){const k=`${x},${z}`;if(!this.cells.has(k))this.cells.set(k,[]);this.cells.get(k).push(item);}}
 near(p,r=8){const found=new Set();for(let x=Math.floor((p.x-r)/this.size);x<=Math.floor((p.x+r)/this.size);x++)for(let z=Math.floor((p.z-r)/this.size);z<=Math.floor((p.z+r)/this.size);z++)for(const item of this.cells.get(`${x},${z}`)||[])found.add(item);return [...found].filter(item=>item.active!==false);}
}
const DRIVABLE=new Set(['primary','secondary','tertiary','residential','living_street','unclassified','primary_link','secondary_link','tertiary_link']);
export function buildMap(data){
 const roads=[],segments=[],graph=new Map(),parks=[],buildings=[],signals=[];
 for(const e of data.elements){if(e.type==='node'){if(e.tags.highway==='traffic_signals')signals.push(project(e));continue;}if(!e.geometry?.length)continue;const points=e.geometry.map(project),tags=e.tags;
  if(tags.highway&&!tags.tunnel&&tags.layer!=='-1'&&tags.highway!=='steps'){
   const drive=DRIVABLE.has(tags.highway)||(tags.highway==='service'&&tags.access!=='private'&&!tags.service);
   if(!drive&&!['pedestrian','footway','path'].includes(tags.highway))continue;
   const parkWidth=({112531375:4.2,112531354:3.5,112531376:5.0,112531381:5.0,112531382:5.0,112531384:5.0,112531360:4.0,112531366:4.0})[e.id];
   const width=Number.parseFloat(tags.width)||parkWidth||(tags.highway==='pedestrian'?9:!drive?2.2:tags.highway==='primary'?17:tags.highway==='secondary'?11:tags.highway==='living_street'?8:tags.oneway==='yes'?9:11);
   const road={id:e.id,tags,points,width,drive,oneway:tags.oneway==='yes'||tags.oneway==='-1',name:tags.name||'Calle sin nombre en OSM'};roads.push(road);
   for(let i=0;i<points.length-1;i++){
    const a=points[i],b=points[i+1],len=distance(a,b);if(len<.3)continue;
    const ai=String(e.nodes?.[i]||`${a.x.toFixed(2)},${a.z.toFixed(2)}`),bi=String(e.nodes?.[i+1]||`${b.x.toFixed(2)},${b.z.toFixed(2)}`);
    const seg={a,b,len,width,road,ai,bi};segments.push(seg);
    if(drive){for(const [id,p] of [[ai,a],[bi,b]])if(!graph.has(id))graph.set(id,{id,...p,edges:[],in:0});const add=(from,to)=>{graph.get(from).edges.push({to,len,seg});graph.get(to).in++;};if(tags.oneway==='-1')add(bi,ai);else{add(ai,bi);if(!road.oneway)add(bi,ai);}}
   }
  }
  if(tags.leisure==='park'||tags.landuse==='grass'||tags.leisure==='garden')parks.push({id:e.id,tags,points});
  if(tags.building&&tags.building!=='no')buildings.push({id:e.id,tags,points});
 }
 const drivable=segments.filter(s=>s.road.drive),roadHash=new SpatialHash(40);for(const s of segments)roadHash.insert(s,[{x:Math.min(s.a.x,s.b.x)-25,z:Math.min(s.a.z,s.b.z)-25},{x:Math.max(s.a.x,s.b.x)+25,z:Math.max(s.a.z,s.b.z)+25}]);
 const nearRoad=(p,onlyDrive=true)=>{let best=null;for(const s of roadHash.near(p,30)){if(onlyDrive&&!s.road.drive)continue;const q=nearestOnSegment(p,s.a,s.b);if(!best||q.distance<best.distance)best={...q,seg:s};}if(!best)for(const s of onlyDrive?drivable:segments){const q=nearestOnSegment(p,s.a,s.b);if(!best||q.distance<best.distance)best={...q,seg:s};}return best;};
 return{roads,segments,drivable,graph,parks,buildings,signals,roadHash,nearRoad,bounds:{minX:-1010,maxX:1010,minZ:-1065,maxZ:1100}};
}
export function routeBetween(map,start,goal){
 const sq=map.nearRoad(start),gq=map.nearRoad(goal);if(!sq||!gq)return[];
 const allowForward=s=>s.road.tags.oneway!=='-1',allowBackward=s=>!s.road.oneway||s.road.tags.oneway==='-1';
 if(sq.seg===gq.seg&&((gq.t>=sq.t&&allowForward(sq.seg))||(gq.t<=sq.t&&allowBackward(sq.seg))))return[start,{x:sq.x,z:sq.z},{x:gq.x,z:gq.z},goal];
 const starts=[],ends=new Map();if(allowForward(sq.seg))starts.push([sq.seg.bi,sq.seg.len*(1-sq.t)]);if(allowBackward(sq.seg))starts.push([sq.seg.ai,sq.seg.len*sq.t]);if(allowForward(gq.seg))ends.set(gq.seg.ai,gq.seg.len*gq.t);if(allowBackward(gq.seg))ends.set(gq.seg.bi,gq.seg.len*(1-gq.t));
 const open=new Set(),cost=new Map(),prev=new Map(),closed=new Set();for(const[id,c]of starts){open.add(id);cost.set(id,c);}let final=null,bestCost=Infinity;
 while(open.size){let best=null,score=Infinity;for(const id of open){const n=map.graph.get(id);if(!n)continue;const v=cost.get(id)+distance(n,gq);if(v<score){score=v;best=id;}}if(best===null||score>=bestCost)break;open.delete(best);closed.add(best);if(ends.has(best)&&cost.get(best)+ends.get(best)<bestCost){bestCost=cost.get(best)+ends.get(best);final=best;}for(const e of map.graph.get(best).edges){if(closed.has(e.to))continue;const next=cost.get(best)+e.len;if(next<(cost.get(e.to)??Infinity)){cost.set(e.to,next);prev.set(e.to,best);open.add(e.to);}}}
 if(!final)return[];const path=[map.graph.get(final)];let n=final;while(prev.has(n)){n=prev.get(n);path.unshift(map.graph.get(n));}return[start,{x:sq.x,z:sq.z},...path,{x:gq.x,z:gq.z},goal].filter((p,i,a)=>i===0||distance(p,a[i-1])>.1);
}
export function collisionResolve(p,r,index){let count=0;for(let pass=0;pass<3;pass++){let changed=false;for(const collider of index.near(p,r+4)){const hit=circlePolygon(p,r,collider.points);if(hit){p.x+=hit.nx*(hit.depth+.01);p.z+=hit.nz*(hit.depth+.01);count++;changed=true;}}if(!changed)break;}return count;}
export function stepVehicle(car,input,dt,surface=1){
 car.reboundTime=Math.max(0,(car.reboundTime||0)-dt);
 const throttle=car.reboundTime>0?0:Number(!!input.forward)-Number(!!input.back);const oldSpeed=car.speed;
 if(throttle>0)car.speed+= (car.speed<0?19:10.5*(1-Math.max(0,car.speed)/47))*dt;
 if(throttle<0)car.speed-= (car.speed>0?23:7)*dt;
 const drag=input.handbrake?13:throttle===0?2.8:0.35;car.speed=Math.sign(car.speed)*Math.max(0,Math.abs(car.speed)-drag*dt);
 if(car.speed>46*surface)car.speed=Math.max(46*surface,car.speed-(1-surface)*10*dt);
 car.speed=clamp(car.speed,car.reboundTime>0?-26:-10,46);const steerTarget=(Number(!!input.left)-Number(!!input.right))*.51;car.steer=lerp(car.steer,steerTarget,1-Math.exp(-7*dt));
 const speedFactor=1/(1+Math.abs(car.speed)*.045);car.heading+=Math.tan(car.steer)*car.speed/3.4*speedFactor*dt*(input.handbrake?1.35:1);
 car.impactVX=(car.impactVX||0)*Math.exp(-3.8*dt);car.impactVZ=(car.impactVZ||0)*Math.exp(-3.8*dt);
 car.x+=(Math.sin(car.heading)*car.speed+car.impactVX)*dt;car.z+=(Math.cos(car.heading)*car.speed+car.impactVZ)*dt;car.braking=(oldSpeed>1&&throttle<0)||input.handbrake;return car;
}
