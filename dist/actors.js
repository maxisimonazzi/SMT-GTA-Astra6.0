import * as THREE from 'three';
import {sedanShell,roundedRoof,licensePlate} from './vehicle-detail.js';
const mat=(color,opts={})=>new THREE.MeshStandardMaterial({color,roughness:.65,...opts});
const tire=mat(0x171c1c),rim=mat(0xadb5b3,{metalness:.65,roughness:.3}),glass=mat(0x506670,{metalness:.42,roughness:.19,envMapIntensity:1.5}),trim=mat(0x262c2c),lamp=mat(0xf2e4b3,{emissive:0xffe8ad,emissiveIntensity:.7}),red=mat(0xac2721,{emissive:0xc42111,emissiveIntensity:.35});
const boxGeo=new THREE.BoxGeometry(1,1,1),wheelGeo=new THREE.CylinderGeometry(.36,.36,.22,28);
export function box(parent,material,x,y,z,w,h,d,rx=0,ry=0,rz=0){const m=new THREE.Mesh(boxGeo,material);m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,ry,rz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
export function makeCar(color=0xe9e5d3,taxi=false,bus=false){
 const car=new THREE.Group(),paint=new THREE.MeshPhysicalMaterial({color,metalness:.35,roughness:.27,clearcoat:.7,clearcoatRoughness:.24}),body=new THREE.Group();car.add(body);
 const length=bus?8.2:4.45,width=bus?2.35:1.87;
 if(bus)box(body,paint,0,.7,0,width,.74,length);else body.add(sedanShell(paint));box(body,trim,0,.31,0,width*.91,.18,length*.93);
 if(bus){box(body,paint,0,1.77,-.2,width,1.45,7.55);box(body,glass,0,2.04,.2,width+.025,.75,6.7);box(body,paint,0,2.5,-.2,width+.05,.17,7.6);for(let z=-3;z<3.6;z+=1.1)box(body,paint,0,2.04,z,width+.04,.8,.1);}
 else{const cabinGeo=new THREE.BufferGeometry();const p=[[-.84,1.02,1.12],[.84,1.02,1.12],[-.75,1.6,.60],[.75,1.6,.60],[-.84,1.02,-1.38],[.84,1.02,-1.38],[-.75,1.6,-1.05],[.75,1.6,-1.05]],faces=[[0,1,2],[2,1,3],[4,6,5],[5,6,7],[0,2,4],[4,2,6],[1,5,3],[3,5,7],[2,3,6],[6,3,7]],verts=faces.flatMap(f=>f.flatMap(i=>p[i]));cabinGeo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));cabinGeo.computeVertexNormals();const cabin=new THREE.Mesh(cabinGeo,glass);cabin.castShadow=true;body.add(cabin);body.add(roundedRoof(paint));box(body,paint,0,1.012,1.46,1.69,.04,1.28,.045);box(body,paint,0,1.035,-1.70,1.70,.035,.92,-.025);for(const side of [-1,1]){box(body,paint,side*.827,1.30,-.18,.065,.65,.11);box(body,paint,side*.795,1.30,.88,.07,.79,.075,-.70);box(body,paint,side*.795,1.30,-1.22,.07,.70,.075,.45);box(body,glass,side*1.02,1.22,.67,.25,.15,.28);box(body,trim,side*.941,.85,-.40,.025,.045,.30);}}
 box(body,trim,0,.48,length/2+.02,width*.93,.18,.13);box(body,trim,0,.48,-length/2-.02,width*.93,.17,.13);box(body,trim,0,.78,length/2+.018,.75,.23,.03);box(body,rim,0,.79,length/2+.04,.67,.035,.04);
 for(const s of [-1,1])box(body,lamp,s*(width/2-.25),.8,length/2+.03,.4,.2,.06);
 const tailMat=red.clone();for(const s of [-1,1])box(body,tailMat,s*(width/2-.23),.8,-length/2-.03,.4,.19,.07);
 box(body,mat(0xf2efdd),0,.55,-length/2-.041,.40,.12,.02);box(body,mat(0xdce6db),0,.56,length/2+.093,.42,.12,.02);
 if(taxi){const plate=licensePlate();for(const side of [-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(.48,.15),plate);p.position.set(0,.60,side*(length/2+.10));p.rotation.y=side<0?Math.PI:0;body.add(p);}}
 const wheels=[];for(const x of [-1,1])for(const z of [-1,1]){const pivot=new THREE.Group();pivot.position.set(x*(width/2-.05),.39,z*(bus?2.8:1.38));car.add(pivot);const w=new THREE.Mesh(wheelGeo,tire);w.rotation.z=Math.PI/2;w.castShadow=true;pivot.add(w);const disk=new THREE.Mesh(new THREE.CylinderGeometry(.235,.235,.23,20),rim);disk.rotation.z=Math.PI/2;pivot.add(disk);wheels.push({pivot,w,disk,front:z===1});}
 if(taxi){box(body,mat(0xf1d957,{emissive:0xf1d957,emissiveIntensity:.2}),0,1.78,-.10,.55,.21,.3);const c=document.createElement('canvas');c.width=128;c.height=64;const cx=c.getContext('2d');cx.fillStyle='#edd95f';cx.fillRect(0,0,128,64);cx.fillStyle='#222b28';cx.font='bold 40px Arial';cx.textAlign='center';cx.fillText('TAXI',64,48);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const sign=new THREE.Mesh(new THREE.PlaneGeometry(.52,.20),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}));sign.position.set(0,1.78,.06);body.add(sign);}
 car.userData={body,wheels,tailMat,length,width};return car;
}
export function animateCar(mesh,state,dt){mesh.position.set(state.x,state.y||.02,state.z);mesh.rotation.y=state.heading;const {body,wheels,tailMat}=mesh.userData;body.rotation.z=THREE.MathUtils.lerp(body.rotation.z,-state.steer*state.speed*.007,Math.min(1,dt*5));body.rotation.x=THREE.MathUtils.lerp(body.rotation.x,state.braking?.035:Math.abs(state.speed)>.1?-.009:0,Math.min(1,dt*4));for(const w of wheels){w.pivot.rotation.y=w.front?state.steer:0;w.w.rotation.x+=state.speed*dt/.36;w.disk.rotation.x=w.w.rotation.x;}tailMat.emissiveIntensity=state.braking?2.5:.35;}
export function makePerson(seed=0){
 const group=new THREE.Group(),colors=[0x4f7585,0xe1cab0,0xb14836,0x58745b,0xd8d8cb,0x53668e,0xcba450],shirt=mat(colors[seed%colors.length]),pants=mat([0x27383f,0x484747,0x2b3d58][seed%3]),skin=mat([0xc89470,0xdfb58e,0x9a684e,0xbd8963][seed%4]);
 box(group,shirt,0,1.14,0,.43,.55,.26);box(group,skin,0,1.64,0,.26,.29,.26);box(group,mat(0x2a2523),0,1.79,-.015,.28,.10,.27);
 const limbs=[];for(const s of [-1,1]){const leg=new THREE.Group();leg.position.set(s*.12,.87,0);group.add(leg);box(leg,pants,0,-.37,0,.16,.73,.19);box(leg,tire,0,-.73,.035,.18,.12,.31);const arm=new THREE.Group();arm.position.set(s*.28,1.4,0);group.add(arm);box(arm,shirt,0,-.16,0,.15,.34,.19);box(arm,skin,0,-.43,0,.12,.24,.14);limbs.push(leg,arm);}
 group.userData={limbs,seed};return group;
}
export function animatePerson(mesh,t,speed,heading){mesh.rotation.y=heading;const swing=Math.sin(t*8+mesh.userData.seed)*Math.min(.65,speed*.37);mesh.userData.limbs.forEach((l,i)=>l.rotation.x=swing*(i<2?1:-1)*(i%2?-1:1));}
