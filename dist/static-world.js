import * as THREE from 'three';

class StaticCell extends THREE.Group{
 updateMatrixWorld(force){if(!this.frozen)super.updateMatrixWorld(force);}
}

// Keep static transforms out of the per-frame scene walk. Instance matrices
// remain mutable: falling trees and posts still update their GPU buffers.
export class StaticWorld{
 constructor(scene){
  this.cells=[];this.frustum=new THREE.Frustum();this.matrix=new THREE.Matrix4();
  const groups=new Map(),roots=[...scene.children];
  scene.updateMatrixWorld(true);
  for(const object of roots){
   const sphere=new THREE.Box3().setFromObject(object).getBoundingSphere(new THREE.Sphere());
   const range=object.userData.drawDistance||Infinity;
   const key=`${Math.floor(sphere.center.x/160)},${Math.floor(sphere.center.z/160)}:${range}`;
   let cell=groups.get(key);
   if(!cell){cell=new StaticCell();cell.name='city-cell:'+key;cell.range=range;groups.set(key,cell);scene.add(cell);}
   cell.add(object);
  }
  for(const cell of groups.values()){
   cell.updateMatrixWorld(true);
   cell.bounds=new THREE.Box3().setFromObject(cell).getBoundingSphere(new THREE.Sphere());
   cell.bounds.radius+=16; // Include falling vegetation and street furniture.
   cell.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false;});
   cell.frozen=true;this.cells.push(cell);
  }
  scene.matrixAutoUpdate=false;
 }
 update(camera,sun,quality){
  camera.updateMatrixWorld();sun.updateMatrixWorld();sun.target.updateMatrixWorld();sun.shadow.updateMatrices(sun);
  this.frustum.setFromProjectionMatrix(this.matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  const shadow=sun.shadow.getFrustum(),factor=quality==='low'?.65:quality==='medium'?.85:1;
  for(const cell of this.cells){
   const inRange=cell.range===Infinity||camera.position.distanceTo(cell.bounds.center)-cell.bounds.radius<cell.range*factor;
   cell.visible=inRange&&(this.frustum.intersectsSphere(cell.bounds)||(sun.castShadow&&shadow.intersectsSphere(cell.bounds)));
  }
 }
}
