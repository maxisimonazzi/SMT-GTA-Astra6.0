import fs from 'node:fs/promises';
import path from 'node:path';
const base = path.resolve(import.meta.dirname, '..');
const jobs = [
 ['https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js','dist/vendor/three.module.js'],
 ['https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.core.js','dist/vendor/three.core.js'],
 ['https://cdn.jsdelivr.net/npm/three@0.180.0/LICENSE','dist/vendor/THREE-LICENSE.txt'],
 ['https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js','dist/vendor/leaflet.js'],
 ['https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css','dist/vendor/leaflet.css'],
 ['https://cdn.jsdelivr.net/npm/leaflet@1.9.4/LICENSE','dist/vendor/LEAFLET-LICENSE.txt']
];
await Promise.all(jobs.map(async ([url,file])=>{
 const r=await fetch(url); if(!r.ok)throw Error(`${r.status}: ${url}`);
 await fs.writeFile(path.join(base,file),Buffer.from(await r.arrayBuffer())); console.log(file);
}));
