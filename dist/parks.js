import * as THREE from 'three';
import {project,polygonCenter,polygonArea,pointInPolygon,distance,randomSeed,nearestOnSegment} from './core.js';
import {stoneBench,woodenBench,parkBin} from './park-furniture.js';
import {getParkLayout,parkWalkways} from './park-layouts.js';
import {addParkTree} from './park-trees.js';
import {addLionFountain,addAlberdiMemorial,addYrigoyenMemorial} from './park-monuments.js';
import {panel,rect} from './landmarks.js';
import {batchRigidBody} from './mesh-batching.js';
import {box} from './actors.js';
const rotation=-.22;
export const INDEPENDENCIA_STATUE={lat:-26.8304818,lon:-65.2038419};
export const INDEPENDENCIA_AMPHITHEATER={lat:-26.830179,lon:-65.203786};

function fountain(city,element){
 const points=element.geometry.map(project),c=polygonCenter(points),r=Math.sqrt(polygonArea(points)/Math.PI),stone=city.mats.curb;
 const rim=new THREE.Mesh(new THREE.TorusGeometry(Math.max(.5,r-.2),.23,8,64),stone);rim.rotation.x=Math.PI/2;rim.position.set(c.x,.39,c.z);rim.castShadow=true;rim.receiveShadow=true;city.scene.add(rim);
 const water=new THREE.Mesh(new THREE.CircleGeometry(Math.max(.3,r-.35),64),new THREE.MeshStandardMaterial({color:0x4c8b91,roughness:.25,metalness:.25}));water.rotation.x=-Math.PI/2;water.position.set(c.x,.23,c.z);city.scene.add(water);
 const sprayMaterial=new THREE.MeshStandardMaterial({color:0xb5dadd,roughness:.35});
 const jets=element.id===560408497?0:r>3?9:3;for(let i=0;i<jets;i++){
  const a=i*Math.PI*2/jets,spread=r>3?r*.55:.45,x=c.x+Math.cos(a)*spread,z=c.z+Math.sin(a)*spread;
  const jet=new THREE.Mesh(new THREE.CylinderGeometry(.025,.055,r>3?1.1:.65,6),sprayMaterial);jet.position.set(x,r>3?.78:.55,z);city.scene.add(jet);
 }
 city.colliders.insert({points,height:.55,kind:'prop'},points);
 if(element.id===560408497)addLionFountain(city,c,r);
 return {id:element.id,...c,r};
}
function liberty(city,p){
 const stone=new THREE.MeshStandardMaterial({color:0xb3b2a6,roughness:1}),g=new THREE.Group();g.position.set(p.x,0,p.z);g.rotation.y=-Math.PI/2-.22;
 g.name='park:libertad';
 for(const [y,w,h] of [[.18,3.6,.32],[.65,3.1,.70],[1.18,2.7,.22],[1.5,2.35,.42],[1.82,2.05,.20],[3.8,1.55,3.8],[5.78,1.95,.22],[6.02,1.65,.26]])box(g,stone,0,y,0,w,h,w);
 panel(g,'liberty',0,.72,1.556,.78,.585,rect(260,550,312,589));
 panel(g,'liberty',0,3.8,.781,1.48,3.72,[[254,226],[326,226],[331,399],[244,399]]);
 const figure=new THREE.Group();figure.position.y=1.65;g.add(figure);
 const cloth=[];for(const [r,y] of [[.59,4.59],[.49,5.0],[.38,5.6],[.27,5.99],[.38,6.39],[.34,6.55]])cloth.push(new THREE.Vector2(r,y));
 const body=new THREE.Mesh(new THREE.LatheGeometry(cloth,28),stone);body.scale.z=.68;figure.add(body);
 const sphere=(x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),stone);m.position.set(x,y,z);m.scale.set(sx,sy,sz);figure.add(m);};
 sphere(0,6.72,0,.17,.18,.14);sphere(0,6.96,0,.21,.26,.19);sphere(0,7.06,-.1,.23,.18,.17);
 for(const side of [-1,1]){
  const a=new THREE.Vector3(side*.33,6.45,0),b=new THREE.Vector3(side*.47,5.91,.10),v=b.clone().sub(a);
  const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.095,v.length()-.19,4,10),stone);arm.position.copy(a.add(b).multiplyScalar(.5));arm.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());figure.add(arm);sphere(side*.47,5.83,.1,.073,.12,.075);
 }
 for(const side of [-1,1])for(let i=0;i<4;i++){const link=new THREE.Mesh(new THREE.TorusGeometry(.064,.018,5,9),stone);link.position.set(side*(.47+i*.016),5.77-i*.11,.12);link.rotation.y=i%2*Math.PI/2;figure.add(link);}
 const pos=body.geometry.attributes.position;for(let i=0;i<pos.count;i++){const a=Math.atan2(pos.getZ(i),pos.getX(i)),f=1+.08*Math.sin(a*9+pos.getY(i)*2);pos.setX(i,pos.getX(i)*f);pos.setZ(i,pos.getZ(i)*f);}body.geometry.computeVertexNormals();
 g.traverse(o=>{if(o.isMesh){o.castShadow=!o.userData.photoPanel;o.receiveShadow=true;}});batchRigidBody(g,true);city.scene.add(g);
 city.obstacle(p.x,p.z,1.8,6.2);
}
function amphitheater(city,p){
 // Dry oval, as identified in the municipal 2021 project; not a second fountain.
 const ring=new THREE.Mesh(new THREE.TorusGeometry(7.7,.28,6,64,Math.PI*1.45),city.mats.curb);ring.rotation.x=Math.PI/2;ring.rotation.z=-.35;ring.position.set(p.x,.34,p.z);ring.scale.y=.82;city.scene.add(ring);
 for(let i=0;i<10;i++){const a=.5+i*.38;(i%3?woodenBench:stoneBench)(city,p.x+Math.cos(a)*9.1,p.z+Math.sin(a)*7.5,-a-Math.PI/2);}
}
function civicMonument(city,element,equestrian=false){
 const p=project(element),g=new THREE.Group(),bronze=new THREE.MeshStandardMaterial({color:0x435750,roughness:.66,metalness:.55});g.position.set(p.x,0,p.z);g.rotation.y=.20;
 box(g,city.mats.curb,0,.24,0,equestrian?6:3.5,.45,equestrian?4:3.5);box(g,city.mats.curb,0,1.85,0,equestrian?4.4:1.5,3.0,equestrian?2.6:1.5);box(g,city.mats.white,0,3.44,0,equestrian?4.8:1.85,.27,equestrian?2.9:1.85);
 const oval=(x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),bronze);m.position.set(x,y,z);m.scale.set(sx,sy,sz);g.add(m);};
 const limb=(a,b,r)=>{const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),v=q.clone().sub(p),m=new THREE.Mesh(new THREE.CapsuleGeometry(r,Math.max(.02,v.length()-r*2),3,9),bronze);m.position.copy(p.add(q).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());g.add(m);};
 if(equestrian){
  oval(0,5.12,0,.58,.70,1.2);limb([0,5.1,.7],[0,6.12,1.25],.36);oval(0,6.15,1.45,.25,.37,.47);oval(0,6.03,1.84,.23,.22,.28);
  for(const x of [-.18,.18])oval(x,6.52,1.30,.07,.22,.09);
  for(const x of [-.39,.39]){limb([x,4.8,-.78],[x,4.08,-.96],.14);limb([x,4.08,-.96],[x,3.6,-.81],.09);if(x<0){limb([x,4.9,.75],[x,4.52,1.38],.14);limb([x,4.52,1.38],[x,4.12,1.18],.09);}else{limb([x,4.9,.75],[x,3.62,.91],.13);}}
  limb([0,5.45,-1.02],[0,4.48,-1.59],.17);oval(0,6.11,-.12,.34,.59,.25);oval(0,6.92,-.07,.21,.26,.21);oval(0,7.06,-.11,.28,.12,.22);
  for(const x of [-.43,.43]){limb([x*.55,5.98,0],[x,5.5,.18],.14);limb([x,5.5,.18],[x,4.9,-.08],.10);}
  limb([-.29,6.47,0],[-.37,6.01,.71],.105);limb([.29,6.47,0],[.5,6.70,.65],.105);limb([.5,6.70,.65],[.48,6.75,1.28],.08);
 }else{oval(0,4.15,0,.40,.68,.27);oval(0,5.08,0,.24,.30,.21);limb([-.32,4.55,0],[-.42,3.95,0],.12);limb([.32,4.55,0],[.42,3.95,0],.12);}
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});batchRigidBody(g,true);city.scene.add(g);city.obstacle(p.x,p.z,equestrian?2.5:1.6,4);
}
function bedEdges(city,park){
 // Use the already-clipped green polygons: edging cannot cut through a path.
 const seen=new Set();
 for(const tile of city.ground.tiles.filter(t=>t.material==='grass'))for(const rings of tile.polygons)for(const ring of rings)for(let i=0;i<ring.length;i++){
  const a={x:ring[i][0],z:ring[i][1]},b={x:ring[(i+1)%ring.length][0],z:ring[(i+1)%ring.length][1]},p={x:(a.x+b.x)/2,z:(a.z+b.z)/2},len=distance(a,b);
  if(len<.15||!pointInPolygon(p,park.points))continue;
  if(Math.abs(a.x-b.x)<.001&&Math.abs(a.x/250-Math.round(a.x/250))<.00001||Math.abs(a.z-b.z)<.001&&Math.abs(a.z/250-Math.round(a.z/250))<.00001)continue;
  const key=[a,b].map(p=>p.x.toFixed(2)+','+p.z.toFixed(2)).sort().join(':');if(seen.has(key))continue;seen.add(key);
  const border=city.map.nearRoad(p).distance<20,h=border?.34:.18;
  city.cube(city.mats.curb,p.x,.10+h/2,p.z,.16,h,len,Math.atan2(b.x-a.x,b.z-a.z),450);
 }
}
function perimeterPlanting(city,park,layout,rng){
 const path=layout?.paths.find(p=>p.role==='perimeter')?.points;
 if(!path)return;
 const center=polygonCenter(park.points),independence=park.id===83586371,placed=[];
 for(let i=0;i<path.length-1;i++){
  const a=path[i],b=path[i+1],len=distance(a,b),dx=(b.x-a.x)/len,dz=(b.z-a.z)/len;
  let nx=-dz,nz=dx;if(nx*(a.x-center.x)+nz*(a.z-center.z)<0){nx=-nx;nz=-nz;}
  for(let t=5;t<len-3;t+=independence?7:10){
   const q={x:a.x+dx*t,z:a.z+dz*t},south=independence&&(q.x-center.x)*Math.sin(rotation)+(q.z-center.z)*Math.cos(rotation)>39;
   for(const offset of independence?(south?[-3,4]:[-4,0,4]):[0]){
    const p={x:q.x+nx*offset,z:q.z+nz*offset};
    if(!pointInPolygon(p,park.points)||city.map.nearRoad(p).distance<city.map.nearRoad(p).seg.width/2+2.2||placed.some(t=>distance(p,t)<3.6))continue;
    // Preserve the crossings through the perimeter rather than blocking entrances.
    if(layout.paths.some(path=>!['perimeter','guard'].includes(path.role)&&path.points.some((a,j)=>j&&nearestOnSegment(p,path.points[j-1],a).distance<path.width/2+1.8)))continue;
    if(south&&offset<0&&Math.round(t/7)%2===0)continue;
    addParkTree(city,p.x,p.z,south&&offset<0?8+rng()*1.5:4.8+rng()*.9,south&&offset<0?'broad':'round');placed.push(p);
   }
   if(Math.round(t/7)%3===1){const p={x:q.x-nx*6,z:q.z-nz*6};city.streetLamp(p.x,p.z,Math.atan2(nx,nz));}
   if(independence&&Math.round(t/7)%4===1){const p={x:q.x-nx*7.6,z:q.z-nz*7.6};if(!parkWalkways({...layout,paths:layout.paths.filter(p=>!['perimeter','guard'].includes(p.role)),areas:[]},p,1.5))woodenBench(city,p.x,p.z,Math.atan2(-nx,-nz));}
  }
 }
}
export function buildParks(city){
 city.parkFeatures={fountains:[],benches:[],bins:[],layouts:[]};
 const sanMartin=city.data.elements.find(e=>e.id===2551961312);if(sanMartin)civicMonument(city,sanMartin,true);
 const alberdi=city.data.elements.find(e=>e.id===3981839093);if(alberdi)addAlberdiMemorial(city,project(alberdi));
 const fountains=city.data.elements.filter(e=>e.tags?.amenity==='fountain'&&e.geometry).map(e=>fountain(city,e));city.parkFeatures.fountains=fountains;
 for(const park of city.map.parks){
  const c=polygonCenter(park.points),area=polygonArea(park.points);if(!city.inside(c,-150)||area<1500)continue;
  const layout=getParkLayout(city.map,park),rng=randomSeed(park.id),independence=park.id===83586371,statue=independence?project(INDEPENDENCIA_STATUE):null,amphi=independence?project(INDEPENDENCIA_AMPHITHEATER):null;
  if(layout){city.parkFeatures.layouts.push(layout);bedEdges(city,park);}
  const xs=park.points.map(p=>p.x),zs=park.points.map(p=>p.z),minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs);
  const spacing=independence?21:12.5,planted=[];
  for(let x=minX+8;x<maxX-5;x+=spacing)for(let z=minZ+8;z<maxZ-5;z+=spacing){
   const p={x:x+(rng()-.5)*5,z:z+(rng()-.5)*5};
   if(!pointInPolygon(p,park.points)||fountains.some(f=>distance(p,f)<f.r+5)||layout&&parkWalkways(layout,p,3.5))continue;
   if(independence&&(distance(p,statue)<17||distance(p,amphi)<13))continue;
   const road=city.map.nearRoad(p,false);if(road.distance<road.seg.width/2+3)continue;
   if(layout)addParkTree(city,p.x,p.z,(independence?10.5:9)+rng()*4,rng()>.78?'tall':'broad');else city.tree(p.x,p.z,6+rng()*3);
   planted.push(p);
  }
  if(layout)perimeterPlanting(city,park,layout,rng);
  if(park.tags.name)city.landmarks.push({name:park.tags.name,...c,id:independence?'plaza':'park-'+park.id});
  if(park.id===90620241&&layout?.memorialCenter)addYrigoyenMemorial(city,{...layout.memorialCenter,rotation:-Math.PI/2-.22});
  if(independence){
   city.plazaCenter=statue;liberty(city,statue);amphitheater(city,amphi);city.parkFeatures.statue=statue;city.parkFeatures.amphitheater=amphi;
   const local=(x,z)=>({x:statue.x+x*Math.cos(rotation)+z*Math.sin(rotation),z:statue.z-x*Math.sin(rotation)+z*Math.cos(rotation)});
   for(const [x,z] of [[-34,-29],[34,-27],[36,23],[-32,31]]){const p=local(x,z);if(city.map.nearRoad(p,false).distance>3)city.palm(p.x,p.z,12.5+rng()*2);}
   const fp=fountains.find(f=>f.id===560408497);
   if(fp){
    // The large tree northwest of the basin is a visual landmark in the project.
    const p={x:fp.x-8.5,z:fp.z-11};if(!planted.some(t=>distance(t,p)<6))addParkTree(city,p.x,p.z,14,'broad');
    for(let i=0;i<12;i++){if(i%3===0)continue;const a=i*Math.PI/6;woodenBench(city,fp.x+Math.sin(a)*10.3,fp.z+Math.cos(a)*10.3,a+Math.PI);}
   }
   for(const [x,z] of [[-30,-25],[30,-25],[30,25],[-30,25]]){const q=local(x,z);parkBin(city,q.x,q.z);}
   const mast=layout.anchors.mast;city.parkFeatures.mast=mast;city.cube(city.mats.curb,mast.x,.31,mast.z,3.4,.5,3.4,rotation);city.instance('plaza-flagpole',new THREE.CylinderGeometry(.045,.10,16,12),city.mats.metal,mast.x,8.2,mast.z,1,1,1);const flag=new THREE.Group();flag.position.set(mast.x,15.5,mast.z);city.flag(flag,0,0,0);batchRigidBody(flag,true);city.scene.add(flag);
  }
 }
}
