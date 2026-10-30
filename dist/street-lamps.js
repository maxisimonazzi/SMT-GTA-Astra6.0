import * as THREE from 'three';
import {sweptTreeImpact} from './tree-physics.js';
import {POLE_BREAK_SPEED,reboundVehicle} from './pole-physics.js';

export class StreetLamps {
 constructor(city){this.city=city;this.records=[];this.falling=new Set();this.brokenCount=0;
  this.stem=new THREE.CylinderGeometry(.055,.115,7.2,12);
  this.arm=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0,6.85,0),new THREE.Vector3(0,7.35,.2),new THREE.Vector3(0,7.45,.75),new THREE.Vector3(0,7.35,1.3)]),12,.05,7,false);
 }
 add(x,z,rotation,park=false){
  const city=this.city,dx=Math.sin(rotation),dz=Math.cos(rotation),radius=.12;
  const p={id:this.records.length,x,z,radius,parts:[],park,broken:false,breakSpeed:POLE_BREAK_SPEED};
  const points=Array.from({length:10},(_,i)=>({x:x+Math.sin(i*Math.PI/5)*radius,z:z+Math.cos(i*Math.PI/5)*radius}));
  p.collider={kind:'lamp',active:true,height:park?4.7:7.5,points,pole:p};city.colliders.insert(p.collider,points);
  if(park){
   p.parts.push(city.instance('lamp-park-stem',new THREE.CylinderGeometry(.045,.07,4.6,10),city.mats.metal,x,2.3,z,1,1,1));
   p.parts.push(city.instance('lamp-park-head',new THREE.BoxGeometry(.22,.10,.82),city.mats.metal,x+dx*.32,4.65,z+dz*.32,1,1,1,rotation));
   p.lens=city.instance('lamp-park-lens',new THREE.BoxGeometry(.17,.025,.67),city.mats.lamp,x+dx*.32,4.58,z+dz*.32,1,1,1,rotation);
   p.light={x:x+dx*.32,y:4.5,z:z+dz*.32,active:true};
  }else{
  p.parts.push(city.instance('lamp-stem',this.stem,city.mats.metal,x,3.6,z,1,1,1,rotation));
  p.parts.push(city.instance('lamp-arm',this.arm,city.mats.metal,x,0,z,1,1,1,rotation));
  p.parts.push(city.instance('lamp-head',new THREE.BoxGeometry(.42,.16,.88),city.mats.metal,x+dx*1.35,7.28,z+dz*1.35,1,1,1,rotation));
  p.lens=city.instance('lamp-lens',new THREE.BoxGeometry(.35,.03,.70),city.mats.lamp,x+dx*1.35,7.185,z+dz*1.35,1,1,1,rotation);
  city.instance('lamp-base',new THREE.CylinderGeometry(.19,.23,.21,12),city.mats.curb,x,.12,z,1,1,1);
  p.light={x:x+dx*1.35,y:7,z:z+dz*1.35,active:true};}
  city.lampPositions.push(p.light);this.records.push(p);return p;
 }
 hitVehicle(before,car){
  const middle={x:(before.x+car.x)/2,z:(before.z+car.z)/2},radius=4+Math.hypot(car.x-before.x,car.z-before.z);
  let strongest=0,broken=0,bounced=false;
  const contacts=this.city.colliders.near(middle,radius).filter(c=>c.kind==='lamp').map(c=>({p:c.pole,hit:sweptTreeImpact(c.pole,before,car)})).filter(c=>c.hit&&c.hit.speed>.02).sort((a,b)=>a.hit.t-b.hit.t);
  for(const {p,hit} of contacts){
   strongest=Math.max(strongest,hit.speed);
   if(hit.speed>=p.breakSpeed){
    p.broken=true;p.collider.active=false;p.light.active=false;p.age=0;p.axis=new THREE.Vector3(hit.dz,0,-hit.dx);this.falling.add(p);this.brokenCount++;broken++;
    p.lens.mesh.setMatrixAt(p.lens.index,new THREE.Matrix4().makeScale(0,0,0));p.lens.mesh.instanceMatrix.needsUpdate=true;
   }else{bounced=reboundVehicle(car,before,hit);break;}
  }
  return {impact:strongest,broken,bounced};
 }
 update(dt){
  const touched=new Set(),pivot=new THREE.Matrix4(),rotation=new THREE.Matrix4(),matrix=new THREE.Matrix4();
  for(const p of this.falling){
   p.age+=dt;const t=Math.min(1,p.age/1.12),angle=t<1?(Math.PI/2-.018)*t*t:Math.PI/2-.018-Math.abs(Math.sin((p.age-1.12)*16))*.08*Math.exp(-(p.age-1.12)*5);
   rotation.makeRotationAxis(p.axis,angle);pivot.makeTranslation(p.x,.14,p.z).multiply(rotation).multiply(new THREE.Matrix4().makeTranslation(-p.x,-.14,-p.z));
   for(const part of p.parts){matrix.copy(pivot).multiply(part.matrix);part.mesh.setMatrixAt(part.index,matrix);touched.add(part.mesh);}if(p.age>2.4)this.falling.delete(p);
  }
  for(const mesh of touched)mesh.instanceMatrix.needsUpdate=true;
 }
}
