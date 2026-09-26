// A park's OSM contour may follow the rounded lawn, excluding the paved corners.
// Reserve the entire oriented civic block from invented infill, including those
// corners. This does not change the mapped lawn, paths or surveyed buildings.
export function plazaEnvelope(points,margin=3.2){
 let best=null;
 for(let i=0;i<points.length-1;i++){
  const a=points[i],b=points[i+1],length=Math.hypot(b.x-a.x,b.z-a.z);if(length<1)continue;
  const ux=(b.x-a.x)/length,uz=(b.z-a.z)/length,vx=-uz,vz=ux;
  const us=points.map(p=>p.x*ux+p.z*uz),vs=points.map(p=>p.x*vx+p.z*vz);
  const loU=Math.min(...us),hiU=Math.max(...us),loV=Math.min(...vs),hiV=Math.max(...vs),area=(hiU-loU)*(hiV-loV);
  if(!best||area<best.area)best={area,ux,uz,vx,vz,loU,hiU,loV,hiV};
 }
 if(!best)return points;
 const {ux,uz,vx,vz,loU,hiU,loV,hiV}=best;
 return [[loU-margin,loV-margin],[hiU+margin,loV-margin],[hiU+margin,hiV+margin],[loU-margin,hiV+margin]].map(([u,v])=>({x:u*ux+v*vx,z:u*uz+v*vz}));
}
export function plazaEnvelopes(map){return map.parks.filter(p=>/^Plaza\b/i.test(p.tags.name||'')).map(p=>({id:p.id,name:p.tags.name,points:plazaEnvelope(p.points)}));}
