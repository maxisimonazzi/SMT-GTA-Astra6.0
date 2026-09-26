import * as THREE from 'three';

// Eight facade styles share one material and one draw per block. Explicit
// gradients preserve mipmaps at repeat seams; inset gutters prevent bleeding
// from the neighboring style as the camera recedes.
function atlas(textures){
 const canvas=document.createElement('canvas');canvas.width=4096;canvas.height=2048;
 const ctx=canvas.getContext('2d'),tile=1024,pad=8,inner=tile-pad*2;
 textures.forEach((t,i)=>{
  const x=i%4*tile,y=Math.floor(i/4)*tile,img=t.image;
  ctx.drawImage(img,x+pad,y+pad,inner,inner);
  ctx.drawImage(img,0,0,1,img.height,x,y+pad,pad,inner);
  ctx.drawImage(img,img.width-1,0,1,img.height,x+pad+inner,y+pad,pad,inner);
  ctx.drawImage(img,0,0,img.width,1,x,y,tile,pad);
  ctx.drawImage(img,0,img.height-1,img.width,1,x,y+pad+inner,tile,pad);
  t.dispose();
 });
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;return map;
}
export function facadeAtlas(textures,emission=null){
 const material=new THREE.MeshStandardMaterial({map:atlas(textures),roughness:.93,...(emission?{emissiveMap:atlas(emission),emissive:0xffdeab,emissiveIntensity:0}:{})});
 material.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float facadeVariant; varying float vFacadeVariant;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFacadeVariant=facadeVariant;');
  shader.fragmentShader=`varying float vFacadeVariant;
vec4 facadeSample(sampler2D tex,vec2 uv){
 vec2 grid=vec2(4.0,2.0),cell=vec2(mod(floor(vFacadeVariant+0.5),4.0),1.0-floor((vFacadeVariant+0.5)/4.0));
 vec2 scale=vec2(1008.0/1024.0)/grid;
 return textureGrad(tex,(cell+vec2(8.0/1024.0)+fract(uv)*(1008.0/1024.0))/grid,dFdx(uv)*scale,dFdy(uv)*scale);
}
`+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','diffuseColor *= facadeSample(map,vMapUv);');
  if(emission)shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance *= facadeSample(emissiveMap,vEmissiveMapUv).rgb;');
 };
 material.customProgramCacheKey=()=>`facade-atlas-${!!emission}`;
 return material;
}
export function facadeVariant(geometry,index){
 geometry.setAttribute('facadeVariant',new THREE.BufferAttribute(new Float32Array(geometry.attributes.position.count).fill(index),1));return geometry;
}
