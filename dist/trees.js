import * as THREE from 'three';
import {TREE_BREAK_SPEED, PALM_BREAK_SPEED, sweptTreeImpact} from './tree-physics.js';

export class TreeSystem {
  constructor(city) { this.city=city; this.records=[]; this.falling=new Set(); this.brokenCount=0; }
  register(x,z,height,palm=false,radius=palm?.24:.23) {
    const points=Array.from({length:10},(_,i)=>({x:x+Math.sin(i*Math.PI/5)*radius,z:z+Math.cos(i*Math.PI/5)*radius}));
    const tree={id:this.records.length,x,z,height,radius,palm,parts:[],broken:false,breakSpeed:palm?PALM_BREAK_SPEED:TREE_BREAK_SPEED};
    tree.collider={points,height,kind:'tree',active:true,tree};
    this.city.colliders.insert(tree.collider,points);this.records.push(tree);
    tree.stump=this.city.instance('tree-stumps',new THREE.CylinderGeometry(1,1,1,10),this.city.mats.wood,x,.20,z,.00001,.00001,.00001);
    return tree;
  }
  hitVehicle(before,after) {
    const midpoint={x:(before.x+after.x)/2,z:(before.z+after.z)/2}, radius=4+Math.hypot(after.x-before.x,after.z-before.z);
    let count=0, strongest=0;
    for(const collider of this.city.colliders.near(midpoint,radius)) {
      if(collider.kind!=='tree')continue;
      const tree=collider.tree, impact=sweptTreeImpact(tree,before,after);
      if(!impact||impact.speed<tree.breakSpeed)continue;
      tree.broken=true;tree.collider.active=false;tree.age=0;tree.axis=new THREE.Vector3(impact.dz,0,-impact.dx);this.falling.add(tree);
      strongest=Math.max(strongest,impact.speed);this.brokenCount++;count++;
      const stump=new THREE.Matrix4().compose(new THREE.Vector3(tree.x,.20,tree.z),new THREE.Quaternion(),new THREE.Vector3(tree.radius*1.15,.4,tree.radius*1.15));
      tree.stump.mesh.setMatrixAt(tree.stump.index,stump);tree.stump.mesh.instanceMatrix.needsUpdate=true;
    }
    return {count,impact:strongest};
  }
  update(dt) {
    if(!this.falling.size)return;
    const touched=new Set(), rotation=new THREE.Matrix4(), pivot=new THREE.Matrix4(), matrix=new THREE.Matrix4();
    for(const tree of this.falling) {
      tree.age+=dt;const t=Math.min(1,tree.age/1.35);
      // Accelerate under gravity and settle with a small impact bounce.
      const settled=Math.PI/2-.015;let angle=settled*t*t;
      if(t===1)angle=settled-Math.abs(Math.sin((tree.age-1.35)*13))*.09*Math.exp(-(tree.age-1.35)*5);
      rotation.makeRotationAxis(tree.axis,angle);
      pivot.makeTranslation(tree.x,.35,tree.z).multiply(rotation).multiply(new THREE.Matrix4().makeTranslation(-tree.x,-.35,-tree.z));
      for(const part of tree.parts){matrix.copy(pivot).multiply(part.matrix);part.mesh.setMatrixAt(part.index,matrix);touched.add(part.mesh);}
      if(tree.age>2.6)this.falling.delete(tree);
    }
    for(const mesh of touched)mesh.instanceMatrix.needsUpdate=true;
  }
}
