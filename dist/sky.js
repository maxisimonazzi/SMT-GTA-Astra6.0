import * as THREE from 'three';

export function makeSky() {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: {
      top: {value: new THREE.Color(0x728f9b)}, bottom: {value: new THREE.Color(0xe5c99b)},
      sunDirection: {value: new THREE.Vector3(-1, .32, .15).normalize()},
      sunColor: {value: new THREE.Color(0xffd89b)}, sunPower: {value: 1}
    },
    vertexShader: `varying vec3 vPosition;
      void main() { vPosition=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec3 vPosition;
      uniform vec3 top, bottom, sunDirection, sunColor;
      uniform float sunPower;
      void main() {
        vec3 d=normalize(vPosition);
        vec3 c=mix(bottom,top,pow(max(d.y,0.0),.48));
        // Approximate western scenery, not surveyed topography. Rendering it
        // inside the sky avoids triangles clipped by the world's view distance.
        float azimuth=atan(d.z,-d.x);
        float west=1.-smoothstep(.65,1.2,abs(azimuth));
        float ridge=(.037+.008*sin(azimuth*7.)+.004*sin(azimuth*19.))*west;
        float ridgeNear=(.020+.004*sin(azimuth*12.+1.)) * west;
        float farMask=(1.-smoothstep(ridge-.001,ridge+.001,d.y))*west;
        float nearMask=(1.-smoothstep(ridgeNear-.001,ridgeNear+.001,d.y))*west;
        c=mix(c,mix(bottom,top,.45)*.83,farMask);
        c=mix(c,mix(bottom,top,.56)*.70,nearMask);
        float s=max(dot(d,sunDirection),0.0);
        c+=sunColor*pow(s,70.0)*.24*sunPower;
        c+=sunColor*smoothstep(.99965,.99985,s)*1.9*sunPower;
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(4300, 24, 14), material);
  mesh.renderOrder = -10;
  return mesh;
}
