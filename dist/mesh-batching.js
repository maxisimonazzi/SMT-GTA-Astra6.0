import * as THREE from 'three';

// Collapse the rigid parts of a vehicle by material. Wheels remain separate so
// steering and rotation are still animated, and brake-light materials stay live.
export function batchRigidBody(group,recursive=false) {
  const groups = new Map();
  const meshes=[];let inverse;
  if(recursive){group.updateMatrixWorld(true);inverse=group.matrixWorld.clone().invert();group.traverse(o=>{if(o.isMesh)meshes.push(o);});}else meshes.push(...group.children);
  for (const mesh of meshes) {
    if (!mesh.isMesh || Array.isArray(mesh.material)) continue;
    mesh.updateMatrix();
    const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    geometry.applyMatrix4(recursive?inverse.clone().multiply(mesh.matrixWorld):mesh.matrix);
    if (!groups.has(mesh.material)) groups.set(mesh.material, []);
    groups.get(mesh.material).push({mesh, geometry});
  }
  for (const [material, entries] of groups) {
    const total = entries.reduce((sum, e) => sum + e.geometry.attributes.position.count, 0);
    const geometry = new THREE.BufferGeometry();
    for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2]]) {
      const values = new Float32Array(total * size);
      let offset = 0;
      for (const {geometry: part} of entries) {
        const attribute = part.attributes[name];
        if (attribute) values.set(attribute.array, offset);
        offset += part.attributes.position.count * size;
      }
      geometry.setAttribute(name, new THREE.BufferAttribute(values, size));
    }
    const merged = new THREE.Mesh(geometry, material);
    merged.castShadow = entries.some(e => e.mesh.castShadow);
    merged.receiveShadow = true;
    merged.userData.photoPanel=entries.every(e=>e.mesh.userData.photoPanel);
    for (const {mesh, geometry: part} of entries) { mesh.removeFromParent(); part.dispose(); }
    group.add(merged);
  }
}
