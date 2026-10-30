import * as THREE from 'three';
import {batchRigidBody} from './mesh-batching.js';

// Original simplified geometry, interpreted from the reference photographs below.
// Dimensions and sculptural details are approximate, not a measured survey.
// The caller supplies the cartographic position; this module never invents one.
const REFERENCES={
 leones:'https://www.lagaceta.com.ar/nota/900056/actualidad/fuente-remozada-regreso-plaza-independencia.html',
 alberdi:'https://www.argentina.gob.ar/node/412527',
 alberdiCover:'https://historiasconpueblos.blogspot.com/2018/06/monumento-juan-bautista-alberdi-ano.html',
 yrigoyen:'https://commons.wikimedia.org/wiki/File:Plaza_Irigoyen,_San_Miguel_de_Tucum%C3%A1n.JPG'
};
const materials={
 iron:new THREE.MeshStandardMaterial({color:0x303936,roughness:.62,metalness:.46}),
 stone:new THREE.MeshStandardMaterial({color:0xb4afa2,roughness:.96}),
 marble:new THREE.MeshStandardMaterial({color:0xd8d5c6,roughness:.88}),
 onyx:new THREE.MeshStandardMaterial({color:0xa7aa7b,roughness:.56}),
 canopy:new THREE.MeshStandardMaterial({color:0xacc0be,roughness:.38,metalness:.12,transparent:true,opacity:.24,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true})
};
const up=new THREE.Vector3(0,1,0);
function mesh(g,geo,material,x=0,y=0,z=0,sx=1,sy=1,sz=1){
 const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=material!==materials.canopy;m.receiveShadow=true;g.add(m);return m;
}
function box(g,mat,x,y,z,w,h,d){return mesh(g,new THREE.BoxGeometry(w,h,d),mat,x,y,z);}
function oval(g,mat,x,y,z,sx,sy,sz,segments=12){return mesh(g,new THREE.SphereGeometry(1,segments,segments<=6?4:8),mat,x,y,z,sx,sy,sz);}
function cylinder(g,mat,x,y,z,rt,rb,h,sides=16){return mesh(g,new THREE.CylinderGeometry(rt,rb,h,sides),mat,x,y,z);}
function rod(g,mat,a,b,r=.055,sides=7){
 const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),v=q.clone().sub(p);
 const m=mesh(g,new THREE.CylinderGeometry(r,r,v.length(),sides),mat);m.position.copy(p.add(q).multiplyScalar(.5));m.quaternion.setFromUnitVectors(up,v.normalize());return m;
}
function lathe(g,mat,profile,segments=36){return mesh(g,new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),segments),mat);}
function ring(g,mat,r,t,y,segments=32){const m=mesh(g,new THREE.TorusGeometry(r,t,6,segments),mat,0,y,0);m.rotation.x=Math.PI/2;return m;}
function drape(g,mat,x,y,z,height,radius){
 const geo=new THREE.LatheGeometry([[radius,0],[radius*.84,height*.20],[radius*.72,height*.53],[radius*.49,height*.81],[radius*.52,height]].map(([r,h])=>new THREE.Vector2(r,h)),18);
 const p=geo.attributes.position;
 for(let i=0;i<p.count;i++){
  const a=Math.atan2(p.getZ(i),p.getX(i)),f=1+.075*Math.sin(a*10+p.getY(i)*1.3);
  p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f*.76);
 }
 geo.computeVertexNormals();return mesh(g,geo,mat,x,y,z);
}
function groupAt(name,p){const g=new THREE.Group();g.name='park:'+name;g.position.set(p.x,0,p.z);g.rotation.y=p.rotation??0;g.userData.approximateDimensions=true;return g;}
function finish(city,g,reference){
 const geometries=new Set();g.traverse(o=>{if(o.isMesh)geometries.add(o.geometry);});
 batchRigidBody(g,true);for(const geo of geometries)geo.dispose();
 g.userData.reference=reference;g.userData.drawMeshes=g.children.filter(o=>o.isMesh).length;
 city.scene.add(g);return g;
}
function worldPoint(g,x,z){const a=g.rotation.y;return{x:g.position.x+x*Math.cos(a)+z*Math.sin(a),z:g.position.z-x*Math.sin(a)+z*Math.cos(a)};}

// The existing pool and water stay in parks.js. This adds the cast-iron centre.
// Restoration photos show six lion-mask panels, not full lions around the pool.
export function addLionFountain(city,p,r=5){
 const g=groupAt('fuente-leones',p),iron=materials.iron,stone=materials.stone;
 const scale=Math.min(1,Math.max(.55,r/4.4));g.scale.setScalar(scale);
 cylinder(g,stone,0,.35,0,1.12,1.20,.70,6);
 cylinder(g,iron,0,.91,0,1.02,1.04,.42,6);cylinder(g,iron,0,1.18,0,1.05,1.12,.12,6);
 cylinder(g,iron,0,1.72,0,.94,.94,1.0,6);cylinder(g,iron,0,2.25,0,1.04,.97,.12,6);
 for(let i=0;i<6;i++){
  const a=(i+.5)*Math.PI/3,head=new THREE.Group();head.position.set(Math.sin(a)*.82,1.72,Math.cos(a)*.82);head.rotation.y=a;g.add(head);
  mesh(head,new THREE.TorusGeometry(.34,.027,5,20),iron,0,0,.025,1,1.32,1);
  oval(head,iron,0,0,.075,.27,.33,.075);
  // A shallow mane and muzzle make the masks legible without large sculptures.
  for(let j=0;j<10;j++){const b=j*Math.PI/5;oval(head,iron,Math.sin(b)*.205,Math.cos(b)*.26,.115,.075,.095,.055,6);}
  oval(head,iron,0,.015,.17,.18,.21,.11);oval(head,iron,-.07,-.055,.25,.085,.065,.08,8);oval(head,iron,.07,-.055,.25,.085,.065,.08,8);
  oval(head,iron,0,-.015,.295,.055,.04,.033,8);
  for(const side of [-1,1]){oval(head,iron,side*.145,.16,.14,.06,.07,.045,8);rod(head,iron,[side*.035,.09,.265],[side*.13,.085,.235],.022,5);}
 }
 // Large lower cup, narrow stem with three curved dolphin-like ornaments, upper cup.
 lathe(g,iron,[[.55,2.30],[.62,2.42],[1.18,2.52],[1.65,2.70],[1.73,2.83],[1.75,2.89],[1.67,2.92],[1.57,2.79],[.68,2.61],[.28,2.59]]);
 ring(g,iron,1.71,.055,2.88,40);
 lathe(g,iron,[[.38,2.60],[.26,2.93],[.21,3.29],[.26,3.65],[.36,3.83]]);
 for(let i=0;i<3;i++){
  const a=i*Math.PI*2/3,points=[[.20,2.94],[.44,3.14],[.45,3.46],[.24,3.69]].map(([d,y])=>new THREE.Vector3(Math.sin(a)*d,y,Math.cos(a)*d));
  mesh(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),9,.085,6,false),iron);
  oval(g,iron,Math.sin(a)*.41,3.14,Math.cos(a)*.41,.13,.16,.12,8);
 }
 lathe(g,iron,[[.24,3.72],[.36,3.85],[.73,3.96],[.87,4.07],[.88,4.14],[.80,4.18],[.40,4.02],[.17,3.97]],32);
 ring(g,iron,.85,.037,4.14,32);cylinder(g,iron,0,4.44,0,.07,.11,.65,10);
 // Small paired figures in the finial; anatomy is intentionally only suggested.
 for(const side of [-1,1]){
  oval(g,iron,side*.12,4.52,0,.115,.24,.105,10);oval(g,iron,side*.13,4.83,.02,.105,.12,.10,10);
  rod(g,iron,[side*.18,4.64,.02],[0,4.69,.11],.043);rod(g,iron,[side*.12,4.35,0],[side*.19,4.16,.07],.05);
 }
 cylinder(g,iron,0,5.03,0,.035,.055,.34,8);
 city.obstacle(p.x,p.z,1.2*scale,5.2*scale);
 return finish(city,g,REFERENCES.leones);
}

function standingFigure(g,mat,y,height,{folded=false}={}){
 const s=height/2.35,figure=new THREE.Group();figure.position.y=y;figure.scale.setScalar(s);g.add(figure);
 for(const side of [-1,1]){
  cylinder(figure,mat,side*.13,.63,0,.135,.105,1.15,10);oval(figure,mat,side*.13,.08,.09,.12,.09,.22,10);
 }
 const torso=drape(figure,mat,0,1.05,0,.80,.33);torso.rotation.y=.04;
 oval(figure,mat,0,1.66,0,.39,.20,.22);cylinder(figure,mat,0,1.93,0,.085,.10,.18,10);oval(figure,mat,0,2.16,.01,.165,.23,.17);
 oval(figure,mat,0,2.25,-.065,.174,.15,.14,10);oval(figure,mat,0,2.16,.17,.04,.045,.055,8);
 if(folded){
  rod(figure,mat,[-.32,1.72,0],[-.34,1.40,.20],.10);rod(figure,mat,[-.34,1.40,.20],[.20,1.61,.27],.09);
  rod(figure,mat,[.32,1.72,0],[.34,1.48,.20],.10);rod(figure,mat,[.34,1.48,.20],[-.20,1.72,.25],.09);
 }else for(const side of [-1,1])rod(figure,mat,[side*.32,1.72,0],[side*.36,1.07,.08],.09);
 return figure;
}

export function addAlberdiMemorial(city,p){
 const g=groupAt('alberdi',p),marble=materials.marble,iron=materials.iron;
 // Lower stepped base and scroll-like shoulders, then the onyx-faced pedestal.
 for(const [y,rt,rb,h] of [[.18,3.2,3.35,.34],[.43,2.9,3.15,.16],[.73,2.6,2.85,.42],[1.02,2.46,2.65,.16]]){
  const step=cylinder(g,marble,0,y,0,rt,rb,h,32);step.scale.z=.77;
 }
 box(g,marble,0,1.28,0,3.50,.38,2.55);box(g,marble,0,2.56,0,1.65,2.25,1.40);
 for(const [y,w,h] of [[1.53,2.05,.16],[3.62,1.94,.18],[3.81,2.20,.20],[3.98,2.06,.12]])box(g,marble,0,y,0,w,h,w*.83);
 box(g,materials.onyx,0,2.64,.711,.90,1.20,.028);
 for(const side of [-1,1]){
  const scroll=mesh(g,new THREE.TorusGeometry(.30,.11,6,20),marble,side*.91,1.92,.18);scroll.rotation.y=Math.PI/2;
  oval(g,marble,side*.83,2.08,0,.31,.52,.57);
 }
 standingFigure(g,marble,4.05,2.50,{folded:true});
 // Republic: full-length drapery, raised arm toward Alberdi and an open book.
 drape(g,marble,1.14,1.14,.45,1.83,.54);oval(g,marble,1.02,3.00,.38,.30,.37,.22);oval(g,marble,1.04,3.58,.37,.205,.25,.20);
 rod(g,marble,[.83,3.18,.35],[.52,3.65,.12],.11);rod(g,marble,[.52,3.65,.12],[.38,4.15,.10],.085);
 rod(g,marble,[1.20,3.12,.56],[1.07,2.80,1.00],.11);rod(g,marble,[1.07,2.80,1.00],[.60,2.96,1.03],.09);
 const book=box(g,marble,.61,3.04,1.01,.62,.06,.43);book.rotation.z=.18;book.rotation.x=-.42;
 // Seated Music at the back: a low draped silhouette and a small lyre.
 drape(g,marble,-.49,1.12,-1.06,1.22,.48);oval(g,marble,-.55,2.49,-1.03,.28,.43,.21);oval(g,marble,-.55,3.11,-1.02,.18,.22,.18);
 for(const side of [-1,1])rod(g,marble,[-.14+side*.17,1.81,-1.33],[-.14+side*.22,2.50,-1.33],.045);
 rod(g,marble,[-.36,2.50,-1.33],[.08,2.50,-1.33],.045);
 for(let i=0;i<4;i++)rod(g,marble,[-.29+i*.10,1.91,-1.33],[-.29+i*.10,2.47,-1.33],.012,4);
 // Kneeling putto, offset from the central block as in the official photograph.
 oval(g,marble,-1.26,1.75,.75,.25,.36,.20);oval(g,marble,-1.27,2.26,.76,.18,.21,.17);
 rod(g,marble,[-1.41,1.57,.75],[-1.59,1.23,.91],.12);rod(g,marble,[-1.59,1.23,.91],[-1.35,1.16,1.03],.10);
 rod(g,marble,[-1.07,1.57,.75],[-.97,1.22,.99],.12);rod(g,marble,[-1.47,1.98,.73],[-1.03,1.82,1.03],.075);
 oval(g,marble,-1.57,1.99,.65,.27,.36,.055);oval(g,marble,-.97,1.99,.65,.25,.34,.055);
 // Protective octagonal steel-and-glass shelter. One transparent roof mesh,
 // depthWrite off, and one merged frame; no overlapping transparent layers.
 const coverR=4.75,eave=6.70,peak=8.30,roof=[];
 for(let i=0;i<8;i++){
  const a=Math.PI/8+i*Math.PI/4,b=a+Math.PI/4,x=Math.sin(a)*coverR,z=Math.cos(a)*coverR,xx=Math.sin(b)*coverR,zz=Math.cos(b)*coverR;
  rod(g,iron,[x,.15,z],[x,eave,z],.085,8);rod(g,iron,[x,eave,z],[xx,eave,zz],.08,8);rod(g,iron,[x,eave,z],[0,peak,0],.065,7);
  roof.push(x,eave,z,xx,eave,zz,0,peak,0);
  const q=worldPoint(g,x,z);city.obstacle(q.x,q.z,.16,eave);
  // Low perimeter railing, kept clear of the walkway outside the shelter.
  rod(g,iron,[x,.30,z],[xx,.30,zz],.035,5);rod(g,iron,[x,1.12,z],[xx,1.12,zz],.035,5);
  for(let j=0;j<7;j++){const t=(j+.5)/7;rod(g,iron,[x+(xx-x)*t,.28,z+(zz-z)*t],[x+(xx-x)*t,1.24,z+(zz-z)*t],.018,5);}
 }
 const roofGeo=new THREE.BufferGeometry();roofGeo.setAttribute('position',new THREE.Float32BufferAttribute(roof,3));roofGeo.computeVertexNormals();mesh(g,roofGeo,materials.canopy);
 city.obstacle(p.x,p.z,coverR,1.25);
 return finish(city,g,[REFERENCES.alberdi,REFERENCES.alberdiCover]);
}

export function addYrigoyenMemorial(city,p){
 const g=groupAt('yrigoyen',p),stone=materials.stone,marble=materials.marble;
 // Reference is the 2012 view toward Tribunales: a standing figure on a narrow
 // shaft, above a broad stair, not the generic bronze bust used elsewhere.
 for(let i=0;i<5;i++)box(g,stone,0,.13+i*.21,.30,5.3-i*.44,.24,4.2-i*.42);
 box(g,stone,0,1.29,-.10,2.90,.48,2.05);box(g,stone,0,1.87,-.10,1.12,.70,1.02);
 box(g,stone,0,2.25,-.10,1.25,.14,1.15);
 const figure=standingFigure(g,marble,2.34,2.55,{folded:true});figure.position.z=-.10;
 const steps=[[-2.65,-1.8],[2.65,-1.8],[2.65,2.4],[-2.65,2.4]].map(([x,z])=>worldPoint(g,x,z));
 city.colliders.insert({points:steps,height:2.35,kind:'prop'},steps);
 return finish(city,g,REFERENCES.yrigoyen);
}
