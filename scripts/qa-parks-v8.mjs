import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[],checks=[];
page.on('pageerror',e=>errors.push(e.message));
const check=(name,value)=>{assert.ok(value,name);checks.push(name);console.log('PASS',name);};
try{
 await page.addInitScript(()=>localStorage.setItem('tucuman-settings',JSON.stringify({quality:'high',time:'day',motion:false,traffic:0,volume:0})));
 await page.goto('http://localhost:4173/?qa=1');await page.waitForFunction(()=>window.__qa,null,{timeout:90000});await page.click('#play');
 const audit=await page.evaluate(async()=>{
  const city=__game.getCity(),{pointInPolygon}=await import('./core.js');
  const monuments=['fuente-leones','alberdi','yrigoyen'].map(name=>{const g=city.scene.getObjectByName('park:'+name);let meshes=0;g?.traverse(o=>{if(o.isMesh)meshes++;});return {name,exists:!!g,meshes};});
  return {monuments,layouts:city.parkFeatures.layouts.map(l=>({id:l.id,inside:Object.values(l.anchors).every(p=>pointInPolygon(p,l.clip))})),wood:city.parkFeatures.benches.filter(b=>b.type==='wood').length,trees:city.trees.records.filter(t=>t.parkShape).length,libertyRotation:city.scene.getObjectByName('park:libertad').rotation.y};
 });
 check('Four distinct plaza layouts retain their geographic anchors',audit.layouts.length===4&&audit.layouts.every(l=>l.inside));
 check('Leones, Alberdi and Yrigoyen use bounded batches of static geometry',audit.monuments.every(m=>m.exists&&m.meshes<=4));
 check('Independencia has wooden benches and Liberty faces west',audit.wood>=16&&Math.sin(audit.libertyRotation)<-.95);
 const fall=await page.evaluate(()=>{
  __qa.freeze(true);const city=__game.getCity(),tree=city.trees.records.find(t=>t.parkShape==='broad'),crown=tree.parts.find(p=>p.canopyTop),oldHeight=crown.matrix.elements[13];
  const impact=speed=>city.trees.hitVehicle({x:tree.x-4,z:tree.z,heading:Math.PI/2,speed},{x:tree.x+2,z:tree.z,heading:Math.PI/2,speed});
  impact(4);const slow=!tree.broken;impact(22);for(let i=0;i<170;i++)city.trees.update(1/60);
  const matrix=new (crown.matrix.constructor)();crown.mesh.getMatrixAt(crown.index,matrix);
  return {slow,fast:tree.broken&&!tree.collider.active,fallen:matrix.elements[13]<oldHeight*.45,settled:city.trees.falling.size===0};
 });
 check('Volumetric plaza trees stay solid at low speed and fall as a whole at high speed',fall.slow&&fall.fast&&fall.fallen&&fall.settled);
 await page.reload();await page.waitForFunction(()=>window.__qa,null,{timeout:90000});await page.click('#play');
 for(const[name,pos,target]of[
  ['independencia',[20,175,55],[10,0,15]],['plaza-street',[65,8,69],[-28,6,1]],
  ['leones',[33,4,72],[20,2,52]],['alberdi',[-684,15,-925],[-703,3,-949]],
  ['sanmartin',[-630,120,1020],[-654,0,972]],['yrigoyen',[-110,15,786],[-130.5,2,761]]
 ]){await page.evaluate(({pos,target})=>__qa.view(pos,target),{pos,target});await page.waitForTimeout(600);await page.screenshot({path:`test-results/v8-${name}.png`});}
 check('No browser runtime errors',errors.length===0);
 await fs.writeFile('test-results/v8-parks-report.json',JSON.stringify({checks,audit,fall,errors},null,2));
}finally{await browser.close();}
