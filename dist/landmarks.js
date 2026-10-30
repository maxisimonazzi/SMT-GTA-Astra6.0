import * as THREE from 'three';
import {box} from './actors.js';
import {batchRigidBody} from './mesh-batching.js';
import {polygonCenter} from './core.js';

// Photo coordinates refer to inspection previews, not edited bitmap assets.
// The original photographs are retained; UV projection rectifies each visible panel.
const loader = new THREE.TextureLoader(), materials = new Map(), pendingPhotos=[];
export const waitForLandmarkTextures=()=>Promise.all(pendingPhotos);
const specs = {
 government: ['gobierno-photo.jpg',1100,825],
 historic: ['casa-photo.jpg',1100,825],
 cathedral: ['catedral-photo.jpg',1100,825],
 francis: ['sf-porras.jpg',1067,800],
 francisRestored: ['sf-restored-2025.jpg',619,1100],
 historicWide: ['casa-wide-2023.jpg',1100,862],
 pediment: ['cathedral-pediment.jpg',1100,825],
 jockey:['jockey-2023.jpg',825,1100],
 north:['plaza-north-2012.jpg',1100,733],
 nougues:['nougues-front-2006.jpg',900,1200],
 liberty:['libertad.webp',600,800],
 theatre:['teatro-2023.jpg',825,1100,2048],
 padilla:['padilla-2010.jpg',1100,825,2048],
 fet:['fet-2006.jpg',1149,1532],
 hacienda:['hacienda-2023.jpg',825,1100]
};
function photo(name){
 if(materials.has(name))return materials.get(name);
 let ready;pendingPhotos.push(new Promise(resolve=>{ready=resolve;}));
 const [file]=specs[name],map=loader.load('./assets/'+file,loaded=>{
  // Keep the source photo unchanged; cap only its in-memory GPU upload size.
  const image=loaded.image,limit=specs[name][3]||3072,scale=Math.min(1,limit/Math.max(image.width,image.height));
  if(scale<1){const canvas=document.createElement('canvas');canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale);const ctx=canvas.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,canvas.width,canvas.height);loaded.image=canvas;loaded.needsUpdate=true;}
  ready();
 },undefined,ready);
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;
 const m=new THREE.MeshStandardMaterial({map,roughness:.96,metalness:0,color:0xe7e5df,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 materials.set(name,m);return m;
}
function plain(color){return new THREE.MeshStandardMaterial({color,roughness:.92});}
function rect(x1,y1,x2,y2){return [[x1,y1],[x2,y1],[x2,y2],[x1,y2]];}

// Project a unit square into a photographed quadrilateral (8-parameter homography).
function homography(q){
 const rows=[];[[0,0],[1,0],[1,1],[0,1]].forEach(([u,v],i)=>{
  const [x,y]=q[i];rows.push([u,v,1,0,0,0,-x*u,-x*v,x],[0,0,0,u,v,1,-y*u,-y*v,y]);
 });
 for(let i=0;i<8;i++){
  let best=i;for(let j=i+1;j<8;j++)if(Math.abs(rows[j][i])>Math.abs(rows[best][i]))best=j;
  [rows[i],rows[best]]=[rows[best],rows[i]];const n=rows[i][i];
  for(let k=i;k<9;k++)rows[i][k]/=n;
  for(let j=0;j<8;j++)if(j!==i){const f=rows[j][i];for(let k=i;k<9;k++)rows[j][k]-=f*rows[i][k];}
 }
 const a=rows.map(r=>r[8]),fn=(u,v)=>{const d=a[6]*u+a[7]*v+1;return[(a[0]*u+a[1]*v+a[2])/d,(a[3]*u+a[4]*v+a[5])/d];};const inverse=new THREE.Matrix3().set(a[0],a[1],a[2],a[3],a[4],a[5],a[6],a[7],1).invert();fn.inverse=(x,y)=>{const p=new THREE.Vector3(x,y,1).applyMatrix3(inverse);return[p.x/p.z,p.y/p.z];};return fn;
}
function panel(group,name,x,y,z,w,h,quad,rotation=0){
 const geo=new THREE.PlaneGeometry(w,h,16,16),uv=geo.attributes.uv,[,iw,ih]=specs[name],warp=homography(quad);
 for(let i=0;i<uv.count;i++){const [u,v]=warp(uv.getX(i),1-uv.getY(i));uv.setXY(i,u/iw,1-v/ih);}
 const m=new THREE.Mesh(geo,photo(name));m.position.set(x,y,z);m.rotation.y=rotation;m.userData.photoPanel=true;m.castShadow=false;m.receiveShadow=true;group.add(m);return m;
}
function photoTriangle(group,name,vertices,source){
 const geo=new THREE.BufferGeometry(),[,iw,ih]=specs[name];
 geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices.flat(),3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(source.flatMap(([x,y])=>[x/iw,1-y/ih]),2));geo.computeVertexNormals();
 const mesh=new THREE.Mesh(geo,photo(name));mesh.userData.photoPanel=true;mesh.receiveShadow=true;group.add(mesh);return mesh;
}
function cutout(group,name,sourcePoints,x,y,z,w,h,bounds){
 const [l,t,r,b]=bounds,[,iw,ih]=specs[name];
 const points=sourcePoints.map(([u,v])=>new THREE.Vector2((u-l)/(r-l)*w-w/2,(1-(v-t)/(b-t))*h-h/2));
 const geo=new THREE.ShapeGeometry(new THREE.Shape(points)),pos=geo.attributes.position,uv=geo.attributes.uv;
 for(let i=0;i<pos.count;i++)uv.setXY(i,(l+(pos.getX(i)/w+.5)*(r-l))/iw,1-(t+(.5-pos.getY(i)/h)*(b-t))/ih);
 const m=new THREE.Mesh(geo,photo(name));m.position.set(x,y,z);m.userData.photoPanel=true;m.castShadow=false;m.receiveShadow=true;group.add(m);return m;
}
function trim(group,material,width,depth,heights){for(const y of heights){box(group,material,0,y,0,width+.35,.24,depth+.35);box(group,material,0,y+.19,0,width+.55,.12,depth+.55);}}
function dome(group,material,x,y,z,r,h){
 const pts=[[0,0],[r,0],[r*1.01,h*.18],[r*.90,h*.48],[r*.59,h*.76],[r*.18,h*.91],[0,h]].map(p=>new THREE.Vector2(...p));
 const mesh=new THREE.Mesh(new THREE.LatheGeometry(pts,40),material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
}
function mansard(group,material,x,y,z,w,h,d){
 const pts=[[-w/2,0],[-w*.47,h*.50],[-w*.37,h*.87],[-w*.22,h],[w*.22,h],[w*.37,h*.87],[w*.47,h*.5],[w/2,0]].map(p=>new THREE.Vector2(...p));
 const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(pts),{depth:d,bevelEnabled:false}),material);mesh.position.set(x,y,z-d/2);mesh.castShadow=true;group.add(mesh);
 for(let i=-w*.42;i<w*.45;i+=.65)box(group,material,x+i,y+h*.48,z+d/2+.03,.055,h*.86,.07);
}
function cross(group,x,y,z,material){box(group,material,x,y,z,.10,1.5,.10);box(group,material,x,y+.22,z,.8,.1,.1);}
function fitToFootprint(g,b,width,depth,rotation){
 const normal={x:Math.sin(rotation),z:Math.cos(rotation)};let front=null,score=-Infinity;
 for(let i=0;i<b.points.length-1;i++){
  const a=b.points[i],p=b.points[i+1],dx=p.x-a.x,dz=p.z-a.z,len=Math.hypot(dx,dz);if(len<3||Math.abs((dx*normal.x+dz*normal.z)/len)>.3)continue;
  const mid={x:(a.x+p.x)/2,z:(a.z+p.z)/2},projection=mid.x*normal.x+mid.z*normal.z;
  if(projection>score){score=projection;front={a,p,mid,len};}
 }
 if(!front)return;
 let nx=(front.p.z-front.a.z)/front.len,nz=-(front.p.x-front.a.x)/front.len;
 if(nx*normal.x+nz*normal.z<0){nx=-nx;nz=-nz;}
 const projection=front.mid.x*nx+front.mid.z*nz,back=Math.min(...b.points.map(p=>p.x*nx+p.z*nz)),actualDepth=projection-back;
 g.rotation.y=Math.atan2(nx,nz);g.scale.set(front.len/width,1,actualDepth/depth);
 g.position.set(front.mid.x-nx*actualDepth/2,0,front.mid.z-nz*actualDepth/2);
}
function finish(city,g,record){g.traverse(o=>{if(o.isMesh){o.castShadow=!o.userData.photoPanel;o.receiveShadow=true;}});batchRigidBody(g,true);city.scene.add(g);city.landmarks.push({...record,photoFacade:true});}

export function createLandmark(city,b){
 const c=polygonCenter(b.points),g=new THREE.Group();g.position.set(c.x,0,c.z);
 city.colliders.insert({points:b.points,height:32,mapped:true},b.points);
 const stone=plain(0xbab5a6),cornice=plain(0xd0c8b2),roof=plain(0x555e66),dark=plain(0x242b2c);
 if(b.id===98347976){
  g.rotation.y=1.34;const w=68,d=70,face=d/2+.035;fitToFootprint(g,b,w,d,1.34);
  // The photographed front and its solid roof must meet at the same depth.
  // Only the bulbous roof has a deep backing; the photographed finial stays thin.
  // Repeat a clear ribbed-metal sector over the receding roof surfaces. These
  // unseen surfaces remain approximate, but reuse the same photographic material.
  const governmentRoof=(x,y,width,height,depth,front)=>{
   const profile=[[-width/2,0],[-width*.47,height*.50],[-width*.37,height*.87],[-width*.22,height],[width*.22,height],[width*.37,height*.87],[width*.47,height*.5],[width/2,0]];
   const solid=new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(profile.map(p=>new THREE.Vector2(...p))),{depth,bevelEnabled:false}),roof);
   solid.position.set(x,y,front-depth);solid.castShadow=true;g.add(solid);
   const sections=Math.ceil(depth/3.2),step=depth/sections;
   for(let i=0;i<profile.length-1;i++){
    const a=profile[i],b=profile[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]),ox=-(b[1]-a[1])/len*.025,oy=(b[0]-a[0])/len*.025;
    for(let j=0;j<sections;j++){
     const za=front-j*step,zb=front-(j+1)*step,A=[x+a[0]+ox,y+a[1]+oy,za],B=[x+b[0]+ox,y+b[1]+oy,za],C=[x+b[0]+ox,y+b[1]+oy,zb],D=[x+a[0]+ox,y+a[1]+oy,zb];
     const ya=278-a[1]/height*49,yb=278-b[1]/height*49;
     photoTriangle(g,'government',[A,B,C],[[453,ya],[453,yb],[506,yb]]);
     photoTriangle(g,'government',[A,C,D],[[453,ya],[506,yb],[506,ya]]);
    }
   }
  };
  box(g,stone,0,7.8,0,w,15.6,d);trim(g,cornice,w,d,[.5,7.3,15.6]);
  // The central pavilion uses the actual three arches and upper balconies.
  panel(g,'government',0,8.5,face+.06,24,15.0,[[366,358],[741,358],[744,592],[361,592]]);
  for(const x of [-4.4,0,4.4])panel(g,'government',x,3.26,face+.13,3.05,5.25,rect(457,511,506,591));
  for(const side of [-1,1])for(let k=0;k<4;k++){
   const x=side*(14.6+k*5.15);
   panel(g,'government',x,8.08,face,5.15,14.2,[[317,401],[365,401],[365,589],[316,592]]);
  }
  panel(g,'government',0,17.65,face+.12,16.7,4.3,rect(433,287,678,356));
  const crown=[[439,288],[441,252],[450,231],[480,218],[522,213],[524,198],[539,191],[542,182],[579,182],[582,195],[600,206],[604,215],[636,218],[655,232],[668,253],[670,288]];
  cutout(g,'government',crown,0,23.2,face-.2,16.8,8.0,[433,177,678,291]);
  governmentRoof(0,19.3,16.2,5.25,14,face-.25);
  for(const x of [-29,29]){
   cutout(g,'government',[[943,348],[951,326],[966,307],[975,292],[985,292],[994,279],[1009,294],[1035,295],[1055,310],[1072,329],[1078,348]],x,20.25,face+.1,9.2,5.0,[940,279,1082,349]);
   panel(g,'government',x,15.6,face+.06,9.3,5.3,rect(940,347,1098,400));
   governmentRoof(x,17.8,8.7,3.85,10,face+.035);
  }
  // Rectified window bays continue around the sides; unseen rear elevations remain approximate.
  for(const side of [-1,1])for(let z=-30;z<31;z+=5.3)panel(g,'government',side*(w/2+.02),8.0,z,5.3,14.1,rect(317,403,365,590),side*Math.PI/2);
  for(let i=0;i<6;i++)box(g,stone,0,.12+i*.16,face+3.1-i*.44,22-i*.3,.20,5-i*.65);
  for(const side of [-1,1])for(let k=0;k<4;k++){
   const x=side*(14.6+k*5.15);box(g,cornice,x,7.35,face+.19,4.7,.22,.48);box(g,cornice,x,12.6,face+.12,3.5,.18,.30);
   box(g,stone,x+2.45,8.1,face+.1,.20,14.3,.26);
  }
  for(const x of [-10.8,-6.8,6.8,10.8])box(g,cornice,x,8.0,face+.17,.25,14.8,.34);
  for(let x=-33;x<34;x+=2.0){box(g,cornice,x,16.8,face,.18,1.1,.22);box(g,cornice,x,17.4,face,.38,.14,.4);}
  box(g,dark,0,29.8,25,.09,8,.09);city.flag(g,0,32.5,25);
  finish(city,g,{id:'gobierno',name:'Casa de Gobierno',...c});
 }else if(b.id===98715290){
  g.rotation.y=1.34;const blue=plain(0x92a6bc),cream=plain(0xd7cdb1),rose=plain(0xbb9786),base=plain(0x788398),w=20,d=56,face=28.46;fitToFootprint(g,b,w,d,1.34);
  box(g,blue,0,8.25,0,w,16.5,d);trim(g,rose,w,d,[.5,8.8,16.5]);box(g,blue,0,11,27.6,20,22,1);
  // Restored colours and visible detail from Cambeiro's April 2025 photograph.
  // Separate unoccluded bays avoid baking the foreground streetlamp into the wall.
  panel(g,'francisRestored',0,5.2,face+.03,6.1,8.4,[[201,628],[300,572],[300,906],[192,902]]);
  for(const side of [-1,1])panel(g,'francisRestored',side*6.6,4.85,face+.035,5.25,7.75,[[95,650],[145,631],[145,895],[76,890]]);
  panel(g,'francisRestored',0,15.1,face+.035,6.7,8.6,[[223,350],[300,296],[300,549],[211,580]]);
  for(const side of [-1,1])panel(g,'francisRestored',side*6.7,14.7,face+.035,5.3,7.5,[[113,436],[166,395],[158,580],[100,601]]);
  for(const x of [-9,-3.7,3.7,9]){
   for(const offset of [-.26,.26]){city.column(g,cream,x+offset,5.0,face+.24,.22,7.1);city.column(g,cream,x+offset,14.8,face+.19,.19,6.5);}
  }
  for(const y of [1.25,9.0,9.55,18.9,19.4,21.85]){box(g,rose,0,y,face+.14,20.4,.34,.68);box(g,cream,0,y+.24,face+.22,20.6,.13,.82);}
  box(g,base,0,.7,face+.02,20,1.1,.14);
  for(const x of [-6.6,0,6.6])box(g,dark,x,.7,face+.105,x===0?3.2:2.2,1.1,.05);
  box(g,blue,0,25.55,27.3,9.6,7.8,2);
  panel(g,'francisRestored',0,25.5,face+.04,9.4,7.25,[[234,126],[329,37],[332,233],[221,297]]);
  for(const x of [-4.4,4.4])city.column(g,cream,x,25.5,face+.3,.22,7.1);
  for(const y of [22.0,29.45]){box(g,rose,0,y,face+.16,10.3,.38,.68);box(g,cream,0,y+.28,face+.22,10.6,.16,.86);}
  const crestShape=new THREE.Shape([[-4.8,29.7],[-4.2,30.8],[-2.9,31.2],[-2.0,32.2],[0,33.4],[2.0,32.2],[2.9,31.2],[4.2,30.8],[4.8,29.7]].map(p=>new THREE.Vector2(...p)));
  const crest=new THREE.Mesh(new THREE.ExtrudeGeometry(crestShape,{depth:.38,bevelEnabled:false}),blue);crest.position.z=face-.28;g.add(crest);
  for(const x of [-4.7,4.7,-9.1,9.1]){const y=Math.abs(x)>5?23:31;city.column(g,cream,x,y,face,.2,1.0);const finial=new THREE.Mesh(new THREE.SphereGeometry(.27,12,8),cream);finial.position.set(x,y+.75,face);g.add(finial);}
  cross(g,0,34.1,face,cream);
  for(const side of [-1,1])for(let z=-21;z<23;z+=7.3){
   box(g,cream,side*10.05,9.4,z,.24,13.8,.58);
   panel(g,'francisRestored',side*10.035,10.7,z,6.6,11.2,[[113,436],[166,395],[158,580],[100,601]],side*Math.PI/2);
  }
  dome(g,plain(0x797e70),0,16.6,-7,8.6,9.7);cross(g,0,28.4,-7,dark);
  finish(city,g,{id:'sanfrancisco',name:'Iglesia San Francisco',...c});
 }else{
  g.rotation.y=Math.PI-.24;const cream=plain(0xd2cbb3),w=37,d=65,front=32.6;fitToFootprint(g,b,w,d,Math.PI-.24);
  box(g,cream,0,6.8,0,w,13.6,d);trim(g,cornice,w,d,[.7,12.7,13.7]);
  for(const side of [-1,1]){
   const x=side*13.45;box(g,cream,x,12.05,28.2,8.6,24.1,9.2);
   for(const y of [12.7,16.3,23.9])box(g,cornice,x,y,28.2,9.15,.43,9.7);
   panel(g,'cathedral',x,20.35,front+.29,8.65,7.05,rect(170,192,309,308));
   panel(g,'cathedral',x,15.0,front+.3,8.65,3.45,rect(176,308,307,365));
   for(let k=0;k<4;k++)panel(g,'cathedral',x-3.25+k*2.16,6.65,front+.3,2.16,12.95,rect(280,374,305,468));
   dome(g,plain(0x9c735e),x,24.2,28.2,4.45,6.35);cross(g,x,32.1,28.2,dark);
  }
  // Clear central portico from the photo; repeat its unobscured left bay for the right.
  panel(g,'cathedral',-5.5,6.55,front+.48,11.0,12.3,rect(329,530,469,719));
  panel(g,'cathedral',5.5,6.55,front+.48,11.0,12.3,[[469,530],[329,530],[329,719],[469,719]]);
  for(const x of [-2.0,2.0])panel(g,'cathedral',x,1.62,front+.56,2.0,.95,rect(448,598,454,614));
  box(g,cornice,0,13.0,front,23.4,.65,1.9);
  // The relief is from a separate detail photo; its perspective remains approximate.
  photoTriangle(g,'pediment',[[-11.6,13.45,front+.49],[11.6,13.45,front+.49],[0,18.8,front+.49]],[[87,707],[1090,282],[542,166]]);
  for(const side of [-1,1]){const beam=box(g,cornice,side*5.8,16.16,front+.43,12.9,.30,.55);beam.rotation.z=-side*Math.atan2(5.35,11.6);}
  for(const center of [-9,-3,3,9])for(const offset of [-.36,.36])city.column(g,cream,center+offset,6.8,front+.81,.29,11.8);
  box(g,cornice,0,.6,front+.7,23.6,.35,2.0);
  dome(g,plain(0x889c9f),0,14.0,-4,10.1,10.7);
  // The blue/white diamond drum remains a photographed feature of the central dome.
  cutout(g,'cathedral',[[407,377],[415,346],[435,320],[453,301],[480,290],[511,292],[536,309],[557,334],[565,369],[565,388],[406,388]],0,20.7,6.11,18.2,9.0,[402,288,569,390]);
  box(g,cream,0,26.8,-4,3.6,4.0,3.6);dome(g,plain(0x9e8972),0,28.8,-4,2.25,2);cross(g,0,32.3,-4,dark);
  for(const side of [-1,1])for(let z=-26;z<25;z+=6.5){box(g,cornice,side*18.57,7,z,.22,11.4,.65);panel(g,'cathedral',side*18.55,7,z+2.4,3.2,7.2,rect(358,552,410,716),side*Math.PI/2);}
  finish(city,g,{id:'catedral',name:'Catedral',...c});
 }
}

export function createHistoricHouse(city,points){
 const c=polygonCenter(points),g=new THREE.Group(),front={x:(points[0].x+points[1].x)/2,z:(points[0].z+points[1].z)/2};
 g.position.set(front.x-Math.sin(1.34)*11.8,0,front.z-Math.cos(1.34)*11.8);g.rotation.y=1.34;
 city.colliders.insert({points,height:8,mapped:true},points);
 g.scale.x=Math.hypot(points[1].x-points[0].x,points[1].z-points[0].z)/26;
 const white=plain(0xd5d2c7),tile=plain(0x756450);
 box(g,white,0,2.4,0,26,4.8,23);box(g,tile,0,4.85,0,26,.18,23);
 const outline=[[0,315],[99,315],[99,170],[281,155],[276,102],[778,82],[775,134],[997,126],[990,310],[1100,313],[1100,760],[0,752]];
 cutout(g,'historic',outline,0,4.36,11.82,14.9,8.4,[0,75,1100,768]);
 box(g,white,0,6.4,11.43,6.8,2.8,.58);
 // The 2023 view supplies the lateral wall and blue door. The right wing repeats the clean left sector.
 for(const side of [-1,1]){panel(g,'historicWide',side*10.23,2.53,11.84,5.55,4.72,side<0?[[6,206],[640,310],[640,570],[6,657]]:[[640,310],[6,206],[6,657],[640,570]]);box(g,white,side*10.25,4.98,11.5,5.5,.30,.75);}
 for(const x of [-10.8,10.8]){box(g,tile,x,5.25,0,4.6,.22,22);for(let k=0;k<10;k++)box(g,tile,x-2.1+k*.46,5.4,0,.13,.18,22);}
 finish(city,g,{id:'casa',name:'Casa Histórica',...c});
}

export {panel,rect,cutout,photoTriangle,mansard,plain};

export function rectifiedCutout(group,name,sourcePoints,x,y,z,w,h,quad,backingMaterial=null){
 const warp=homography(quad),[,iw,ih]=specs[name],points=sourcePoints.map(([x,y])=>{const[u,v]=warp.inverse(x,y);return new THREE.Vector2((u-.5)*w,(.5-v)*h);});
 if(backingMaterial){const backing=new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(points),{depth:.45,bevelEnabled:false}),backingMaterial);backing.position.set(x,y,z-.48);backing.castShadow=true;group.add(backing);}
 // A homography is nonlinear in UV space. Large triangles produce bent
 // windows even with correct corner coordinates; tessellate before sampling.
 const shape=new THREE.ShapeGeometry(new THREE.Shape(points)),initial=shape.toNonIndexed();let triangles=Array.from(initial.attributes.position.array);shape.dispose();initial.dispose();
 for(let level=0;level<4;level++){const refined=[];for(let i=0;i<triangles.length;i+=9){const a=triangles.slice(i,i+3),b=triangles.slice(i+3,i+6),c=triangles.slice(i+6,i+9),ab=a.map((v,j)=>(v+b[j])/2),bc=b.map((v,j)=>(v+c[j])/2),ca=c.map((v,j)=>(v+a[j])/2);refined.push(...a,...ab,...ca,...ab,...b,...bc,...ca,...bc,...c,...ab,...bc,...ca);}triangles=refined;}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(triangles,3));const pos=geo.attributes.position,uv=new THREE.Float32BufferAttribute(new Float32Array(pos.count*2),2);
 for(let i=0;i<pos.count;i++){const[u,v]=warp(pos.getX(i)/w+.5,.5-pos.getY(i)/h);uv.setXY(i,u/iw,1-v/ih);}geo.setAttribute('uv',uv);geo.computeVertexNormals();
 const m=new THREE.Mesh(geo,photo(name));m.position.set(x,y,z);m.userData.photoPanel=true;group.add(m);return m;
}
