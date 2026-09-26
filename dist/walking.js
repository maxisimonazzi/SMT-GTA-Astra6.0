import {angleDiff, lerp} from './core.js';

export function walkingDirection(input, cameraHeading) {
  let right = Number(!!input.right) - Number(!!input.left);
  let forward = Number(!!input.forward) - Number(!!input.back);
  const length = Math.hypot(right, forward);
  if (!length) return {x: 0, z: 0};
  right /= length; forward /= length;
  // Three's camera looks down local -Z: screen-right is forward cross world-up.
  return {x: -Math.cos(cameraHeading) * right + Math.sin(cameraHeading) * forward,
    z: Math.sin(cameraHeading) * right + Math.cos(cameraHeading) * forward};
}

export function stepWalker(foot, input, cameraHeading, dt) {
  const direction = walkingDirection(input, cameraHeading), speed = input.run ? 5.2 : 2.65;
  const moving = direction.x !== 0 || direction.z !== 0, blend = 1 - Math.exp(-(moving ? 16 : 24) * dt);
  foot.vx = lerp(foot.vx || 0, direction.x * speed, blend);
  foot.vz = lerp(foot.vz || 0, direction.z * speed, blend);
  if (!moving && Math.hypot(foot.vx, foot.vz) < .025) foot.vx = foot.vz = 0;
  foot.x += foot.vx * dt; foot.z += foot.vz * dt;
  if (moving) foot.heading = (foot.heading || 0) + angleDiff(Math.atan2(direction.x, direction.z), foot.heading || 0) * (1 - Math.exp(-16 * dt));
  return Math.hypot(foot.vx, foot.vz);
}

export function vehicleFootprint(car, width = 1.87, length = 4.45) {
  const s = Math.sin(car.heading), c = Math.cos(car.heading);
  return [[-width/2,-length/2],[width/2,-length/2],[width/2,length/2],[-width/2,length/2]].map(([x,z]) => ({x:car.x+c*x+s*z,z:car.z-s*x+c*z}));
}
