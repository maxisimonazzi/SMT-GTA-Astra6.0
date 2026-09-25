import * as THREE from 'three';

// World-space UVs remain continuous across tile boundaries and intersections.
export function buildGround(city, data) {
  const paint = Object.fromEntries(['white', 'yellow'].map(name => {
    const material = city.mats[name].clone();
    material.polygonOffset = true; material.polygonOffsetFactor = -2; material.polygonOffsetUnits = -2;
    return [name, material];
  }));
  for (const tile of data.tiles) {
    const shapes = tile.polygons.map(([outer, ...holes]) => {
      const points = ring => ring.map(([x, z]) => new THREE.Vector2(x, -z));
      const shape = new THREE.Shape(points(outer));
      shape.holes = holes.map(ring => new THREE.Path(points(ring)));
      return shape;
    });
    const geometry = new THREE.ShapeGeometry(shapes);
    geometry.rotateX(-Math.PI / 2);
    geometry.translate(0, tile.y, 0);
    const pos = geometry.attributes.position, uv = geometry.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 8, -pos.getZ(i) / 8);
    const mesh = new THREE.Mesh(geometry, paint[tile.material] || city.mats[tile.material]);
    mesh.name = `ground:${tile.material}:${tile.x},${tile.z}`;
    mesh.receiveShadow = true;
    mesh.userData.groundLayer = tile.material;
    city.scene.add(mesh);
  }
}
