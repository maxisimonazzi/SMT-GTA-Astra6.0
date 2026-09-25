import fs from 'node:fs/promises';import path from 'node:path';import {spawnSync} from 'node:child_process';
const files=(await fs.readdir('dist')).filter(f=>f.endsWith('.js'));for(const file of files){const r=spawnSync(process.execPath,['--check',path.join('dist',file)],{encoding:'utf8'});if(r.status){console.error(r.stderr);process.exit(r.status);}}
const html=await fs.readFile('dist/index.html','utf8');for(const m of html.matchAll(/(?:src|href)="\.\/([^"#]+)"/g)){await fs.access(path.join('dist',m[1]));}
for(const file of ['data/osm.json','assets/gobierno-frente.webp','assets/catedral.webp','assets/casa-historica.webp','CREDITS.md','vendor/THREE-LICENSE.txt','vendor/LEAFLET-LICENSE.txt'])await fs.access(path.join('dist',file));
const data=JSON.parse(await fs.readFile('dist/data/osm.json','utf8'));if(data.elements.length<1000)throw Error('Cartography missing');console.log(`Syntax and local assets OK. ${data.elements.length} map elements.`);
