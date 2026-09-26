import * as THREE from 'three';

// Shared, smoothly shaded anatomy; one articulated skeleton per pedestrian.
// Proportions are deliberately modest so silhouettes read well at street scale.
const palettes=[
 [0xc39070,0x617d83,0x293e50,0x292624,0x312722],
 [0xe0b08a,0xc1ab8a,0x454845,0x393734,0x37291f],
 [0x9c694e,0x934738,0x293b49,0x22282a,0x201d1a],
 [0xbf8c69,0x718373,0x3a4345,0x37322d,0x4b3528],
 [0xd9ad87,0xd4d0bd,0x2e3f59,0x303737,0x28221f],
 [0xb98767,0x5e7194,0x514946,0x2f2928,0x47322a],
 [0xd1a17d,0xab8f57,0x334649,0x373c39,0x28211e]
];
const skinMaterial=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.87}),paletteGeometries=[];
function coloredGeometry(index){
 if(paletteGeometries[index])return paletteGeometries[index];
 const base=anatomy(),geometry=new THREE.BufferGeometry(),colors=new Float32Array(base.attributes.position.count*3),palette=[...palettes[index],0xeee6d8,0x292720].map(c=>new THREE.Color(c));
 // Only colors differ between variants. Positions, normals and skin weights
 // remain shared, and all body parts render in a single draw per pass.
 for(const [name,attribute] of Object.entries(base.attributes))geometry.setAttribute(name,attribute);
 for(const group of base.groups){const c=palette[group.materialIndex];for(let i=group.start;i<group.start+group.count;i++){colors[i*3]=c.r;colors[i*3+1]=c.g;colors[i*3+2]=c.b;}}
 geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));geometry.boundingSphere=base.boundingSphere;paletteGeometries[index]=geometry;return geometry;
}
const joints=[
 [-1,0,0,0],[0,0,.94,0],[1,0,.27,0],[2,0,.18,0],[3,0,.12,0],[4,0,.10,0],
 [1,-.115,-.04,0],[6,0,-.40,0],[7,0,-.40,0],
 [1,.115,-.04,0],[9,0,-.40,0],[10,0,-.40,0],
 [3,-.235,0,0],[12,-.035,-.29,0],[13,0,-.26,0],
 [3,.235,0,0],[15,.035,-.29,0],[16,0,-.26,0]
];
let sharedGeometry;
function anatomy(){
 if(sharedGeometry)return sharedGeometry;
 const parts=Array.from({length:7},()=>[]);
 function add(geo,material,bone,matrix){
  const g=geo.index?geo.toNonIndexed():geo;g.applyMatrix4(matrix);
  const n=g.attributes.position.count,indices=new Uint16Array(n*4),weights=new Float32Array(n*4);
  for(let i=0;i<n;i++){indices[i*4]=bone;weights[i*4]=1;}
  g.setAttribute('skinIndex',new THREE.BufferAttribute(indices,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(weights,4));parts[material].push(g);
 }
 function ellipsoid(x,y,z,sx,sy,sz,material,bone,segments=12,rings=8,theta=Math.PI){
  const matrix=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion(),new THREE.Vector3(sx,sy,sz));
  add(new THREE.SphereGeometry(1,segments,rings,0,Math.PI*2,0,theta),material,bone,matrix);
 }
 function limb(a,b,r,material,bone){
  const from=new THREE.Vector3(...a),to=new THREE.Vector3(...b),direction=to.clone().sub(from),len=direction.length();
  const matrix=new THREE.Matrix4().compose(from.add(to).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize()),new THREE.Vector3(1,1,1));
  add(new THREE.CapsuleGeometry(r,Math.max(.01,len-r*2),3,8),material,bone,matrix);
 }
 const profile=[[.14,.97],[.17,1.05],[.19,1.21],[.218,1.35],[.195,1.405],[.11,1.445]].map(p=>new THREE.Vector2(...p));
 add(new THREE.LatheGeometry(profile,16),1,3,new THREE.Matrix4().makeScale(1,1,.63));
 ellipsoid(0,.975,0,.178,.135,.12,2,1);limb([0,1.41,0],[0,1.59,0],.064,0,4);
 ellipsoid(0,1.69,0,.135,.178,.122,0,5,16,12);
 ellipsoid(0,1.702,-.013,.139,.177,.123,4,5,16,8,Math.PI*.56);
 for(const side of [-1,1]){
  const leg=side<0?6:9,arm=side<0?12:15,x=side*.115;
  limb([x,.93,0],[x,.50,0],.085,2,leg);limb([x,.51,0],[x,.12,.012],.063,2,leg+1);
  ellipsoid(x,.50,0,.074,.075,.073,2,leg+1);ellipsoid(x,.068,.057,.083,.067,.153,3,leg+2);
  limb([side*.208,1.386,0],[side*.257,1.20,0],.081,1,arm);
  limb([side*.249,1.265,0],[side*.270,1.10,0],.056,0,arm);
  limb([side*.270,1.105,0],[side*.270,.857,.005],.044,0,arm+1);
  ellipsoid(side*.270,.822,.008,.043,.068,.035,0,arm+2);
  ellipsoid(side*.236,.833,.027,.021,.039,.025,0,arm+2);
  ellipsoid(side*.132,1.69,0,.029,.047,.031,0,5,8,6);
  ellipsoid(side*.047,1.723,.113,.026,.012,.009,5,5,10,6);
  ellipsoid(side*.047,1.722,.121,.010,.010,.004,6,5,8,6);
  limb([side*.022,1.75,.114],[side*.070,1.75,.110],.008,4,5);
 }
 ellipsoid(0,1.684,.119,.021,.034,.038,0,5,10,8);
 ellipsoid(0,1.638,.111,.037,.006,.006,4,5,10,6);
 const total=parts.flat().reduce((n,g)=>n+g.attributes.position.count,0),geo=new THREE.BufferGeometry();
 for(const [name,size,Type] of [['position',3,Float32Array],['normal',3,Float32Array],['uv',2,Float32Array],['skinIndex',4,Uint16Array],['skinWeight',4,Float32Array]]){
  const values=new Type(total*size);let offset=0;for(const g of parts.flat()){values.set(g.attributes[name].array,offset);offset+=g.attributes.position.count*size;}geo.setAttribute(name,new THREE.BufferAttribute(values,size));
 }
 let offset=0;parts.forEach((list,i)=>{const count=list.reduce((n,g)=>n+g.attributes.position.count,0);geo.addGroup(offset,count,i);offset+=count;list.forEach(g=>g.dispose());});
 geo.computeBoundingSphere();sharedGeometry=geo;return geo;
}
export function makePerson(seed=0){
 const group=new THREE.Group(),bones=joints.map(()=>new THREE.Bone());
 joints.forEach(([parent,x,y,z],i)=>{bones[i].position.set(x,y,z);if(parent>=0)bones[parent].add(bones[i]);});
 const mesh=new THREE.SkinnedMesh(coloredGeometry(Math.abs(seed)%palettes.length),skinMaterial);mesh.add(bones[0]);mesh.bind(new THREE.Skeleton(bones));mesh.castShadow=true;mesh.receiveShadow=true;mesh.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.95,0),1.5);mesh.frustumCulled=true;group.add(mesh);
 const height=.94+(seed%7)*.019,build=.94+(seed%5)*.035;group.scale.set(build,height,build);
 group.userData={seed,bones,body:mesh,rig:'articulated'};return group;
}
export function animatePerson(mesh,t,speed,heading){
 mesh.rotation.y=heading;const b=mesh.userData.bones,phase=t*8+mesh.userData.seed,amplitude=Math.min(1,Math.max(0,speed)/2.3),s=Math.sin(phase);
 b[0].position.y=Math.abs(Math.cos(phase))*.024*amplitude;b[3].rotation.z=-s*.025*amplitude;b[3].scale.y=1+Math.sin(t*2+mesh.userData.seed)*.004;
 for(const [leg,arm,sign] of [[6,12,1],[9,15,-1]]){
  const swing=s*sign;b[leg].rotation.x=swing*.60*amplitude;b[leg+1].rotation.x=Math.max(0,-swing)*.88*amplitude;b[leg+2].rotation.x=-Math.max(0,-swing)*.25*amplitude;
  b[arm].rotation.x=-swing*.43*amplitude;b[arm].rotation.z=sign*.055;b[arm+1].rotation.x=-.12-Math.max(0,swing)*.32*amplitude;
 }
 b[5].rotation.y=Math.sin(t*.65+mesh.userData.seed)*.04;
}
