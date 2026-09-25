import * as THREE from 'three';
import {box} from './actors.js';
import {polygonCenter} from './core.js';

// Photo coordinates refer to inspection previews, not edited bitmap assets.
// The original photographs are retained; UV projection rectifies each visible panel.
const loader = new THREE.TextureLoader(), materials = new Map(), pendingPhotos=[];
export const waitForLandmarkTextures=()=>Promise.all(pendingPhotos);
const specs = {
 government: ['gobierno-photo.jpg',1100,825],
 historic: ['casa-photo.jpg',1100,825],
 cathedral: ['catedral-photo.jpg',1100,825],
 francis: ['sf-porras.jpg',1067,800]
};
function photo(name){
 if(materials.has(name))return materials.get(name);
 let ready;pendingPhotos.push(new Promise(resolve=>{ready=resolve;}));
 const [file]=specs[name],map=loader.load('./assets/'+file,ready,undefined,ready);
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
 const a=rows.map(r=>r[8]);return(u,v)=>{const d=a[6]*u+a[7]*v+1;return[(a[0]*u+a[1]*v+a[2])/d,(a[3]*u+a[4]*v+a[5])/d];};
}
function panel(group,name,x,y,z,w,h,quad,rotation=0){
 const geo=new THREE.PlaneGeometry(w,h,16,16),uv=geo.attributes.uv,[,iw,ih]=specs[name],warp=homography(quad);
 for(let i=0;i<uv.count;i++){const [u,v]=warp(uv.getX(i),1-uv.getY(i));uv.setXY(i,u/iw,1-v/ih);}
 const m=new THREE.Mesh(geo,photo(name));m.position.set(x,y,z);m.rotation.y=rotation;m.userData.photoPanel=true;m.castShadow=false;m.receiveShadow=true;group.add(m);return m;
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
function finish(city,g,record){g.traverse(o=>{if(o.isMesh){o.castShadow=!o.userData.photoPanel;o.receiveShadow=true;}});city.scene.add(g);city.landmarks.push({...record,photoFacade:true});}

export function createLandmark(city,b){
 const c=polygonCenter(b.points),g=new THREE.Group();g.position.set(c.x,0,c.z);
 city.colliders.insert({points:b.points,height:32,mapped:true},b.points);
 const stone=plain(0xbab5a6),cornice=plain(0xd0c8b2),roof=plain(0x555e66),dark=plain(0x242b2c);
 if(b.id===98347976){
  g.rotation.y=1.34;const w=68,d=70,face=d/2+.035;fitToFootprint(g,b,w,d,1.34);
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
  mansard(g,roof,0,19.0,22,16.2,7.7,14);
  for(const x of [-29,29]){
   cutout(g,'government',[[943,348],[951,326],[966,307],[975,292],[985,292],[994,279],[1009,294],[1035,295],[1055,310],[1072,329],[1078,348]],x,20.25,face+.1,9.2,5.0,[940,279,1082,349]);
   panel(g,'government',x,15.6,face+.06,9.3,5.3,rect(940,347,1098,400));
   mansard(g,roof,x,17.9,28,8.7,4.7,10);
  }
  // Rectified window bays continue around the sides; unseen rear elevations remain approximate.
  for(const side of [-1,1])for(let z=-30;z<31;z+=5.3)panel(g,'government',side*(w/2+.02),8.0,z,5.3,14.1,rect(317,403,365,590),side*Math.PI/2);
  for(let i=0;i<6;i++)box(g,stone,0,.12+i*.16,face+3.1-i*.44,22-i*.3,.20,5-i*.65);
  for(let x=-33;x<34;x+=2.0){box(g,cornice,x,16.8,face,.18,1.1,.22);box(g,cornice,x,17.4,face,.38,.14,.4);}
  box(g,dark,0,29.8,25,.09,8,.09);city.flag(g,0,32.5,25);
  finish(city,g,{id:'gobierno',name:'Casa de Gobierno',...c});
 }else if(b.id===98715290){
  g.rotation.y=1.34;const ochre=plain(0xb89a66),cream=plain(0xd7c29d),w=20,d=56,face=28.46;fitToFootprint(g,b,w,d,1.34);
  box(g,ochre,0,8.25,0,w,16.5,d);trim(g,cream,w,d,[.5,8.8,16.5]);
  // Licensed 2007 photograph: ochre facade predates the recent blue restoration.
  box(g,ochre,0,11,27.6,20,22,1);
  panel(g,'francis',0,11.8,face,20,20.2,[[618,311],[944,349],[963,675],[628,687]]);
  box(g,plain(0x63503c),0,.83,face+.01,20,1.65,.12);
  for(const x of [-6.2,0,6.2])box(g,dark,x,.83,face+.08,3.5,1.65,.10);
  box(g,ochre,0,25.55,27.3,9.6,7.8,2);
  panel(g,'francis',0,25.2,face+.04,9.6,8.4,[[702,180],[848,212],[868,337],[716,301]]);
  cutout(g,'francis',[[705,158],[704,143],[718,128],[733,127],[738,118],[756,110],[758,96],[770,97],[773,111],[788,119],[790,135],[811,143],[816,166],[824,185],[819,201]],0,30.1,face+.02,8.8,5.2,[699,91,827,204]);
  cross(g,0,34.1,face,dark);
  for(const side of [-1,1])for(let z=-21;z<23;z+=7.3){
   box(g,cream,side*10.05,9.4,z,.24,13.8,.58);
   panel(g,'francis',side*10.035,10.7,z,6.6,11.2,[[487,337],[604,313],[615,495],[490,480]],side*Math.PI/2);
  }
  dome(g,plain(0x767765),0,16.6,-7,8.6,9.7);cross(g,0,28.4,-7,dark);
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
  const left=[[323,484],[532,405],[532,484]];
  const triangle=cutout(g,'cathedral',left,-5.75,16.0,front+.45,11.5,5.35,[323,405,532,484]);
  const right=triangle.clone();right.geometry=triangle.geometry.clone();right.scale.x=-1;right.position.x=5.75;right.material=triangle.material.clone();right.material.side=THREE.DoubleSide;g.add(right);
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
 const white=plain(0xd5d2c7),tile=plain(0x756450);
 box(g,white,0,2.4,0,26,4.8,23);box(g,tile,0,4.85,0,26,.18,23);
 const outline=[[0,315],[99,315],[99,170],[281,155],[276,102],[778,82],[775,134],[997,126],[990,310],[1100,313],[1100,760],[0,752]];
 cutout(g,'historic',outline,0,4.36,11.82,14.9,8.4,[0,75,1100,768]);
 box(g,white,0,6.4,11.43,6.8,2.8,.58);
 // The source photo covers the portal and two windows. Unseen wings stay plain.
 for(const side of [-1,1]){box(g,white,side*10.25,4.98,11.5,5.5,.45,.75);box(g,white,side*10.25,.40,11.6,5.5,.65,.42);}
 finish(city,g,{id:'casa',name:'Casa Histórica',...c});
}
