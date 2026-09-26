import * as THREE from 'three';
import {SSAOPass} from './vendor/addons/postprocessing/SSAOPass.js';

const right = new THREE.Vector3(), up = new THREE.Vector3(), direction = new THREE.Vector3(), center = new THREE.Vector3();
const worldUp = new THREE.Vector3(0, 1, 0);

// Keep the directional shadow projection aligned to the same world texel grid.
export function stabilizeSun(sun, focus) {
  direction.copy(sun.userData.direction).normalize();
  right.crossVectors(worldUp, direction).normalize();
  up.crossVectors(direction, right);
  center.set(focus.x, 0, focus.z);
  const step = (sun.shadow.camera.right - sun.shadow.camera.left) / sun.shadow.mapSize.x;
  const x = Math.round(center.dot(right) / step) * step;
  const y = Math.round(center.dot(up) / step) * step;
  const z = Math.round(center.dot(direction) / step) * step;
  sun.target.position.copy(right).multiplyScalar(x).addScaledVector(up, y).addScaledVector(direction, z);
  sun.position.copy(sun.target.position).add(sun.userData.direction);
}

export class StableSSAOPass extends SSAOPass {
  updateExclusions() {
    this.excluded = [];
    this.scene.traverse(object => {
      const material = object.material;
      // The normal override cannot reproduce alpha-tested leaves or translucent
      // markers. Exclude them so their rectangular cards do not occlude the city.
      if (object.isMesh && (material?.alphaTest > 0 || material?.transparent || material?.isShaderMaterial)) this.excluded.push(object);
    });
  }
  render(...args) {
    const u = this.ssaoMaterial.uniforms;
    u.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix);
    u.cameraInverseProjectionMatrix.value.copy(this.camera.projectionMatrixInverse);
    u.cameraNear.value = this.camera.near;
    u.cameraFar.value = this.camera.far;
    super.render(...args);
  }
  _renderOverride(...args) {
    const saved = (this.excluded || []).map(object => [object, object.visible]);
    const renderer=args[0],shadows=renderer.shadowMap.autoUpdate,world=this.scene.matrixWorldAutoUpdate;
    // RenderPass already updated world transforms and the shadow map this frame.
    renderer.shadowMap.autoUpdate=false;this.scene.matrixWorldAutoUpdate=false;
    try {
      for (const [object] of saved) object.visible = false;
      super._renderOverride(...args);
    } finally {
      for (const [object, visible] of saved) object.visible = visible;
      renderer.shadowMap.autoUpdate=shadows;this.scene.matrixWorldAutoUpdate=world;
    }
  }
}
