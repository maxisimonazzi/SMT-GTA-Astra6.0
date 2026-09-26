export const POLE_BREAK_SPEED=23.62; // 85 km/h normal to a lamp post; palms break at 60.

export function reboundVehicle(car,before,impact,restitution=.53){
 const fx=Math.sin(car.heading),fz=Math.cos(car.heading),vx=fx*car.speed+(car.impactVX||0),vz=fz*car.speed+(car.impactVZ||0);
 const inward=vx*impact.nx+vz*impact.nz;if(inward>=0)return false;
 const rx=vx-(1+restitution)*inward*impact.nx,rz=vz-(1+restitution)*inward*impact.nz;
 car.x=before.x+impact.nx*.055;car.z=before.z+impact.nz*.055;
 car.speed=rx*fx+rz*fz;car.impactVX=rx-fx*car.speed;car.impactVZ=rz-fz*car.speed;
 car.reboundTime=.42;car.steer*=.5;return true;
}
