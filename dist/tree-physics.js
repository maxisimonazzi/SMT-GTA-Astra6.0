export const TREE_BREAK_SPEED = 12.5; // 45 km/h of impact normal to the trunk.
export const PALM_BREAK_SPEED = 16.67; // 60 km/h.

export function sweptTreeImpact(tree, before, after, radius = .94) {
  if (tree.broken) return null;
  let best = null;
  for (const along of [-1.25, 0, 1.25]) {
    const ax = before.x + Math.sin(before.heading) * along, az = before.z + Math.cos(before.heading) * along;
    const bx = after.x + Math.sin(after.heading) * along, bz = after.z + Math.cos(after.heading) * along;
    const dx = bx-ax, dz = bz-az, a = dx*dx+dz*dz;
    if (a < 1e-10) continue;
    const ox = ax-tree.x, oz = az-tree.z, r = radius+tree.radius;
    const b = 2*(ox*dx+oz*dz), c = ox*ox+oz*oz-r*r, discriminant = b*b-4*a*c;
    if (discriminant < 0) continue;
    const t = c <= 0 ? 0 : (-b-Math.sqrt(discriminant))/(2*a);
    if (t < 0 || t > 1) continue;
    let nx = ax+dx*t-tree.x, nz = az+dz*t-tree.z;
    const len = Math.hypot(nx,nz) || 1;
    nx /= len; nz /= len;
    const travel = Math.sqrt(a), speed = Math.abs(after.speed)*Math.max(0,-(nx*dx+nz*dz)/travel);
    if (!best || speed > best.speed) best = {speed, dx:dx/travel, dz:dz/travel, nx, nz, t};
  }
  return best;
}
