import * as THREE from 'three';
import {facadeAtlas,facadeVariant} from './facade-atlas.js';
import {pointInPolygon,randomSeed} from './core.js';

// Generic ground-floor bays. These do not represent specific real businesses.
function facadeTexture(index){
 const c=document.createElement('canvas');c.width=768;c.height=512;
 const ctx=c.getContext('2d'),rng=randomSeed(85130+index);
 const plaster=['#d7cdb7','#b2b8b2','#c7b79f','#b4a094','#d8d3c5','#99a6a5','#cabda9','#b4b7b0'][index];
 ctx.fillStyle=plaster;ctx.fillRect(0,0,768,512);
 for(let i=0;i<28000;i++){ctx.fillStyle=rng()>.5?'#ffffff13':'#3132250e';ctx.fillRect(rng()*768,rng()*512,1+rng()*2,1+rng()*3);}
 ctx.fillStyle='#3c3f3c';ctx.fillRect(0,470,768,42);
 const shop=index%3!==1;
 if(shop){
  ctx.fillStyle='#323d40';ctx.fillRect(39,124,690,348);
  const glass=ctx.createLinearGradient(0,125,0,465);glass.addColorStop(0,'#283c46');glass.addColorStop(.48,'#6d858a');glass.addColorStop(.51,'#596c6c');glass.addColorStop(1,'#344543');ctx.fillStyle=glass;ctx.fillRect(51,138,663,323);
  if(index===2||index===5){ctx.fillStyle='#89918a';ctx.fillRect(51,138,440,323);for(let y=143;y<460;y+=9){ctx.fillStyle='#5b655e';ctx.fillRect(51,y,440,2);ctx.fillStyle='#b7bcb0';ctx.fillRect(51,y+2,440,1);}}
  else{
   ctx.fillStyle='#bdd0cc28';ctx.beginPath();ctx.moveTo(75,144);ctx.lineTo(201,144);ctx.lineTo(480,449);ctx.lineTo(345,449);ctx.fill();
   ctx.fillStyle='#101b1c55';ctx.fillRect(60,387,420,65);
   for(let k=0;k<9;k++){ctx.fillStyle=['#a28d62','#797e6f','#adb0a1'][k%3];ctx.fillRect(80+k*43,365-rng()*14,23,32+rng()*15);}
  }
  ctx.fillStyle='#c1c7bd';for(const x of [48,277,490,710])ctx.fillRect(x,133,6,334);
  ctx.fillRect(493,270,217,6);ctx.fillStyle='#d7d4c2';ctx.fillRect(509,298,5,51);
  ctx.fillStyle=['#465e5b','#5b6061','#795b47','#626a61'][index%4];ctx.fillRect(32,51,704,57);
  ctx.fillStyle='#e0ded533';ctx.fillRect(45,63,678,3);ctx.fillStyle='#171e2233';ctx.fillRect(30,109,710,11);
 }else{
  ctx.fillStyle='#595d59';ctx.fillRect(73,153,328,242);ctx.fillStyle='#263e44';ctx.fillRect(84,164,306,218);
  ctx.fillStyle='#c0c3b3';ctx.fillRect(232,164,7,218);ctx.fillRect(84,269,306,6);
  for(let x=98;x<390;x+=33){ctx.fillStyle='#353e3c';ctx.fillRect(x,161,4,226);}
  ctx.fillStyle='#c8c3b0';ctx.fillRect(65,397,345,9);ctx.fillStyle='#4e5551';ctx.fillRect(466,112,228,360);ctx.fillStyle=index===1?'#69634f':'#465f61';ctx.fillRect(479,122,202,340);
  ctx.strokeStyle='#212a2860';ctx.lineWidth=4;for(const y of [149,277])ctx.strokeRect(494,y,172,99);
  ctx.fillStyle='#c4b784';ctx.fillRect(652,288,4,28);
 }
 ctx.fillStyle='#ede7d080';ctx.fillRect(0,0,768,9);ctx.fillStyle='#2f362b30';ctx.fillRect(0,11,768,7);
 const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=8;return texture;
}

export class Frontages{
 constructor(city){
  this.city=city;this.count=0;
  this.materials=Array(8).fill(facadeAtlas(Array.from({length:8},(_,i)=>facadeTexture(i))));
  this.canopies=[0x52675f,0x84694e,0x536975,0x8f8c76].map(color=>new THREE.MeshStandardMaterial({color,roughness:.95}));
 }
 add(points,height,id){
  const city=this.city,rng=randomSeed(id+780);
  for(let i=0;i<points.length;i++){
   const p=points[i],q=points[(i+1)%points.length],dx=q.x-p.x,dz=q.z-p.z,len=Math.hypot(dx,dz);if(len<4)continue;
   const mid={x:(p.x+q.x)/2,z:(p.z+q.z)/2},near=city.map.nearRoad(mid,false);if(near.distance>near.seg.width/2+8)continue;
   let nx=dz/len,nz=-dx/len;if(pointInPolygon({x:mid.x+nx*.2,z:mid.z+nz*.2},points)){nx=-nx;nz=-nz;}
   if((near.x-mid.x)*nx+(near.z-mid.z)*nz<1)continue;
   const rotation=Math.atan2(nx,nz),bays=Math.max(1,Math.floor(len/4.8)),bayWidth=len/bays,h=Math.min(3.45,height-.3),variant=Math.floor(rng()*8),hasCanopy=rng()<.35;
   for(let k=0;k<bays;k++){
    const t=(k+.5)/bays,x=p.x+dx*t+nx*.135,z=p.z+dz*t+nz*.135;
    const geo=new THREE.PlaneGeometry(bayWidth-.07,h);geo.rotateY(rotation);geo.translate(x,h/2+.17,z);facadeVariant(geo,(variant+k%2)%8);city.batch(geo,this.materials[0],x,z,300);
    city.cube(city.mats.curb,x,h+.23,z,bayWidth+.02,.18,.38,rotation,300);
    if(hasCanopy){city.cube(this.canopies[variant%4],x+nx*.48,h+.1,z+nz*.48,bayWidth-.13,.15,1.12,rotation,300);city.cube(this.canopies[variant%4],x+nx*1.02,h-.08,z+nz*1.02,bayWidth-.13,.28,.055,rotation,300);}
    this.count++;
   }
   for(let k=0;k<=bays;k++){const t=k/bays;city.cube(city.mats.curb,p.x+dx*t+nx*.17,h/2+.17,p.z+dz*t+nz*.17,.12,h,.21,rotation,300);}
  }
 }
}
