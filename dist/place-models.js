import * as THREE from 'three';
import {pointInPolygon} from './core.js';
import {box} from './actors.js';
import {batchRigidBody} from './mesh-batching.js';
import {createFet} from './fet-facade.js';
import {panel,rect,cutout,photoTriangle,mansard,plain,rectifiedCutout} from './landmarks.js';

const limestone=plain(0xcac5b4),lightStone=plain(0xd8d6ca),darkStone=plain(0x60645f),iron=plain(0x394347),slate=plain(0x52616a),cream=plain(0xc9b68c);
const glass=new THREE.MeshStandardMaterial({color:0x466775,roughness:.25,metalness:.4});
const signs=new Map();
function sign(g,text,x,y,z,w,h,bg='#223c46',fg='#f3edd8',rotation=0){
 const key=[text,bg,fg].join('|');let m=signs.get(key);if(!m){const c=document.createElement('canvas');c.width=1024;c.height=160;const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='600 65px Arial';ctx.fillText(text,512,84,980);const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;m=new THREE.MeshStandardMaterial({map,roughness:.8,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.12});signs.set(key,m);}
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);mesh.position.set(x,y,z);mesh.rotation.y=rotation;g.add(mesh);return mesh;
}
function trim(g,w,d,ys,material=lightStone){for(const y of ys){box(g,material,0,y,0,w+.28,.20,d+.28);box(g,material,0,y+.17,0,w+.45,.09,d+.45);}}
function window(g,x,y,z,w,h,frame=limestone){box(g,glass,x,y,z,w,h,.12);for(const side of [-1,1]){box(g,frame,x+side*(w/2+.08),y,z+.08,.14,h+.26,.20);box(g,frame,x,y+side*(h/2+.08),z+.08,w+.28,.14,.20);}box(g,frame,x,y,z+.11,.06,h,.08);}
function railing(g,x,y,z,w){for(let a=-w/2;a<w/2;a+=.3)box(g,iron,x+a,y,z,.032,.87,.045);for(const dy of [-.42,.40])box(g,iron,x,y+dy,z,w,.05,.06);}
function column(g,x,y,z,h,r=.20){const c=new THREE.Mesh(new THREE.CylinderGeometry(r*.9,r,h,14),limestone);c.position.set(x,y,z);g.add(c);box(g,lightStone,x,y-h/2,z,r*2.5,.18,r*2.5);box(g,lightStone,x,y+h/2,z,r*2.6,.20,r*2.6);}
function classical(g,w,d,h){box(g,limestone,0,h/2,0,w,h,d);trim(g,w,d,[.4,5.5,h]);for(const x of [-w/2+.4,w/2-.4])box(g,lightStone,x,h/2,d/2+.13,.65,h,.24);}

function jockey(g,p){
 const {width:w,depth:d}=p,z=d/2+.04;classical(g,w,d,15.7);
 rectifiedCutout(g,'jockey',[[197,184],[332,158],[356,140],[383,129],[405,118],[426,130],[462,141],[483,151],[690,94],[714,204],[756,632],[89,642]],0,10.45,z+.14,w-.5,10.05,[[171,268],[706,214],[756,632],[89,642]]);
 panel(g,'jockey',0,2.72,z+.075,5.0,5.22,[[311,658],[474,649],[475,944],[302,935]]);
 for(const side of [-1,1]){
  box(g,iron,side*6.3,2.72,z+.02,6.95,5.3,.16);
  window(g,side*6.3,1.58,z+.15,5.9,2.6,iron);
  panel(g,'jockey',side*6.3,4.42,z+.15,6.2,1.25,[[112,665],[294,658],[285,748],[101,746]]);
  box(g,iron,side*6.3,3.15,z+.42,6.7,.14,.9);
 }
 box(g,limestone,0,5.65,z+.42,w+.25,.24,.95);railing(g,0,6.19,z+.83,w-.4);
 for(const x of [-6.3,0,6.3]){
  const balcony=new THREE.Mesh(new THREE.CylinderGeometry(2.0,2.0,.22,18,1,false,0,Math.PI),limestone);balcony.position.set(x,11.46,z+.04);g.add(balcony);
  for(let i=0;i<13;i++){const a=i*Math.PI/12;column(g,x+Math.cos(a)*1.85,11.95,z+Math.sin(a)*1.4,.77,.045);}
 }
 // Keep the low roof behind the photographed cornice, rather than a tall
 // untextured barrel extending through the whole property. Unseen surfaces
 // repeat an unobstructed slate sector between the vents in the same photo.
 const front=z+.09,back=-d/2+.12,low=15.72,high=18.28;
 const roofPoints=[[-w/2+.12,low,front],[w/2-.12,low,front],[w/2-.12,low,back],[-w/2+.12,low,back],[-w/2+.27,high,front],[w/2-.27,high,front],[w/2-.27,high,back+1.5],[-w/2+.27,high,back+1.5]];
 const faces=[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]],verts=[];
 for(const [a,b,c,e] of faces)verts.push(...roofPoints[a],...roofPoints[b],...roofPoints[c],...roofPoints[a],...roofPoints[c],...roofPoints[e]);
 const roofGeometry=new THREE.BufferGeometry();roofGeometry.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));roofGeometry.computeVertexNormals();
 const roofBody=new THREE.Mesh(roofGeometry,slate);roofBody.castShadow=true;g.add(roofBody);
 const textureQuad=[[575,139],[611,132],[611,153],[575,160]];
 for(const face of faces){
  const [a,b,c,e]=face.map(i=>roofPoints[i]),u=Math.ceil(Math.hypot(...a.map((n,i)=>b[i]-n))/2.3),v=Math.ceil(Math.hypot(...a.map((n,i)=>e[i]-n))/2.3);
  const normal=new THREE.Vector3().subVectors(new THREE.Vector3(...b),new THREE.Vector3(...a)).cross(new THREE.Vector3().subVectors(new THREE.Vector3(...e),new THREE.Vector3(...a))).normalize().multiplyScalar(.025);
  const at=(s,t)=>a.map((n,i)=>(n*(1-s)*(1-t)+b[i]*s*(1-t)+c[i]*s*t+e[i]*(1-s)*t)+normal.getComponent(i));
  for(let j=0;j<v;j++)for(let i=0;i<u;i++){
   const A=at(i/u,j/v),B=at((i+1)/u,j/v),C=at((i+1)/u,(j+1)/v),D=at(i/u,(j+1)/v);
   photoTriangle(g,'jockey',[A,B,C],[textureQuad[0],textureQuad[1],textureQuad[2]]);
   photoTriangle(g,'jockey',[A,C,D],[textureQuad[0],textureQuad[2],textureQuad[3]]);
  }
 }

 sign(g,'JOCKEY CLUB',6.3,3.39,z+.91,5.8,.40,'#252c2a');
}
function caja(g,p){
 const {width:w,depth:d}=p,z=d/2+.04;
 box(g,lightStone,0,9.3,0,w,18.6,d);box(g,lightStone,0,20, -3,w-4,3.3,d-5);
 for(const x of [-w*.31,0,w*.31]){box(g,limestone,x,11.8,z,.42,10.5,.45);window(g,x,9.9,z+.09,2.0,4.1);window(g,x,14.55,z+.09,2.0,2.1);}
 panel(g,'north',0,11.83,z+.35,w-.45,13.30,[[490,119],[683,210],[705,503],[480,443]]);
 box(g,darkStone,0,2.55,z+.10,w*.65,4.8,.10);for(const x of [-w*.24,w*.24])column(g,x,2.55,z+.85,4.5,.32);
 box(g,lightStone,0,5.14,z+.61,w*.78,.5,1.35);for(let i=0;i<4;i++)box(g,lightStone,0,.16+i*.14,z+.2+(4-i)*.32,w*.69,.22,.45);
 sign(g,'CAJA POPULAR DE AHORROS',0,4.48,z+.82,w*.67,.58,'#c6c1b0','#444841');
 trim(g,w,d,[18.65]);
}
function theatre(g,p){
 const {width:w,depth:d}=p,z=d/2+.04,brick=plain(0x946b59);box(g,brick,0,8.5,0,w,17,d);
 // Separate clear photographed bays avoid projecting the streetlamp onto the wall.
 const bay=w/7;
 for(let i=0;i<7;i++){
  const q=i<4?[[241,461],[291,441],[280,707],[230,713]]:[[526,341],[610,311],[636,660],[539,672]];
  panel(g,'theatre',-w/2+(i+.5)*bay,8.85,z+.065,bay,10.1,q);
 }
 // Clean brickwork and individual photographed letters avoid the foreground lamp.
 for(let i=0;i<7;i++)panel(g,'theatre',-w/2+(i+.5)*bay,15.55,z+.07,bay,2.90,[[460,254],[590,190],[595,260],[461,319]]);
 const letters=[[[304,370],[323,361],[322,389],[304,397]],[[328,360],[344,352],[344,377],[328,384]],[[349,350],[369,340],[369,367],[349,376]],[[373,338],[394,327],[394,352],[373,363]],[[399,327],[419,317],[421,344],[401,353]]];
 for(let i=0;i<letters.length;i++)panel(g,'theatre',(i-2)*1.20,15.18,z+.09,.72,.78,letters[i]);
 box(g,iron,0,1.65,z+.01,w,3.3,.15);
 for(let x=-w/2+1.7;x<w/2;x+=3.35){window(g,x,1.64,z+.13,2.85,2.8,iron);box(g,lightStone,x+1.56,1.66,z+.22,.20,3.25,.30);}
 box(g,lightStone,0,3.47,z+.60,w+.4,.30,1.5);
 panel(g,'theatre',0,3.69,z+1.38,w,.86,[[177,756],[634,704],[635,755],[176,788]]);
 // Poster contents remain simulated, avoiding dated event ads and parked cars.
 sign(g,'TEATRO MERCEDES SOSA · TUCUMÁN',0,4.44,z+1.39,w,.63,'#293d48','#e6dbc4');
 box(g,iron,0,4.82,z+.70,w+.2,.12,1.45);
 g.userData.referencePhoto='Teatro Mercedes Sosa, Tucumán.jpg (2023)';
}
function padilla(g,p){
 const {width:w,depth:d}=p,z=d/2,red=plain(0x823b43);
 box(g,red,0,3.50,z-4,w,7,8);box(g,darkStone,0,7.04,z-4,w,.12,8);
 // A narrow rear wing and open courts stand in for the documented house plan.
 // Room sizes and court divisions are not a surveyed reconstruction.
 box(g,limestone,-w/2+2,2.1,-4,4,4.2,d-8);
 box(g,darkStone,-w/2+2,4.24,-4,4.1,.12,d-8);
 for(const k of [1,2,3])box(g,limestone,1.8,2.0,z-8-k*(d-8)/4,w-4,4,.22);
 box(g,limestone,w/2-.10,1.9,-4,.20,3.8,d-8);
 // The museum is immediately south of Government House. Envelope/height are
 // approximate; the 2010 photograph supplies its three arches and white reliefs.
 panel(g,'padilla',0,4.30,z+.06,w,8.6,[[75,283],[596,338],[599,729],[48,751]]);
 // Retain the historical notice board: replacement patches left visible seams
 // and damaged the arch. This is explicitly dated reference photography.
 for(const x of [-w/2+.10,w/2-.10])box(g,lightStone,x,3.50,z-.06,.18,7.0,.18);
 box(g,lightStone,0,.18,z+.02,w,.30,.22);
 // Keep the balustrade's backing at the photographed plane, not a tall box behind it.
 box(g,red,0,7.95,z-.12,w,.95,.24);
 g.userData.referencePhoto='Casa Padilla - Tucumán - panoramio.jpg (2010)';
}
function hacienda(g,p){
 const h=18.1,c=Math.cos(p.rotation),s=Math.sin(p.rotation),cx=p.front.x-s*p.depth/2,cz=p.front.z-c*p.depth/2;
 const points=p.points.map(q=>({x:c*(q.x-cx)-s*(q.z-cz),z:s*(q.x-cx)+c*(q.z-cz)}));
 // Use Hacienda's own mapped footprint, including its actual chamfer.
 const shape=new THREE.Shape(points.map(q=>new THREE.Vector2(q.x,-q.z)));
 const shell=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false}),limestone);shell.rotation.x=-Math.PI/2;g.add(shell);
 const roof=new THREE.Mesh(new THREE.ShapeGeometry(shape),darkStone);roof.rotation.x=-Math.PI/2;roof.position.y=h+.02;g.add(roof);
 const faces=new Map();
 for(const index of [1,2,3]){
  const a=points[index],b=points[index+1],len=Math.hypot(b.x-a.x,b.z-a.z),x=(a.x+b.x)/2,z=(a.z+b.z)/2;let nx=(b.z-a.z)/len,nz=-(b.x-a.x)/len;
  if(pointInPolygon({x:x+nx*.2,z:z+nz*.2},points)){nx=-nx;nz=-nz;}
  const face=new THREE.Group();face.position.set(x+nx*.065,0,z+nz*.065);face.rotation.y=Math.atan2(nx,nz);g.add(face);faces.set(index,{face,len});
 }
 const bay=[[610,386],[783,386],[796,959],[596,960]];
 for(const index of [1,3]){
  const {face,len:span}=faces.get(index),n=Math.round(span/5.2),bw=span/n;
  for(let i=0;i<n;i++){
   const x=-span/2+(i+.5)*bw;
   panel(face,'hacienda',x,8.8,.035,bw-.08,16.9,bay);
   panel(face,'hacienda',x,17.8,.045,bw-.03,1.08,[[589,267],[814,264],[815,314],[587,317]]);
  }
  box(face,darkStone,0,.30,0,span,.60,.12);
  for(const y of [17.2,18.4])box(face,lightStone,0,y,.14,span,.18,.34);
 }
 const {face:corner,len:portalWidth}=faces.get(2);corner.name='hacienda:ochava';
 // Entrance, pediment and original clock share one rectified photograph.
 const outline=[[206,440],[248,419],[249,358],[225,337],[276,284],[275,246],[318,207],[321,189],[334,180],[325,168],[321,133],[332,120],[341,96],[355,83],[374,78],[388,86],[410,80],[422,92],[418,111],[408,120],[411,150],[457,135],[460,150],[480,158],[483,183],[515,200],[515,217],[552,233],[545,245],[526,259],[517,308],[477,341],[480,374],[486,1023],[204,1019],[224,642],[232,468]];
 const portal=rectifiedCutout(corner,'hacienda',outline,0,8.8,.10,portalWidth,17.6,[[236,443],[483,344],[486,1023],[204,1019]],limestone);
 box(corner,limestone,0,17.7,-.34,portalWidth-.18,.55,.65);
 portal.geometry.computeBoundingBox();g.userData.haciendaPortalHeight=portal.geometry.boundingBox.max.y+portal.position.y;
 g.userData.portal={center:corner.position.toArray(),rotation:corner.rotation.y};
}

function corona(g,p){
 const {width:w,depth:d}=p,z=d/2;box(g,limestone,0,4.75,0,w,9.5,d);box(g,lightStone,0,22.4,-.1,w-.3,25.8,d-.3);
 for(const side of [0,1]){const face=new THREE.Group();face.position.set(side?w/2:0,0,side?0:z+.04);face.rotation.y=side?Math.PI/2:0;g.add(face);const span=side?d:w;
  for(let k=0;k<9;k++){const y=11.15+k*2.75;box(face,glass,0,y,0,span-.6,1.15,.06);for(let x=-span/2+.7;x<span/2;x+=2.55)box(face,lightStone,x,y,.055,.7,1.25,.14);box(face,lightStone,0,y+1.22,.12,span+.12,1.2,.2);}
  for(const y of [1.8,5.0,8.0]){box(face,iron,0,y,0,span-.4,2.35,.1);for(let x=-span/2+.8;x<span/2;x+=4)box(face,limestone,x,y,.45,.42,2.7,.8);box(face,limestone,0,y+1.39,.4,span+.4,.46,.85);}
 }
 sign(g,'INFORMACIÓN TURÍSTICA',0,3.17,z+.91,w-.8,.70,'#187482');
 sign(g,'TUCUMÁN',0,1.92,z+.1,5.6,.8,'#1a697b');trim(g,w,d,[9.5,35.4]);
}
function nougues(g,p){
 const {width:w,depth:d}=p,z=d/2,main=7.7,cx=w/2-main/2;
 // Asymmetric street frontage: recessed entrance, curved bay and main wing.
 // Dimensions and the repeated right-hand bay remain visual approximations.
 box(g,limestone,0,5.6,-2.6,w,11.2,d-5.2);
 box(g,limestone,cx,5.6,0,main,11.2,d);
 for(const x of [cx-main/4,cx+main/4]){
  panel(g,'nougues',x,6.58,z+.08,main/2-.06,8.92,[[649,149],[897,149],[897,833],[635,833]]);
  panel(g,'nougues',x,1.12,z+.10,main/2-.06,1.78,[[791,875],[899,875],[899,1102],[794,1102]]);
  box(g,lightStone,x,2.02,z+.20,main/2,.22,.44);
 }
 box(g,lightStone,cx,11.24,0,main+.12,.24,d+.08);
 mansard(g,slate,cx,11.4,-.1,main,3.2,d-.2);
 for(const x of [cx-main/4,cx+main/4]){box(g,limestone,x,12.6,z-.2,1.9,1.9,1.3);window(g,x,12.6,z+.46,1.25,1.4);}
 const bayX=-1.1,r=2.1,back=z-r;
 const round=new THREE.Mesh(new THREE.CylinderGeometry(r,r,11.15,24,1,false,-Math.PI/2,Math.PI),limestone);round.position.set(bayX,5.575,back);g.add(round);
 const curved=panel(g,'nougues',bayX,7.3,z+.10,r*2,7.8,[[431,319],[632,258],[648,810],[430,810]]);
 const vertices=curved.geometry.attributes.position;
 for(let i=0;i<vertices.count;i++){const theta=vertices.getX(i)/(r*2)*Math.PI;vertices.setX(i,Math.sin(theta)*r);vertices.setZ(i,(Math.cos(theta)-1)*r);}
 curved.geometry.computeVertexNormals();
 for(const y of [11.27,11.88]){const band=new THREE.Mesh(new THREE.CylinderGeometry(r+.12,r+.12,.16,24,1,false,-Math.PI/2,Math.PI),lightStone);band.position.set(bayX,y,back);g.add(band);}
 const cap=new THREE.Mesh(new THREE.CylinderGeometry(1.55,2.1,2.6,24,1,false,-Math.PI/2,Math.PI),slate);cap.position.set(bayX,13.2,back);g.add(cap);
 const roofPhoto=(x,y,depth,width,height,round=false)=>{
  const mesh=panel(g,'nougues',x,y,depth,width,height,[[502,87],[606,87],[598,148],[480,148]]),v=mesh.geometry.attributes.position;
  for(let i=0;i<v.count;i++){const t=(v.getY(i)+height/2)/height;
   if(round){const angle=v.getX(i)/width*Math.PI,rr=2.1-.55*t;v.setX(i,Math.sin(angle)*rr);v.setZ(i,Math.cos(angle)*rr-2.1);}
   else{const scale=t<.5?1-.12*t:t<.87?.94-(t-.5)*.20/.37:.74-(t-.87)*.30/.13;v.setX(i,v.getX(i)*scale);}
  }mesh.geometry.computeVertexNormals();
 };
 roofPhoto(cx,13.0,z+.03,main,3.2);
 roofPhoto(bayX,13.2,z+.055,4.2,2.6,true);

 for(let i=0;i<=12;i++){const t=-Math.PI/2+i*Math.PI/12;column(g,bayX+Math.sin(t)*2.1,11.58,back+Math.cos(t)*2.1,.45,.045);}
 // The left wing is several metres behind the gate, as visible in the photo.
 panel(g,'nougues',-5.9,6.1,z-5.12,5.35,10.0,[[300,442],[427,438],[426,1088],[289,1089]]);
 mansard(g,slate,-5.9,11.2,z-8.8,5.35,2.0,7.0);roofPhoto(-5.9,12.2,z-5.25,5.35,2.0);
 // Photo of the ironwork, kept ahead of the inset entrance and clear of the road.
 panel(g,'nougues',-4.2,1.94,z+.12,8.7,3.65,[[259,810],[626,810],[626,1104],[259,1104]]);
 for(const x of [-8.55,-4.2,.15])box(g,iron,x,1.9,z+.20,.12,3.7,.12);
 sign(g,'ENTE TUCUMÁN TURISMO',cx,2.23,z+.27,main-.4,.36,'#c9c5b9','#37413c');
 g.userData.referencePhoto='Casa_del_Turista_01.JPG (2006)';
}

function shops(g,p){
 const {width:w,depth:d}=p,z=d/2,blue=p.id==='bluebell',accent=plain(blue?0x30576d:0x822f27);classical(g,w,d,p.height);
 for(const x of [-w*.29,w*.29])window(g,x,5.5,z+.12,w*.31,1.75);
 box(g,iron,0,1.7,z,w-.25,3.3,.15);for(let x=-w/2+1;x<w/2;x+=2.5)window(g,x,1.58,z+.11,2.05,2.8,iron);
 box(g,accent,0,3.45,z+.65,w+.15,.21,1.45);box(g,accent,0,3.3,z+1.34,w+.15,.5,.1);
 sign(g,blue?'BLUE BELL':'LA PIZZADA',0,3.35,z+1.4,w*.85,.51,blue?'#30576d':'#79291f');
 if(!blue){const returnFace=new THREE.Group();returnFace.position.set(-w/2-.04,0,0);returnFace.rotation.y=-Math.PI/2;g.add(returnFace);for(let x=-d/2+2;x<d/2;x+=4)window(returnFace,x,1.6,0,3.3,2.8,iron);box(returnFace,accent,0,3.4,.5,d,.6,1.2);sign(returnFace,'LA PIZZADA',0,3.4,1.12,10,.53,'#79291f');}
}
function hospital(g,p){
 const {width:w,depth:d}=p,z=d/2;box(g,cream,0,11.2,0,w,22.4,d);
 const spine=w*.22;box(g,glass,spine,11.8,z+.2,5.7,23.6,.6);
 for(const y of [5.8,12.0,18.25]){
  box(g,slate,-6.4,y,z+.13,w*.69,4.6,.14);for(let dy=-2.2;dy<2.3;dy+=.23)box(g,lightStone,-6.4,y+dy,z+.26,w*.69,.075,.16);
 }
 for(let y=1;y<23;y+=2.6){box(g,iron,spine,y,z+.52,5.6,.065,.1);box(g,iron,spine,y+1.3,z+.52,.065,2.6,.1);}
 box(g,iron,0,1.62,z,w-1,3.1,.12);for(let x=-w/2+1;x<w/2;x+=5)box(g,cream,x,1.62,z+.35,.42,3.2,.9);
 box(g,cream,-5,3.4,z+1.5,19,.4,3.0);sign(g,'HOSPITAL DE DÍA · NÉSTOR KIRCHNER',-3,21.25,z+.55,w-6,1.0,'#c6b38d','#344649');sign(g,'ACCESO · MENDOZA 128',-5,3.35,z+3.04,17,.55);
}
function mayo(g,p){
 const {width:w,depth:d}=p,z=d/2;box(g,lightStone,0,9,0,w,18,d);box(g,glass,0,10.3,z+.05,w-.5,14.7,.14);
 for(let x=-w/2+.2;x<w/2;x+=2.1)box(g,slate,x,10.3,z+.16,.07,14.8,.10);for(let y=3;y<18;y+=2.5)box(g,slate,0,y,z+.16,w,.08,.12);
 box(g,lightStone,0,2.4,z+.10,w,4.8,.2);window(g,0,1.6,z+.23,w*.56,2.8,iron);sign(g,'CLÍNICA MAYO',0,4.02,z+.25,w-.8,.88,'#d4d7d0','#234b7b');
 const circle=new THREE.Mesh(new THREE.CircleGeometry(.78,32),new THREE.MeshStandardMaterial({color:0x254d83}));circle.position.set(-w*.32,2,z+.28);g.add(circle);sign(g,'M',-w*.32,2,z+.3,1.0,.83,'#254d83');
}
export function buildPlaceModels(city,places){
 const builders={jockey,caja,teatro:theatre,padilla,fet:createFet,hacienda,corona,nougues,pizzada:shops,bluebell:shops,hospital,mayo};
 for(const p of places){
  const g=new THREE.Group();g.name='place:'+p.id;g.rotation.y=p.rotation;g.position.set(p.front.x-Math.sin(p.rotation)*p.depth/2,0,p.front.z-Math.cos(p.rotation)*p.depth/2);builders[p.id](g,p);
  g.traverse(o=>{if(o.isMesh){o.castShadow=!o.userData.photoPanel;o.receiveShadow=true;}});batchRigidBody(g,true);city.scene.add(g);
  city.colliders.insert({points:p.points,height:p.height,mapped:!!p.osmId,kind:'building',place:p.id},p.points);
  city.landmarks.push({id:p.id,name:p.name,address:p.address,...p.center,front:p.front,rotation:p.rotation,photoFacade:['jockey','caja','teatro','hacienda','nougues','padilla','fet'].includes(p.id),approximateHeight:p.approximateHeight,approximateFootprint:p.approximateFootprint});
 }
}
