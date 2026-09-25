import fs from 'node:fs/promises';
import path from 'node:path';
const base='https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/';
const done=new Set();
async function download(file){
 if(done.has(file))return;done.add(file);
 const r=await fetch(new URL(file,base));if(!r.ok)throw Error(file+' '+r.status);
 const source=await r.text(),dest=path.join('dist/vendor/addons',file);
 await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,source);
 const deps=[...source.matchAll(/(?:from\s*|import\s*)['"]([^'"]+)['"]/g)].map(m=>m[1]).filter(p=>p.startsWith('.'));
 for(const dep of deps)await download(path.posix.normalize(path.posix.join(path.posix.dirname(file),dep)));
}
for(const file of ['postprocessing/EffectComposer.js','postprocessing/RenderPass.js','postprocessing/SSAOPass.js','postprocessing/OutputPass.js','postprocessing/ShaderPass.js','shaders/FXAAShader.js','environments/RoomEnvironment.js'])await download(file);
console.log('Vendored',done.size,'Three.js r180 addon modules (MIT).');
