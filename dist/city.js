import * as THREE from 'three';
import {project,polygonCenter,polygonArea,pointInPolygon,distance,randomSeed,SpatialHash,clamp,circlePolygon} from './core.js';
import {box} from './actors.js';
import {createLandmark,createHistoricHouse} from './landmarks.js';
import {roadClearance,junctionApproaches,cornerPositions} from './street-furniture.js';

import {surfaceTexture as texture,foliageMaterial} from './surfaces.js';
const tempMatrix=new THREE.Matrix4(),tempPos=new THREE.Vector3(),tempQuat=new THREE.Quaternion(),tempScale=new THREE.Vector3();
function mergeGeometry(geometries){let total=0;const gs=geometries.map(g=>g.index?g.toNonIndexed():g);for(const g of gs)total+=g.attributes.position.count;const out=new THREE.BufferGeometry();for(const [name,size] of [['position',3],['normal',3],['uv',2]]){const arr=new Float32Array(total*size);let offset=0;for(const g of gs){const a=g.attributes[name];if(a)arr.set(a.array,offset);offset+=g.attributes.position.count*size;}out.setAttribute(name,new THREE.BufferAttribute(arr,size));}out.computeBoundingSphere();for(const g of gs)g.dispose();return out;}
export class City{
 constructor(scene,map,data){this.scene=scene;this.map=map;this.data=data;this.rng=randomSeed(926);this.colliders=new SpatialHash(28);this.batches=new Map();this.instances=new Map();this.windows=[];this.lights=[];this.signalMeshes=[];this.signalNodes=new Set();this.lampPositions=[];this.furniturePositions=[];this.landmarks=[];this.treeCount=0;this.genericCount=0;this.mats={
  road:new THREE.MeshStandardMaterial({map:texture('road'),roughness:.94,color:0x959d9e}),paving:new THREE.MeshStandardMaterial({map:texture('paving'),roughness:1,color:0xc6c7c2}),curb:new THREE.MeshStandardMaterial({color:0xbbb8a8,roughness:1}),yellow:new THREE.MeshStandardMaterial({color:0xdacb77,roughness:.9}),grass:new THREE.MeshStandardMaterial({color:0x73856a,roughness:1}),white:new THREE.MeshStandardMaterial({color:0xe5e1c8,roughness:.9}),roof:new THREE.MeshStandardMaterial({color:0x898a82,roughness:1}),trunk:new THREE.MeshStandardMaterial({color:0x686044,roughness:1}),leaf:new THREE.MeshStandardMaterial({color:0x718348,roughness:1,flatShading:false,side:THREE.DoubleSide}),metal:new THREE.MeshStandardMaterial({color:0x3e4744,metalness:.5,roughness:.6}),wood:new THREE.MeshStandardMaterial({color:0x956846,roughness:1}),dark:new THREE.MeshStandardMaterial({color:0x3f504f,roughness:.9}),lamp:new THREE.MeshStandardMaterial({color:0xf2e1aa,emissive:0xffd894,emissiveIntensity:.1}),blue:new THREE.MeshStandardMaterial({color:0x2d5668,roughness:.6})};
 this.foliage=foliageMaterial();this.wallMats=Array.from({length:8},(_,i)=>{const m=new THREE.MeshStandardMaterial({map:texture('wall',i),emissiveMap:texture('emission',i),emissive:0xffdeab,emissiveIntensity:0,roughness:.93,bumpMap:texture('wall',i),bumpScale:.028});this.windows.push(m);return m;});
 this.build();}
 inside(p,margin=0){const b=this.map.bounds;return p.x>b.minX+margin&&p.x<b.maxX-margin&&p.z>b.minZ+margin&&p.z<b.maxZ-margin;}
 batch(geometry,material,x=0,z=0){const key=material.uuid+':'+Math.floor(x/250)+','+Math.floor(z/250);if(!this.batches.has(key))this.batches.set(key,{material,geos:[]});this.batches.get(key).geos.push(geometry);}
 cube(material,x,y,z,w,h,d,rotation=0){const g=new THREE.BoxGeometry(w,h,d);g.rotateY(rotation);g.translate(x,y,z);this.batch(g,material,x,z);}
 instance(type,geo,material,x,y,z,sx,sy,sz,rotation=0,color=null){if(!this.instances.has(type))this.instances.set(type,{geo,material,items:[]});tempPos.set(x,y,z);tempQuat.setFromAxisAngle(new THREE.Vector3(0,1,0),rotation);tempScale.set(sx,sy,sz);tempMatrix.compose(tempPos,tempQuat,tempScale);this.instances.get(type).items.push({matrix:tempMatrix.clone(),color});}
 polygon(points,y,material){if(points.length<3)return;const s=new THREE.Shape(points.map(p=>new THREE.Vector2(p.x,-p.z))),g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);g.translate(0,y,0);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++){uv.setXY(i,uv.getX(i)/8,uv.getY(i)/8);}const c=polygonCenter(points);this.batch(g,material,c.x,c.z);}
 strip(a,b,width,y,material){const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);if(!len)return;const g=new THREE.PlaneGeometry(width,len);g.rotateX(-Math.PI/2);g.rotateY(Math.atan2(dx,dz));g.translate((a.x+b.x)/2,y,(a.z+b.z)/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*width/8,uv.getY(i)*len/8);this.batch(g,material,(a.x+b.x)/2,(a.z+b.z)/2);}
 build(){
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(10000,10000),new THREE.MeshStandardMaterial({color:0x96968a,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.14;ground.receiveShadow=true;this.scene.add(ground);
  for(const s of this.map.segments){if(!this.inside(polygonCenter([s.a,s.b]),-150))continue;const w=s.width;
   if(s.road.drive||s.road.tags.highway==='pedestrian'){this.strip(s.a,s.b,w+5.2,.035,this.mats.curb);this.strip(s.a,s.b,w+4.6,.05,this.mats.paving);this.strip(s.a,s.b,w,.065,s.road.tags.highway==='living_street'||!s.road.drive?this.mats.paving:this.mats.road);
    const dx=(s.b.x-s.a.x)/s.len,dz=(s.b.z-s.a.z)/s.len;
    if(s.road.drive&&s.len>18&&s.road.tags.highway!=='living_street'){
     if(!s.road.oneway)for(let t=6;t<s.len-5;t+=9){const a={x:s.a.x+dx*t,z:s.a.z+dz*t},b={x:s.a.x+dx*Math.min(t+3.4,s.len-5),z:s.a.z+dz*Math.min(t+3.4,s.len-5)};this.strip(a,b,.13,.08,this.mats.yellow);}
     if(s.len>45){for(const end of [0,1]){const base=end?s.b:s.a,dir=end?-1:1;for(let k=-w/2+1;k<w/2;k+=1.15){const px=base.x+dx*dir*9+dz*k,pz=base.z+dz*dir*9-dx*k;this.cube(this.mats.white,px,.082,pz,.6,.016,3.5,Math.atan2(dx,dz));}}
     for(let t=22;t<s.len-16;t+=52){const side=t%104<52?1:-1,px=s.a.x+dx*t+dz*(w/2+1.5)*side,pz=s.a.z+dz*t-dx*(w/2+1.5)*side;this.streetLamp(px,pz,Math.atan2(dx,dz)+side*Math.PI/2);}}
    }
   }else this.strip(s.a,s.b,w,.028,this.mats.paving);
  }
  for(const park of this.map.parks){if(!this.inside(polygonCenter(park.points),-150))continue;this.polygon(park.points,.027,this.mats.grass);const c=polygonCenter(park.points),area=polygonArea(park.points),isPlaza=park.tags.name==='Plaza Independencia';if(area>1500){const xs=park.points.map(p=>p.x),zs=park.points.map(p=>p.z);const minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs);for(let i=0;i<Math.min(180,area/110);i++){const p={x:minX+this.rng()*(maxX-minX),z:minZ+this.rng()*(maxZ-minZ)};if(!pointInPolygon(p,park.points))continue;if(isPlaza&&distance(p,c)<17)continue;const road=this.map.nearRoad(p,false);if(road.distance<road.seg.width/2+2)continue;this.tree(p.x,p.z,4+this.rng()*4);}
   if(isPlaza){this.plazaCenter=c;for(let i=0;i<park.points.length-1;i++){const a=park.points[i],b=park.points[i+1];this.strip(c,{x:(a.x+b.x)/2,z:(a.z+b.z)/2},5.5,.079,this.mats.paving);}const g=new THREE.CircleGeometry(15,48);g.rotateX(-Math.PI/2);g.translate(c.x,.08,c.z);this.batch(g,this.mats.paving,c.x,c.z);this.monument(c);this.landmarks.push({name:'Plaza Independencia',...c,id:'plaza'});for(let a=0;a<Math.PI*2;a+=Math.PI/4){const x=c.x+Math.sin(a)*24,z=c.z+Math.cos(a)*24;this.bench(x,z,-a);this.streetLamp(x+2,z,-a);}}}
  }
  const landmarkIds=new Set([98347976,98348068,98715290]);
  for(const b of this.map.buildings){const c=polygonCenter(b.points);if(!this.inside(c,-40)||polygonArea(b.points)<12)continue;if(landmarkIds.has(b.id)){this.landmark(b);continue;}this.building(b.points,b.tags,b.id,true);}
  const historic=this.data.elements.find(e=>e.id===87896967);if(historic){const points=historic.geometry.map(project);this.historicHouse(points);}
  // Infill is intentionally procedural; it is never claimed to be surveyed architecture.
  const usedSegments=this.map.drivable.filter(s=>s.len>26&&this.inside(polygonCenter([s.a,s.b]),20));
  for(const s of usedSegments){const dx=(s.b.x-s.a.x)/s.len,dz=(s.b.z-s.a.z)/s.len;for(let t=14;t<s.len-12;t+=19+this.rng()*7){for(const side of [-1,1]){const w=14+this.rng()*7,d=14+this.rng()*12,offset=s.width/2+3+d/2,p={x:s.a.x+dx*t+dz*side*offset,z:s.a.z+dz*t-dx*side*offset};if(!this.inside(p,5))continue;const pts=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([u,v])=>({x:p.x+dx*u+dz*v,z:p.z+dz*u-dx*v}));
   if(this.map.parks.some(park=>pointInPolygon(p,park.points)||pts.some(q=>pointInPolygon(q,park.points))))continue;
   const samples=[p,...pts];if(samples.some(q=>{const r=this.map.nearRoad(q,false);return r.distance<r.seg.width/2+2.4;}))continue;
   if(this.colliders.near(p,26).some(b=>samples.some(q=>pointInPolygon(q,b.points))||b.points.some(q=>pointInPolygon(q,pts))))continue;
   this.building(pts,{},Math.floor(this.rng()*1e8),false);this.genericCount++;
   if(this.rng()<.46){const px=p.x-dz*side*(d/2+.04),pz=p.z+dx*side*(d/2+.04),rotation=Math.atan2(dx,dz)+Math.PI/2;this.cube(this.mats.dark,px,1.55,pz,w*.68,2.35,.1,rotation);this.cube(this.mats.curb,px,2.95,pz,w*.76,.20,.35,rotation);this.cube(this.rng()>.5?this.mats.blue:this.mats.wood,px-dz*side*.32,3.25,pz+dx*side*.32,w*.81,.15,1.05,rotation);this.cube(this.mats.metal,px,1.5,pz,.08,2.5,.15,rotation);}
  
   if(this.rng()<.23){const tp={x:p.x-dz*side*(d/2+1),z:p.z+dx*side*(d/2+1)};this.tree(tp.x,tp.z,4.5+this.rng()*2);}
  }}}
  // Model selected signals at road junctions; cycle timing is simulated.

  let count=0;const junctions=[];
  for(const node of this.map.graph.values()){
   if(!this.inside(node,40)||distance(node,{x:0,z:0})>700||junctions.some(p=>distance(p,node)<24))continue;
   const approaches=junctionApproaches(this.map,node);
   if(approaches.length<3||new Set(approaches.map(a=>a.road.name)).size<2)continue;
   junctions.push(node);
   for(const a of approaches.filter(a=>a.incoming)){
    const p=cornerPositions(this.map,node,a,approaches).find(p=>this.clearFurniture(p,.28));
    if(p)this.trafficSignal(p.x,p.z,node,count,Math.abs(a.dz)>Math.abs(a.dx),Math.atan2(a.dx,a.dz));
   }
   count++;
  }
  this.addStreetSigns();
  if(this.plazaCenter){for(let i=0;i<12;i++){const a=i*Math.PI/6;this.palm(this.plazaCenter.x+Math.sin(a)*42,this.plazaCenter.z+Math.cos(a)*42,8+this.rng()*2);}}
  this.flush();this.stats={mappedBuildings:this.map.buildings.length,proceduralBuildings:this.genericCount,trees:this.treeCount};
 }
 building(points,tags,id,mapped){
  const c=polygonCenter(points),rng=randomSeed(id),area=polygonArea(points);if(area>40000)return;
  const floors=parseFloat(tags['building:levels']);let height=parseFloat(tags.height)||(floors?floors*3.15:5.5+Math.floor(rng()*4)*3.1);if(!floors&&!tags.height&&rng()>.88&&area>180&&area<2500)height=24+rng()*22;height=clamp(height,3.2,90);
  const shape=new THREE.Shape(points.map(p=>new THREE.Vector2(p.x,-p.z)));
  const g=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,steps:1,UVGenerator:{generateTopUV:(_,v,a,b,c)=>[a,b,c].map(i=>new THREE.Vector2(v[i*3]/12,v[i*3+1]/12)),generateSideWallUV:(_,v,a,b,c,d)=>{const ids=[a,b,c,d],horizontal=Math.hypot(v[a*3]-v[b*3],v[a*3+1]-v[b*3+1]);return ids.map((i,j)=>new THREE.Vector2((j===0||j===3?0:horizontal)/12,v[i*3+2]/12));}}});g.rotateX(-Math.PI/2);g.translate(0,.16,0);this.batch(g,this.wallMats[Math.floor(rng()*this.wallMats.length)],c.x,c.z);this.polygon(points,height+.18,this.mats.roof);
  if(distance(c,{x:0,z:0})<550&&area<8000){
   for(let i=0;i<points.length;i++){
    const p=points[i],q=points[(i+1)%points.length],len=distance(p,q);if(len<1)continue;
    const rotation=Math.atan2(q.x-p.x,q.z-p.z),x=(p.x+q.x)/2,z=(p.z+q.z)/2;
    this.cube(this.mats.curb,x,.42,z,.23,.7,len,rotation);
    this.cube(this.mats.curb,x,height+.37,z,.35,.35,len+.08,rotation);
    if(height>8)this.cube(this.mats.curb,x,3.25,z,.25,.18,len,rotation);
   }
  }
  this.colliders.insert({points,height,mapped},points);
  if(area>100&&area<2400){this.cube(this.mats.curb,c.x,height+.42,c.z,4,.48,3);if(rng()>.45)this.instance('tank',new THREE.CylinderGeometry(1,1,1,10),this.mats.dark,c.x+1,height+1.15,c.z,1,1.25,1);}
 }
 clearFurniture(p,r=.2){return roadClearance(this.map,p)>=.65&&!this.colliders.near(p,1).some(b=>circlePolygon(p,r,b.points));}
 addStreetSigns(){let made=0;const seen=[];for(const node of this.map.graph.values()){if(distance(node,{x:0,z:0})>480||node.edges.length+node.in<3||seen.some(p=>distance(p,node)<35))continue;const names=[...new Set(this.map.drivable.filter(s=>s.ai===node.id||s.bi===node.id).map(s=>s.road.name))];if(names.length<2)continue;seen.push(node);const approaches=junctionApproaches(this.map,node);if(approaches.length<3)continue;const p=approaches.flatMap(a=>cornerPositions(this.map,node,a,approaches)).find(p=>this.clearFurniture(p,.35));if(!p)continue;const {x,z}=p;this.obstacle(x,z,.08,3.8);this.furniturePositions.push({x,z,kind:'sign'});this.cube(this.mats.metal,x,1.9,z,.09,3.8,.09);names.slice(0,2).forEach((name,i)=>{const c=document.createElement('canvas');c.width=384;c.height=64;const cx=c.getContext('2d');cx.fillStyle='#23444b';cx.fillRect(0,0,384,64);cx.strokeStyle='#a3b9b5';cx.lineWidth=3;cx.strokeRect(4,4,376,56);cx.fillStyle='#eef3df';cx.font='600 26px Arial';cx.textAlign='center';cx.fillText(name.replace(' de 1810','').replace(' de 1812','').replace(' de 1816','').toUpperCase(),192,42,360);const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(2.9,.49),new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide}));m.position.set(x,3.60-i*.53,z);m.rotation.y=i*Math.PI/2+.22;this.scene.add(m);});if(++made>42)break;}}
 palm(x,z,h){
  this.obstacle(x,z,.22,h);const trunk=new THREE.CylinderGeometry(.13,.24,h,12);trunk.translate(x,h/2,z);this.batch(trunk,this.mats.trunk,x,z);
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5,verts=[];
   const p=(t,side=0)=>{const r=t*3.9,y=h+Math.sin(t*Math.PI)*1.2-t*.9;return[x+Math.sin(a)*r+Math.cos(a)*side,y-Math.abs(side)*.26,z+Math.cos(a)*r-Math.sin(a)*side];};
   for(let j=0;j<18;j++){
    const t=j/18,t2=(j+1)/18;verts.push(...p(t,-.035),...p(t,.035),...p(t2,.018),...p(t,-.035),...p(t2,.018),...p(t2,-.018));
    if(j<2)continue;const span=(.4+Math.sin(t*Math.PI)*.6)*(1-t*.48);
    for(const side of [-1,1])verts.push(...p(t,0),...p(t+.075,span*.53*side),...p(t+.12,span*side),...p(t,0),...p(t+.12,span*side),...p(t+.035,0));
   }
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(verts.length/3*2).fill(0),2));geo.computeVertexNormals();this.batch(geo,this.mats.leaf,x,z);
  }
 }
 obstacle(x,z,r,height){const points=Array.from({length:8},(_,i)=>({x:x+Math.sin(i*Math.PI/4)*r,z:z+Math.cos(i*Math.PI/4)*r}));this.colliders.insert({points,height,kind:'prop'},points);}
 tree(x,z,height=6){
  this.obstacle(x,z,.23,height*.7);this.treeCount++;
  this.instance('trunk',new THREE.CylinderGeometry(.55,1,1,9),this.mats.trunk,x,height*.32,z,.25,height*.67,.25);
  for(let i=0;i<3;i++){
   const a=i*2.2,cx=x+Math.sin(a)*height*.20,cz=z+Math.cos(a)*height*.20,y=height*.72+(i%2)*height*.15,size=height*(.58+this.rng()*.15);
   for(let k=0;k<3;k++)this.instance('foliage',new THREE.PlaneGeometry(1,1),this.foliage,cx,y,cz,size,size,1,a+k*Math.PI/3);
  }
 }
 streetLamp(x,z,rotation=0){if(!this.clearFurniture({x,z},.15))return;this.furniturePositions.push({x,z,kind:'lamp'});this.obstacle(x,z,.09,7.4);this.cube(this.mats.metal,x,3.7,z,.11,7.4,.11);const dx=Math.sin(rotation),dz=Math.cos(rotation);this.cube(this.mats.metal,x+dx*.6,7.1,z+dz*.6,.10,.1,1.3,rotation);this.cube(this.mats.lamp,x+dx*1.1,7.0,z+dz*1.1,.38,.08,.8,rotation);this.lampPositions.push({x:x+dx*1.1,y:6.8,z:z+dz*1.1});}
 bench(x,z,rotation){this.cube(this.mats.wood,x,.58,z,2,.11,.5,rotation);this.cube(this.mats.wood,x,.93,z-.20,2,.60,.09,rotation);for(const s of [-1,1])this.cube(this.mats.metal,x+s*.7,.27,z,.08,.52,.45,rotation);}
 monument(p){this.cube(this.mats.white,p.x,.2,p.z,5.2,.4,5.2);this.cube(this.mats.curb,p.x,2.1,p.z,1.5,3.7,1.5);this.cube(this.mats.white,p.x,4.1,p.z,2,.30,2);const g=new THREE.Group(),stone=this.mats.white;box(g,stone,0,5.35,0,.6,2,.45);const head=new THREE.Mesh(new THREE.SphereGeometry(.3,9,7),stone);head.position.set(0,6.57,0);g.add(head);box(g,stone,-.5,5.90,0,.21,1.15,.2,0,0,-.7);box(g,stone,.41,5.95,0,.2,1.1,.2,0,0,.5);g.position.set(p.x,0,p.z);this.scene.add(g);}
 landmark(b){createLandmark(this,b);}
 column(g,m,x,y,z,r,h){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r*.88,r,h,12),m);mesh.position.set(x,y,z);g.add(mesh);box(g,m,x,y-h/2,z,r*2.8,.5,r*2.8);box(g,m,x,y+h/2,z,r*2.8,.5,r*2.8);}
 arch(g,m,x,y,z,w,h){box(g,m,x,y-h*.1,z,w,h*.8,.12);const mesh=new THREE.Mesh(new THREE.CircleGeometry(w/2,18,0,Math.PI),m);mesh.position.set(x,y+h*.3,z+.08);g.add(mesh);}
 dome(g,m,x,y,z,r,h){const pts=[new THREE.Vector2(0,0),new THREE.Vector2(r,0),new THREE.Vector2(r*.98,h*.22),new THREE.Vector2(r*.75,h*.65),new THREE.Vector2(r*.24,h*.92),new THREE.Vector2(0,h)];const mesh=new THREE.Mesh(new THREE.LatheGeometry(pts,20),m);mesh.position.set(x,y,z);g.add(mesh);box(g,this.mats.metal,x,y+h+1,z,.15,3,.15);}
 cross(g,x,y,z){box(g,this.mats.metal,x,y,z,.14,2,.14);box(g,this.mats.metal,x,y+.3,z,1.1,.14,.14);}
 flag(g,x,y,z){const flag=new THREE.Group();for(let i=0;i<3;i++)box(flag,i===1?this.mats.white:this.mats.blue,1.3,-i*.43,0,2.4,.42,.035);flag.position.set(x,y,z);g.add(flag);}
 historicHouse(points){createHistoricHouse(this,points);}
 trafficSignal(x,z,node,id,vertical,rotation=0){this.signalNodes.add(node.id);
  this.obstacle(x,z,.13,4.4);this.furniturePositions.push({x,z,kind:'signal'});
  this.cube(this.mats.metal,x,2.2,z,.13,4.4,.13);
  const group=new THREE.Group();group.position.set(x,3.83,z);group.rotation.y=rotation;
  box(group,this.mats.dark,0,0,0,.38,1.15,.30);
  const bulbs=[];
  for(let i=0;i<3;i++){
   const material=new THREE.MeshBasicMaterial({color:[0xf16747,0xf1cf5d,0x8bd96c][i]});
   const mesh=new THREE.Mesh(new THREE.CircleGeometry(.108,16),material);
   mesh.position.set(0,.34-i*.34,.163);group.add(mesh);bulbs.push(mesh);
   box(group,this.mats.metal,0,.48-i*.34,.22,.32,.045,.25);
  }
  this.scene.add(group);this.signalMeshes.push({x:node.x,z:node.z,poleX:x,poleZ:z,id,bulbs,vertical});
 }
 flush(){for(const {material,geos} of this.batches.values()){const mesh=new THREE.Mesh(mergeGeometry(geos),material);mesh.castShadow=material!==this.mats.road&&material!==this.mats.paving&&material!==this.mats.grass;mesh.receiveShadow=true;this.scene.add(mesh);}this.batches.clear();for(const {geo,material,items} of this.instances.values()){const mesh=new THREE.InstancedMesh(geo,material,items.length);items.forEach((it,i)=>{mesh.setMatrixAt(i,it.matrix);if(it.color)mesh.setColorAt(i,it.color);});mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();this.scene.add(mesh);}this.instances.clear();}
 setTime(mode){const night=mode==='night';for(const mat of this.windows)mat.emissiveIntensity=night?.68:mode==='sunset'?.08:0;this.mats.lamp.emissiveIntensity=night?3:mode==='sunset'?.7:0;}
 updateSignals(time){for(const s of this.signalMeshes){const phase=time%28,green=s.vertical?phase<12:phase>=14&&phase<26,amber=s.vertical?phase>=12&&phase<14:phase>=26;for(let i=0;i<3;i++)s.bulbs[i].material.color.setHex(i===2?(green?0x81ef6a:0x243c28):i===1?(amber?0xffd152:0x4a4324):!green&&!amber?0xff5139:0x4a2525);}}
}
