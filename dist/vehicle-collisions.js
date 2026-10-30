// Bumpers and wheels define the contact hull. Small mirror protrusions do not
// inflate the whole side of the car. Dimensions follow the rendered vehicles.
const CAR={halfWidth:1,halfLength:2.35,corner:.16},BUS={halfWidth:1.24,halfLength:4.225,corner:.10};
const size=car=>car.bus?BUS:CAR;
export function vehicleHull(car){
 const {halfWidth:w,halfLength:l,corner:c}=size(car),s=Math.sin(car.heading),cos=Math.cos(car.heading);
 return [[-w+c,-l],[w-c,-l],[w,-l+c],[w,l-c],[w-c,l],[-w+c,l],[-w,l-c],[-w,-l+c]].map(([x,z])=>({x:car.x+x*cos+z*s,z:car.z-x*s+z*cos}));
}
export function vehicleContact(a,b){
 const sa=size(a),sb=size(b),radius=Math.hypot(sa.halfWidth,sa.halfLength)+Math.hypot(sb.halfWidth,sb.halfLength);
 if((a.x-b.x)**2+(a.z-b.z)**2>radius*radius)return null;
 const ap=vehicleHull(a),bp=vehicleHull(b);let best=null;
 for(const points of [ap,bp])for(let i=0;i<4;i++){
  const p=points[i],q=points[(i+1)%points.length],length=Math.hypot(q.x-p.x,q.z-p.z),nx=-(q.z-p.z)/length,nz=(q.x-p.x)/length;
  let minA=Infinity,maxA=-Infinity,minB=Infinity,maxB=-Infinity;
  for(const p of ap){const d=p.x*nx+p.z*nz;minA=Math.min(minA,d);maxA=Math.max(maxA,d);}
  for(const p of bp){const d=p.x*nx+p.z*nz;minB=Math.min(minB,d);maxB=Math.max(maxB,d);}
  const positive=maxB-minA,negative=maxA-minB;
  if(positive<=1e-7||negative<=1e-7)return null;
  const sign=positive<negative?1:-1,depth=Math.min(positive,negative);
  if(!best||depth<best.depth)best={nx:nx*sign,nz:nz*sign,depth};
 }
 return best;
}

export function resolveVehicleContact(car,other,contact=vehicleContact(car,other)){
 if(!contact)return null;
 const {nx,nz,depth}=contact,fx=Math.sin(car.heading),fz=Math.cos(car.heading);
 car.x+=nx*(depth+.006);car.z+=nz*(depth+.006);
 const vx=fx*car.speed+(car.impactVX||0),vz=fz*car.speed+(car.impactVZ||0);
 const ox=Math.sin(other.heading)*other.speed+(other.impactVX||0),oz=Math.cos(other.heading)*other.speed+(other.impactVZ||0);
 const closing=-((vx-ox)*nx+(vz-oz)*nz),impact=Math.max(0,closing);
 if(closing>0){
  const restitution=closing>3?.12:0,impulse=closing*(1+restitution),nextX=vx+nx*impulse,nextZ=vz+nz*impulse;
  // Keep the tangential component; residual sideways motion uses the existing
  // impact velocity channel instead of flipping the engine speed every tick.
  car.speed=nextX*fx+nextZ*fz;car.impactVX=nextX-fx*car.speed;car.impactVZ=nextZ-fz*car.speed;
  if(closing>5&&Math.abs(fx*nx+fz*nz)>.7)car.reboundTime=Math.max(car.reboundTime||0,.12);
 }
 return {nx,nz,depth,impact};
}
