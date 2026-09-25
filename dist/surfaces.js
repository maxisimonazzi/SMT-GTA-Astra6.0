import * as THREE from 'three';
import {randomSeed} from './core.js';

// Original procedural surface textures. These are generic infill, not surveyed facades.
export function surfaceTexture(kind,index=0){
 const c=document.createElement('canvas');c.width=c.height=1024;const ctx=c.getContext('2d'),rng=randomSeed(851+index);
 if(kind==='road'){
  ctx.fillStyle='#697075';ctx.fillRect(0,0,1024,1024);
  for(let i=0;i<130000;i++){const n=50+rng()*130;ctx.fillStyle=`rgba(${n},${n+2},${n+3},${.05+rng()*.2})`;ctx.fillRect(rng()*1024,rng()*1024,1+rng()*2,1+rng()*2);}
  for(let i=0;i<11;i++){ctx.strokeStyle='#3540450b';ctx.lineWidth=3+rng()*14;ctx.beginPath();ctx.moveTo(rng()*1024,0);ctx.bezierCurveTo(rng()*1024,300,rng()*1024,700,rng()*1024,1024);ctx.stroke();}
 }else if(kind==='paving'){
  ctx.fillStyle='#9d9d92';ctx.fillRect(0,0,1024,1024);
  for(let y=0;y<1024;y+=64)for(let x=0;x<1024;x+=64){const n=155+rng()*30;ctx.fillStyle=`rgb(${n},${n},${n-9})`;ctx.fillRect(x+1,y+1,62,62);ctx.fillStyle='#fff1';ctx.fillRect(x+2,y+2,60,2);}
  for(let i=0;i<40000;i++){ctx.fillStyle=rng()>.5?'#ffffff0c':'#1521260b';ctx.fillRect(rng()*1024,rng()*1024,2,2);}
 }else{
  const palettes=['#c5c3b8','#b5ada2','#d1c8b3','#bebfba','#bca797','#c4c6c1','#c5b9a5','#a8b0b2'];
  ctx.fillStyle=kind==='emission'?'#000':palettes[index%palettes.length];ctx.fillRect(0,0,1024,1024);
  if(kind!=='emission'){
   for(let i=0;i<80000;i++){ctx.fillStyle=rng()>.5?'#ffffff10':'#35352f0c';ctx.fillRect(rng()*1024,rng()*1024,1+rng()*3,1+rng()*2);}
   for(let i=0;i<50;i++){const x=rng()*1024,y=rng()*1024;const g=ctx.createLinearGradient(x,y,x,y+100+rng()*150);g.addColorStop(0,'#57564610');g.addColorStop(1,'#57564600');ctx.fillStyle=g;ctx.fillRect(x,y,3+rng()*8,170);}
  }
  for(let f=0;f<4;f++){
   if(kind!=='emission'){ctx.fillStyle='#3c393222';ctx.fillRect(0,f*256,1024,12);ctx.fillStyle='#f1e9d533';ctx.fillRect(0,f*256+12,1024,8);}
   for(let k=0;k<4;k++){
    const x=52+k*256,y=40+f*256,w=index%3===0?127:112,h=154,lit=randomSeed(index*971+f*7+k)()>.52;
    if(kind==='emission'){ctx.fillStyle=lit?'#c4a875':'#000';ctx.fillRect(x+9,y+10,w-18,h-18);continue;}
    ctx.fillStyle='#343b3b35';ctx.fillRect(x-5,y-3,w+13,h+17);
    ctx.fillStyle=index%3===1?'#766c5c':'#dbd7c7';ctx.fillRect(x-1,y,w+2,h+5);
    const glass=ctx.createLinearGradient(0,y,0,y+h);glass.addColorStop(0,'#1f3039');glass.addColorStop(.55,'#3f535a');glass.addColorStop(1,'#667577');ctx.fillStyle=glass;ctx.fillRect(x+7,y+8,w-14,h-12);
    if(rng()>.32){ctx.fillStyle=['#b8b3a7','#abb3ac','#c5bca8'][k%3];ctx.globalAlpha=.52;ctx.fillRect(x+10,y+11,w*.24,h-19);ctx.fillRect(x+w*.76,y+11,w*.15,h-19);ctx.globalAlpha=1;}
    if(index%3===1){const down=30+rng()*75;ctx.fillStyle='#a4a294';ctx.fillRect(x+7,y+8,w-14,down);ctx.strokeStyle='#61685a88';ctx.lineWidth=1;for(let t=0;t<down;t+=5){ctx.beginPath();ctx.moveTo(x+7,y+9+t);ctx.lineTo(x+w-7,y+9+t);ctx.stroke();}}
    ctx.fillStyle='#cccaba';ctx.fillRect(x+w/2-2,y+8,4,h-12);ctx.fillStyle='#b1ad9d';ctx.fillRect(x+5,y+h+2,w-10,5);
    ctx.fillStyle='#46494544';ctx.fillRect(x-6,y+h+8,w+16,7);ctx.fillStyle='#d1cebd';ctx.fillRect(x-7,y+h+3,w+18,5);
    if(index%4===2){ctx.fillStyle='#343e40';ctx.fillRect(x-13,y+h-27,w+29,4);for(let j=0;j<8;j++)ctx.fillRect(x-9+j*(w+18)/7,y+h-27,2,37);ctx.fillRect(x-16,y+h+8,w+35,7);}
   }
  }
 }
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;
}

export function foliageMaterial(){
 const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d'),rng=randomSeed(6437);
 for(let i=0;i<2400;i++){
  const a=rng()*Math.PI*2,r=Math.sqrt(rng()),edge=.83+.09*Math.sin(a*5)+.07*Math.cos(a*7),x=256+Math.cos(a)*r*235*edge,y=256+Math.sin(a)*r*236*edge;
  const green=45+rng()*58;ctx.fillStyle=`rgb(${green*.80},${green},${green*.48})`;ctx.beginPath();ctx.ellipse(x,y,3+rng()*10,2+rng()*5,rng()*3.14,0,Math.PI*2);ctx.fill();
 }
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
 return new THREE.MeshStandardMaterial({map:t,alphaTest:.45,alphaToCoverage:true,forceSinglePass:true,side:THREE.DoubleSide,roughness:1,color:0xc7d3a9});
}
