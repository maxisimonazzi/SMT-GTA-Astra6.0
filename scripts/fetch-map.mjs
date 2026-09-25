import fs from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
const url='https://api.openstreetmap.org/api/0.6/map?bbox=-65.2148,-26.8400,-65.1930,-26.8210';
const r=await fetch(url,{headers:{'User-Agent':'TucumanAbiertoPrototype/0.1'},signal:AbortSignal.timeout(60000)});
if(!r.ok)throw Error('OSM HTTP '+r.status);
await fs.mkdir('source-data',{recursive:true});await fs.writeFile('source-data/osm-raw.xml',await r.text());
const converted=spawnSync('python',['scripts/convert-map.py'],{stdio:'inherit'});if(converted.status)process.exit(converted.status);
console.log('Map updated. Re-run map tests and verify attribution dates before publishing.');
