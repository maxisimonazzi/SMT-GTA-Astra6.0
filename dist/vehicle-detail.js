import * as THREE from 'three';

let cachedShell,cachedRoof;
export function sedanShell(material){
 if(cachedShell){const mesh=new THREE.Mesh(cachedShell,material);mesh.castShadow=true;mesh.receiveShadow=true;return mesh;}
 const s=new THREE.Shape();s.moveTo(-2.19,.45);s.lineTo(-2.19,.91);s.quadraticCurveTo(-2.14,1.02,-1.95,1.02);s.lineTo(-1.20,1.06);s.lineTo(.94,1.07);s.lineTo(1.80,1.00);s.quadraticCurveTo(2.17,.96,2.19,.81);s.lineTo(2.19,.43);s.lineTo(1.80,.43);s.absarc(1.38,.41,.425,0,Math.PI,false);s.lineTo(-.955,.41);s.absarc(-1.38,.41,.425,0,Math.PI,false);s.lineTo(-2.19,.45);
 const geo=new THREE.ExtrudeGeometry(s,{depth:1.72,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.055,bevelThickness:.055,curveSegments:20});
 geo.rotateY(-Math.PI/2);geo.translate(.86,0,0);cachedShell=geo;const mesh=new THREE.Mesh(geo,material);mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
}

export function roundedRoof(material){
 if(cachedRoof){const mesh=new THREE.Mesh(cachedRoof,material);mesh.position.set(0,1.62,-.225);mesh.castShadow=true;return mesh;}
 const s=new THREE.Shape(),w=.72,d=.79,r=.15;
 s.moveTo(-w+r,-d);s.lineTo(w-r,-d);s.quadraticCurveTo(w,-d,w,-d+r);s.lineTo(w,d-r);s.quadraticCurveTo(w,d,w-r,d);s.lineTo(-w+r,d);s.quadraticCurveTo(-w,d,-w,d-r);s.lineTo(-w,-d+r);s.quadraticCurveTo(-w,-d,-w+r,-d);
 const geo=new THREE.ExtrudeGeometry(s,{depth:.045,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.04,bevelThickness:.026,curveSegments:6});geo.rotateX(-Math.PI/2);
 cachedRoof=geo;const mesh=new THREE.Mesh(geo,material);mesh.position.set(0,1.62,-.225);mesh.castShadow=true;return mesh;
}

export function licensePlate(){
 const c=document.createElement('canvas');c.width=256;c.height=80;const ctx=c.getContext('2d');ctx.fillStyle='#dedfd7';ctx.fillRect(0,0,256,80);ctx.fillStyle='#356c94';ctx.fillRect(0,0,256,14);ctx.fillStyle='#283034';ctx.font='bold 44px monospace';ctx.textAlign='center';ctx.fillText('TA 026 SM',128,61);
 const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map,roughness:.65});
}
