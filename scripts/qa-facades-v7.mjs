import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[],checks=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
const check=(name,value)=>{assert.ok(value,name);checks.push(name);console.log('PASS',name);};
await fs.mkdir('test-results',{recursive:true});
try{
 await page.addInitScript(()=>localStorage.setItem('tucuman-settings',JSON.stringify({quality:'high',time:'day',traffic:1,motion:false,volume:0})));
 await page.goto('http://localhost:4173/?qa=1');await page.waitForFunction(()=>window.__qa,null,{timeout:90000});
 await page.click('#play');await page.evaluate(()=>__qa.freeze(true));
 const audit=await page.evaluate(async()=>{
  const T=await import('three'),city=__game.getCity(),result=[];
  for(const id of ['padilla','teatro','fet']){
   const p=city.places.find(p=>p.id===id),g=city.scene.getObjectByName('place:'+id),photos=[],meshes=[];
   g.traverse(o=>{if(o.isMesh){meshes.push(o);if(o.userData.photoPanel)photos.push({loaded:!!o.material.map.image.width,width:o.material.map.image.width,height:o.material.map.image.height});}});
   const normal=new T.Vector3(Math.sin(p.rotation),0,Math.cos(p.rotation)),origin=new T.Vector3(p.front.x,6,p.front.z).addScaledVector(normal,2);
   const ray=new T.Raycaster(origin,normal.clone().negate(),0,4),hit=ray.intersectObjects(city.scene.children,true)[0];let owner=hit?.object;while(owner&&!owner.name.startsWith('place:'))owner=owner.parent;
   result.push({id,photos,meshes:meshes.length,reference:g.userData.referencePhoto,visibleFront:owner===g&&!!hit?.object.userData.photoPanel,firstHit:hit?.object.name,owner:owner?.name});
  }return result;
 });
 await fs.writeFile('test-results/v7-facades-audit.json',JSON.stringify(audit,null,2));
 check('Three historical facade photographs load and retain provenance',audit.every(p=>p.photos.length&&p.photos.every(t=>t.loaded)&&p.reference));
 check('New facade texture uploads stay within 2048 pixels',audit.every(p=>p.photos.every(t=>Math.max(t.width,t.height)<=2048)));
 check('Photographic fronts are not covered by generic buildings or their own backing',audit.every(p=>p.visibleFront));
 check('New facades remain batched into at most eight meshes each',audit.every(p=>p.meshes<=8));
 await page.evaluate(()=>__qa.freeze(false));
 for(const id of ['padilla','teatro','fet','jockey','nougues']){
  await page.evaluate(id=>{const p=__game.getCity().places.find(p=>p.id===id),dist=id==='padilla'?14:30;__qa.view([p.front.x+Math.sin(p.rotation)*dist,id==='padilla'?5.5:9,p.front.z+Math.cos(p.rotation)*dist],[p.front.x,id==='padilla'?4.5:7,p.front.z]);},id);
  await page.waitForTimeout(600);await page.screenshot({path:`test-results/v7-${id}.png`});
 }
 for(const [name,pos,target]of [['west',[5,25,75],[-70,12,-14]],['north',[42,12,28],[30,9,-60]]]){
  await page.evaluate(({pos,target})=>__qa.view(pos,target),{pos,target});await page.waitForTimeout(600);await page.screenshot({path:`test-results/v7-${name}.png`});
 }
 await page.evaluate(()=>__qa.setTime('night'));await page.waitForTimeout(1000);await page.screenshot({path:'test-results/v7-north-night.png'});
 await page.keyboard.press('m');
 for(const [id,address]of [['padilla','25 de Mayo 36'],['fet','San Martín 427']]){
  const index=await page.evaluate(id=>__game.getCity().landmarks.findIndex(p=>p.id===id),id);
  await page.selectOption('#map-place',String(index));
  check('Map locates '+id+' with its verified address',(await page.locator('.leaflet-popup-content').filter({hasText:address}).textContent()).includes(address));
 }
 await page.click('#panel-close');
 await fs.writeFile('test-results/v7-facades.json',JSON.stringify({checks,audit,errors},null,2));
 if(errors.length)console.log(JSON.stringify(errors));
 check('No WebGL shader errors or JavaScript exceptions',errors.length===0);
 await fs.writeFile('test-results/v7-facades.json',JSON.stringify({checks,audit,errors},null,2));
}finally{await browser.close();}
