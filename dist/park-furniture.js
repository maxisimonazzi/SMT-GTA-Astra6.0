import * as THREE from 'three';

// Forms observed in the 2025 Plaza Independencia photograph. Locations and
// dimensions are approximations; these are not an inventory of surveyed objects.
export function stoneBench(city,x,z,rotation){
 if(!city.clearFurniture({x,z},1.3))return;
 for(const side of [-1,1])city.cube(city.mats.curb,x+Math.cos(rotation)*side*.83,.27,z-Math.sin(rotation)*side*.83,.28,.42,.55,rotation,260);
 city.cube(city.mats.white,x,.54,z,2.45,.17,.65,rotation,260);
 const points=[[-1.23,-.33],[1.23,-.33],[1.23,.33],[-1.23,.33]].map(([u,v])=>({x:x+Math.cos(rotation)*u+Math.sin(rotation)*v,z:z-Math.sin(rotation)*u+Math.cos(rotation)*v}));
 city.colliders.insert({points,height:.64,kind:'prop'},points);
 city.parkFeatures.benches.push({x,z,rotation,type:'stone'});
}
export function woodenBench(city,x,z,rotation){
 if(!city.clearFurniture({x,z},1.3))return;
 const at=(mat,u,y,v,w,h,d)=>city.cube(mat,x+Math.cos(rotation)*u+Math.sin(rotation)*v,y,z-Math.sin(rotation)*u+Math.cos(rotation)*v,w,h,d,rotation,260);
 for(const u of [-.91,.91]){at(city.mats.curb,u,.31,0,.24,.48,.62);at(city.mats.metal,u,.86,-.27,.055,.72,.055);}
 for(let i=0;i<5;i++)at(city.mats.wood,0,.57,-.24+i*.12,2.6,.085,.095);
 for(let i=0;i<3;i++)at(city.mats.wood,0,.83+i*.14,-.29,2.6,.11,.065);
 const points=[[-1.3,-.34],[1.3,-.34],[1.3,.33],[-1.3,.33]].map(([u,v])=>({x:x+Math.cos(rotation)*u+Math.sin(rotation)*v,z:z-Math.sin(rotation)*u+Math.cos(rotation)*v}));
 city.colliders.insert({points,height:1.17,kind:'prop'},points);city.parkFeatures.benches.push({x,z,rotation,type:'wood'});
}
export function parkBin(city,x,z){
 if(!city.clearFurniture({x,z},.4))return;
 const body=new THREE.CylinderGeometry(.23,.22,.72,12);body.translate(x,.52,z);city.batch(body,city.mats.dark,x,z,260);
 const lip=new THREE.TorusGeometry(.235,.035,5,16);lip.rotateX(Math.PI/2);lip.translate(x,.89,z);city.batch(lip,city.mats.metal,x,z,260);
 city.cube(city.mats.metal,x,.15,z,.08,.3,.08,0,260);city.obstacle(x,z,.26,.92);
 city.parkFeatures.bins.push({x,z});
}
