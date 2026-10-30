import * as THREE from 'three';
import {randomSeed} from './core.js';

// Three canopy shapes, not a surveyed species inventory. Opaque leaf clusters
// avoid the crossed-card silhouette and alpha overdraw in the plaza's overview.
let crownGeometry,leafMaterial;
function canopyResources(){
 if(crownGeometry)return;
 crownGeometry=new THREE.SphereGeometry(1,12,8);
 const p=crownGeometry.attributes.position,colors=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x);
  const r=1+.075*Math.sin(a*5+y*8)+.045*Math.cos(a*9-y*6);
  p.setXYZ(i,x*r,y,z*r);
  const shade=.65+(y+1)*.175;colors.push(shade,shade,shade);
 }
 crownGeometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));crownGeometry.computeVertexNormals();
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d'),rng=randomSeed(9826);
 ctx.fillStyle='#87966c';ctx.fillRect(0,0,256,256);
 for(let i=0;i<7000;i++){const light=70+rng()*75;ctx.fillStyle=`rgb(${light*.91},${light},${light*.73})`;ctx.beginPath();ctx.ellipse(rng()*256,rng()*256,1+rng()*3,.8+rng()*1.5,rng()*6.28,0,Math.PI*2);ctx.fill();}
 const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=4;
 leafMaterial=new THREE.MeshStandardMaterial({map,color:0xffffff,vertexColors:true,roughness:1});
}

export function addParkTree(city,x,z,height,shape='broad'){
 canopyResources();
 const rng=randomSeed(Math.round(x*41+z*71)),orange=shape==='round',slender=shape==='tall',radius=orange?.22:slender?.29:.38;
 const tree=city.trees.register(x,z,height,false,radius);tree.parkShape=shape;city.treeCount++;
 tree.parts.push(city.instance('park-tree-trunk',new THREE.CylinderGeometry(.62,1,1,9),city.mats.trunk,x,height*.30,z,radius,height*.60,radius));
 const color=new THREE.Color().setHSL(.23+rng()*.035,.24+rng()*.12,.45+rng()*.08);
 const spread=height*(orange?.31:slender?.24:.40),y=height*(orange?.69:.73);
 const lobes=orange?4:5;
 for(let i=0;i<lobes;i++){
  const a=i*2.399+tree.id*.7,outer=i>0,offset=outer?spread*.48:0;
  const sx=spread*(outer?.66:.77),sy=height*(orange?.24:slender?.28:.22),sz=sx*(.85+rng()*.22);
  const part=city.instance('park-tree-crown',crownGeometry,leafMaterial,x+Math.sin(a)*offset,y+(outer?-.06: .04)*height,z+Math.cos(a)*offset,sx,sy,sz,a,color);
  part.canopyTop=i===0;tree.parts.push(part);
 }
 return tree;
}
