import * as THREE from 'three';
import {project,polygonCenter,polygonArea,pointInPolygon,distance,randomSeed,SpatialHash,clamp,circlePolygon} from './core.js';
import {facadeAtlas,facadeVariant} from './facade-atlas.js';
import {plazaEnvelope} from './public-spaces.js';
import {StaticWorld} from './static-world.js';
import {box} from './actors.js';
import {buildGround} from './ground.js';
import {TreeSystem} from './trees.js';
import {StreetLamps} from './street-lamps.js';
import {Frontages} from './frontages.js';
import {buildParks} from './parks.js';
import {cityPlaces} from './city-places.js';
import {buildPlaceModels} from './place-models.js';
import {createLandmark,createHistoricHouse} from './landmarks.js';
import {roadClearance,junctionApproaches,cornerPositions} from './street-furniture.js';

import {surfaceTexture as texture,foliageMaterial} from './surfaces.js';
const tempMatrix=new THREE.Matrix4(),tempPos=new THREE.Vector3(),tempQuat=new THREE.Quaternion(),tempScale=new THREE.Vector3();
function mergeGeometry(geometries){let total=0;const gs=geometries.map(g=>g.index?g.toNonIndexed():g);for(const g of gs)total+=g.attributes.position.count;const out=new THREE.BufferGeometry();for(const [name,size] of [['position',3],['normal',3],['uv',2],...(gs.some(g=>g.attributes.facadeVariant)?[['facadeVariant',1]]:[])]){const arr=new Float32Array(total*size);let offset=0;for(const g of gs){const a=g.attributes[name];if(a)arr.set(a.array,offset);offset+=g.attributes.position.count*size;}out.setAttribute(name,new THREE.BufferAttribute(arr,size));}out.computeBoundingSphere();for(const g of gs)g.dispose();return out;}
export class City{
 constructor(scene,map,data,ground,infill){this.scene=scene;this.map=map;this.data=data;this.rng=randomSeed(926);this.colliders=new SpatialHash(28);this.batches=new Map();this.instances=new Map();this.windows=[];this.lights=[];this.signalMeshes=[];this.signalNodes=new Set();this.lampPositions=[];this.furniturePositions=[];this.landmarks=[];this.treeCount=0;this.genericCount=0;this.mats={
  road:new THREE.MeshStandardMaterial({map:texture('road'),roughness:.94,color:0x959d9e}),paving:new THREE.MeshStandardMaterial({map:texture('paving'),roughness:1,color:0xc6c7c2}),curb:new THREE.MeshStandardMaterial({color:0xbbb8a8,roughness:1}),yellow:new THREE.MeshStandardMaterial({color:0xdacb77,roughness:.9}),grass:new THREE.MeshStandardMaterial({map:texture('grass'),color:0xb3ba8e,roughness:1}),white:new THREE.MeshStandardMaterial({color:0xe5e1c8,roughness:.9}),roof:new THREE.MeshStandardMaterial({color:0x898a82,roughness:1}),trunk:new THREE.MeshStandardMaterial({color:0x686044,roughness:1}),leaf:new THREE.MeshStandardMaterial({color:0x718348,roughness:1,flatShading:false,side:THREE.DoubleSide}),metal:new THREE.MeshStandardMaterial({color:0x3e4744,metalness:.5,roughness:.6}),wood:new THREE.MeshStandardMaterial({color:0x956846,roughness:1}),dark:new THREE.MeshStandardMaterial({color:0x3f504f,roughness:.9}),lamp:new THREE.MeshStandardMaterial({color:0xf2e1aa,emissive:0xffd894,emissiveIntensity:.1}),blue:new THREE.MeshStandardMaterial({color:0x2d5668,roughness:.6})};
 for(const name of ['porphyry','granite','redtile'])this.mats[name]=new THREE.MeshStandardMaterial({map:texture(name),roughness:.96});
 this.foliage=foliageMaterial();const wall=facadeAtlas(Array.from({length:8},(_,i)=>texture('wall',i)),Array.from({length:8},(_,i)=>texture('emission',i)));this.wallMats=Array(8).fill(wall);this.windows.push(wall);
 this.plazaEnvelope=plazaEnvelope(map.parks.find(p=>p.id===83586371).points);this.ground=ground;this.infill=infill;this.trees=new TreeSystem(this);this.poles=new StreetLamps(this);this.frontages=new Frontages(this);this.build();}
 inside(p,margin=0){const b=this.map.bounds;return p.x>b.minX+margin&&p.x<b.maxX-margin&&p.z>b.minZ+margin&&p.z<b.maxZ-margin;}
 batch(geometry,material,x=0,z=0,range=Infinity){const key=material.uuid+':'+Math.floor(x/(range===Infinity?250:160))+','+Math.floor(z/(range===Infinity?250:160))+':'+range;if(!this.batches.has(key))this.batches.set(key,{material,range,geos:[]});this.batches.get(key).geos.push(geometry);}
 cube(material,x,y,z,w,h,d,rotation=0,range=Infinity){const g=new THREE.BoxGeometry(w,h,d);g.rotateY(rotation);g.translate(x,y,z);this.batch(g,material,x,z,range);}
 instance(type,geo,material,x,y,z,sx,sy,sz,rotation=0,color=null,tilt=0){const key=type+':'+Math.floor(x/160)+','+Math.floor(z/160);if(!this.instances.has(key))this.instances.set(key,{type,geo,material,items:[]});tempPos.set(x,y,z);tempQuat.setFromAxisAngle(new THREE.Vector3(0,1,0),rotation);if(tilt)tempQuat.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),tilt));tempScale.set(sx,sy,sz);tempMatrix.compose(tempPos,tempQuat,tempScale);const entry={matrix:tempMatrix.clone(),color};this.instances.get(key).items.push(entry);return entry;}
 polygon(points,y,material){if(points.length<3)return;const s=new THREE.Shape(points.map(p=>new THREE.Vector2(p.x,-p.z))),g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);g.translate(0,y,0);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++){uv.setXY(i,uv.getX(i)/8,uv.getY(i)/8);}const c=polygonCenter(points);this.batch(g,material,c.x,c.z);}
 build(){
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(10000,10000),new THREE.MeshStandardMaterial({color:0x96968a,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.14;ground.receiveShadow=true;this.scene.add(ground);
  buildGround(this,this.ground);
  for(const s of this.map.segments){if(!this.inside(polygonCenter([s.a,s.b]),-150))continue;const w=s.width;
   if(s.road.drive||s.road.tags.highway==='pedestrian'){
    const dx=(s.b.x-s.a.x)/s.len,dz=(s.b.z-s.a.z)/s.len;
    if(s.road.drive&&s.len>18&&s.road.tags.highway!=='living_street'){
     if(s.len>45){
     for(let t=22;t<s.len-16;t+=52){const side=t%104<52?1:-1,px=s.a.x+dx*t+dz*(w/2+1.5)*side,pz=s.a.z+dz*t-dx*(w/2+1.5)*side;this.streetLamp(px,pz,Math.atan2(dx,dz)+side*Math.PI/2);}}
    }
   }
  }
  buildParks(this);
  const places=cityPlaces(this.data);this.places=places;const replacedIds=new Set([108534317,...places.filter(p=>p.osmId).map(p=>p.osmId)]);
  buildPlaceModels(this,places);
  const landmarkIds=new Set([98347976,98348068,98715290]);
  for(const b of this.map.buildings){if(replacedIds.has(b.id))continue;const c=polygonCenter(b.points);if(!this.inside(c,-40)||polygonArea(b.points)<12)continue;if(landmarkIds.has(b.id)){this.landmark(b);continue;}this.building(b.points,b.tags,b.id,true);}
  const historic=this.data.elements.find(e=>e.id===87896967);if(historic){const points=historic.geometry.map(project);this.historicHouse(points);}
  // Pre-clipped lots fill missing OSM footprints without crossing roads or known open grounds.
  for(const parcel of this.infill.parcels){const points=parcel.points.map(([x,z])=>({x,z}));this.building(points,{height:parcel.height},parcel.id,false);this.genericCount++;}
  for(const s of this.map.drivable){
   if(s.len<35||!this.inside(polygonCenter([s.a,s.b]),20))continue;
   const dx=(s.b.x-s.a.x)/s.len,dz=(s.b.z-s.a.z)/s.len;
   for(let t=19;t<s.len-15;t+=37)for(const side of [-1,1]){
    const p={x:s.a.x+dx*t+dz*(s.width/2+1.45)*side,z:s.a.z+dz*t-dx*(s.width/2+1.45)*side};
    if(this.rng()<.7&&this.clearFurniture(p,.6))this.tree(p.x,p.z,4.8+this.rng()*2.6);
   }
  }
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

  this.flush();this.staticWorld=new StaticWorld(this.scene);this.stats={mappedBuildings:this.map.buildings.length,proceduralBuildings:this.genericCount,frontageBays:this.frontages.count,trees:this.treeCount,landmarks:this.landmarks.length,lamps:this.poles.records.length};
 }
 building(points,tags,id,mapped){
  const c=polygonCenter(points),rng=randomSeed(id),area=polygonArea(points);if(area>40000)return;
  const floors=parseFloat(tags['building:levels']);let height=parseFloat(tags.height)||(floors?floors*3.15:5.5+Math.floor(rng()*4)*3.1);if(!floors&&!tags.height&&rng()>.88&&area>180&&area<2500)height=24+rng()*22;height=clamp(height,3.2,90);
  const shape=new THREE.Shape(points.map(p=>new THREE.Vector2(p.x,-p.z)));
  const g=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,steps:1,UVGenerator:{generateTopUV:(_,v,a,b,c)=>[a,b,c].map(i=>new THREE.Vector2(v[i*3]/12,v[i*3+1]/12)),generateSideWallUV:(_,v,a,b,c,d)=>{const ids=[a,b,c,d],horizontal=Math.hypot(v[a*3]-v[b*3],v[a*3+1]-v[b*3+1]);return ids.map((i,j)=>new THREE.Vector2((j===0||j===3?0:horizontal)/12,v[i*3+2]/12));}}});const side=g.groups.find(group=>group.materialIndex===1),walls=new THREE.BufferGeometry();
  for(const name of ['position','normal','uv']){const a=g.attributes[name];walls.setAttribute(name,new THREE.BufferAttribute(a.array.slice(side.start*a.itemSize,(side.start+side.count)*a.itemSize),a.itemSize));}
  g.dispose();walls.rotateX(-Math.PI/2);walls.translate(0,.16,0);facadeVariant(walls,Math.floor(rng()*8));this.batch(walls,this.wallMats[0],c.x,c.z);this.polygon(points,height+.16,this.mats.roof);
  if(distance(c,{x:0,z:0})<550&&area<8000){
   for(let i=0;i<points.length;i++){
    const p=points[i],q=points[(i+1)%points.length],len=distance(p,q);if(len<1)continue;
    const rotation=Math.atan2(q.x-p.x,q.z-p.z),x=(p.x+q.x)/2,z=(p.z+q.z)/2;
    this.cube(this.mats.curb,x,.42,z,.23,.7,len,rotation,300);
    this.cube(this.mats.curb,x,height+.37,z,.35,.35,len+.08,rotation,300);
    if(height>8)this.cube(this.mats.curb,x,3.25,z,.25,.18,len,rotation,300);
   }
  }
  this.colliders.insert({points,height,mapped,id,kind:'building'},points);this.frontages.add(points,height,id);
  if(area>100&&area<2400&&[[-2,-1.5],[2,-1.5],[2,1.5],[-2,1.5]].every(([x,z])=>pointInPolygon({x:c.x+x,z:c.z+z},points))){this.cube(this.mats.curb,c.x,height+.42,c.z,4,.48,3,0,400);if(rng()>.45)this.instance('tank',new THREE.CylinderGeometry(1,1,1,10),this.mats.dark,c.x+1,height+1.15,c.z,1,1.25,1);}
 }
 clearFurniture(p,r=.2){return roadClearance(this.map,p)>=.65&&!this.colliders.near(p,1).some(b=>circlePolygon(p,r,b.points));}
 addStreetSigns(){let made=0;const seen=[];for(const node of this.map.graph.values()){if(distance(node,{x:0,z:0})>480||node.edges.length+node.in<3||seen.some(p=>distance(p,node)<35))continue;const names=[...new Set(this.map.drivable.filter(s=>s.ai===node.id||s.bi===node.id).map(s=>s.road.name))];if(names.length<2)continue;seen.push(node);const approaches=junctionApproaches(this.map,node);if(approaches.length<3)continue;const p=approaches.flatMap(a=>cornerPositions(this.map,node,a,approaches)).find(p=>this.clearFurniture(p,.35));if(!p)continue;const {x,z}=p;this.obstacle(x,z,.08,3.8);this.furniturePositions.push({x,z,kind:'sign'});this.cube(this.mats.metal,x,1.9,z,.09,3.8,.09);names.slice(0,2).forEach((name,i)=>{const c=document.createElement('canvas');c.width=384;c.height=64;const cx=c.getContext('2d');cx.fillStyle='#23444b';cx.fillRect(0,0,384,64);cx.strokeStyle='#a3b9b5';cx.lineWidth=3;cx.strokeRect(4,4,376,56);cx.fillStyle='#eef3df';cx.font='600 26px Arial';cx.textAlign='center';cx.fillText(name.replace(' de 1810','').replace(' de 1812','').replace(' de 1816','').toUpperCase(),192,42,360);const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(2.9,.49),new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide}));m.position.set(x,3.60-i*.53,z);m.rotation.y=i*Math.PI/2+.22;this.scene.add(m);});if(++made>42)break;}}
 palm(x,z,h){
  const tree=this.trees.register(x,z,h,true);this.treeCount++;
  tree.parts.push(this.instance('palm-trunk',new THREE.CylinderGeometry(.55,1,1,12),this.mats.trunk,x,h/2,z,.24,h,.24));
  if(!this.palmFronds){
   const verts=[];
   for(let i=0;i<10;i++){
    const a=i*Math.PI/5;
    const p=(t,side=0)=>{const r=t*3.9,y=Math.sin(t*Math.PI)*1.2-t*.9;return[Math.sin(a)*r+Math.cos(a)*side,y-Math.abs(side)*.26,Math.cos(a)*r-Math.sin(a)*side];};
    for(let j=0;j<18;j++){
     const t=j/18,t2=(j+1)/18;verts.push(...p(t,-.035),...p(t,.035),...p(t2,.018),...p(t,-.035),...p(t2,.018),...p(t2,-.018));
     if(j<2)continue;const span=(.4+Math.sin(t*Math.PI)*.6)*(1-t*.48);
     for(const side of [-1,1])verts.push(...p(t,0),...p(t+.075,span*.53*side),...p(t+.12,span*side),...p(t,0),...p(t+.12,span*side),...p(t+.035,0));
    }
   }
   this.palmFronds=new THREE.BufferGeometry();this.palmFronds.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));this.palmFronds.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(verts.length/3*2).fill(0),2));this.palmFronds.computeVertexNormals();
  }
  tree.parts.push(this.instance('palm-fronds',this.palmFronds,this.mats.leaf,x,h,z,1,1,1));
 }
 obstacle(x,z,r,height){const points=Array.from({length:8},(_,i)=>({x:x+Math.sin(i*Math.PI/4)*r,z:z+Math.cos(i*Math.PI/4)*r}));this.colliders.insert({points,height,kind:'prop'},points);}
 tree(x,z,height=6){

  const tree=this.trees.register(x,z,height);this.treeCount++;
  tree.parts.push(this.instance('trunk',new THREE.CylinderGeometry(.55,1,1,9),this.mats.trunk,x,height*.32,z,.25,height*.67,.25));
  for(let i=0;i<3;i++){
   const a=i*2.2,cx=x+Math.sin(a)*height*.20,cz=z+Math.cos(a)*height*.20,y=height*.72+(i%2)*height*.15,size=height*(.58+this.rng()*.15);
   for(let k=0;k<3;k++)tree.parts.push(this.instance('foliage',new THREE.PlaneGeometry(1,1),this.foliage,cx,y,cz,size,size,1,a+k*Math.PI/3));
   if(i<2){const cap=this.instance('foliage',new THREE.PlaneGeometry(1,1),this.foliage,x,height*.86,z,height*.78,height*.78,1,a,null,-Math.PI*.36);cap.canopyTop=true;tree.parts.push(cap);}
  }
 }
 streetLamp(x,z,rotation=0){if(!this.clearFurniture({x,z},.15))return;this.furniturePositions.push({x,z,kind:'lamp'});this.poles.add(x,z,rotation,pointInPolygon({x,z},this.plazaEnvelope));}
 bench(x,z,rotation){const add=(mat,u,y,v,w,h,d)=>this.cube(mat,x+Math.cos(rotation)*u+Math.sin(rotation)*v,y,z-Math.sin(rotation)*u+Math.cos(rotation)*v,w,h,d,rotation);for(const v of [-.18,0,.18])add(this.mats.wood,0,.58,v,2.0,.10,.14);for(const y of [.84,1.06])add(this.mats.wood,0,y,-.26,2,.15,.08);for(const u of [-.72,.72]){add(this.mats.metal,u,.30,0,.055,.56,.48);add(this.mats.metal,u,.81,-.28,.055,.69,.055);}}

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
  if(!this.signalMaterials)this.signalMaterials=Array.from({length:2},()=>Array.from({length:3},()=>new THREE.MeshBasicMaterial()));
  const groupIndex=vertical?1:0,materials=this.signalMaterials[groupIndex],nx=Math.sin(rotation),nz=Math.cos(rotation);
  this.cube(this.mats.dark,x,3.83,z,.38,1.15,.30,rotation,360);
  for(let i=0;i<3;i++){
   this.instance('signal-bulb-'+groupIndex+'-'+i,new THREE.CircleGeometry(.108,12),materials[i],x+nx*.163,4.17-i*.34,z+nz*.163,1,1,1,rotation);
   this.cube(this.mats.metal,x+nx*.22,4.31-i*.34,z+nz*.22,.32,.045,.25,rotation,360);
  }
  this.signalMeshes.push({x:node.x,z:node.z,poleX:x,poleZ:z,id,vertical});
 }

 flush(){for(const {material,range,geos} of this.batches.values()){const mesh=new THREE.Mesh(mergeGeometry(geos),material);mesh.name='city-batch';mesh.userData.drawDistance=range;mesh.castShadow=material!==this.mats.road&&material!==this.mats.paving&&material!==this.mats.grass;mesh.receiveShadow=true;this.scene.add(mesh);}this.batches.clear();for(const {type,geo,material,items} of this.instances.values()){const mesh=new THREE.InstancedMesh(geo,material,items.length);mesh.name='instances:'+type;mesh.userData.drawDistance=type.startsWith('lamp')||type.startsWith('signal')?360:type==='tank'?400:750;items.forEach((it,i)=>{it.mesh=mesh;it.index=i;mesh.setMatrixAt(i,it.matrix);if(it.color)mesh.setColorAt(i,it.color);});mesh.castShadow=!type.startsWith('signal-bulb')&&!type.endsWith('lens');mesh.receiveShadow=true;mesh.computeBoundingSphere();mesh.boundingSphere.radius+=15;this.scene.add(mesh);}this.instances.clear();}
 setTime(mode){const night=mode==='night';for(const mat of this.windows)mat.emissiveIntensity=night?.68:mode==='sunset'?.08:0;this.mats.lamp.emissiveIntensity=night?3:mode==='sunset'?.7:0;}
 updateSignals(time){
  const phase=time%28,state=phase<12?0:phase<14?1:phase<26?2:3;if(state===this.signalState)return;this.signalState=state;
  this.signalMaterials?.forEach((materials,vertical)=>{const green=vertical?state===0:state===2,amber=vertical?state===1:state===3;
   materials.forEach((m,i)=>m.color.setHex(i===2?(green?0x81ef6a:0x243c28):i===1?(amber?0xffd152:0x4a4324):!green&&!amber?0xff5139:0x4a2525));
  });
 }

}
