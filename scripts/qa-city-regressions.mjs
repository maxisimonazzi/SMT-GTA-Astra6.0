import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[],checks=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
const check=(name,value)=>{assert.ok(value,name);checks.push(name);console.log('PASS',name);};
try{
 await page.addInitScript(()=>localStorage.setItem('tucuman-settings',JSON.stringify({quality:'high',time:'day',traffic:1,motion:false,volume:0})));
 await page.goto('http://localhost:4173/?qa=1');
 await page.waitForFunction(()=>window.__qa||!document.querySelector('#webgl-error').classList.contains('hidden'),null,{timeout:90000});
 assert.equal(await page.locator('#error-detail').textContent(),'');
 await page.click('#play');await page.evaluate(()=>__qa.freeze(true));
 const audit=await page.evaluate(async()=>{
  const T=await import('three'),{plazaEnvelopes}=await import('./public-spaces.js'),{pointInPolygon}=await import('./core.js');
  const city=__game.getCity(),meshes=[],buildings=new Set([...city.wallMats,...city.frontages.materials,city.mats.roof]);
  city.scene.traverse(o=>{if(!o.isMesh)return;let parent=o;while(parent&&!parent.name.startsWith('place:'))parent=parent.parent;if(buildings.has(o.material)||parent)meshes.push(o);});
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0)),plazas=[],box=new T.Box3();
  for(const park of plazaEnvelopes(city.map)){
   const xs=park.points.map(p=>p.x),zs=park.points.map(p=>p.z),bounds=new T.Box3(new T.Vector3(Math.min(...xs),2,Math.min(...zs)),new T.Vector3(Math.max(...xs),150,Math.max(...zs)));
   const candidates=meshes.filter(m=>box.setFromObject(m).intersectsBox(bounds)),hits=[];let samples=0;
   for(let x=bounds.min.x+1;x<bounds.max.x;x+=3)for(let z=bounds.min.z+1;z<bounds.max.z;z+=3){
    if(!pointInPolygon({x,z},park.points))continue;samples++;ray.ray.origin.set(x,150,z);
    const hit=ray.intersectObjects(candidates,false).find(h=>h.point.y>2);
    if(hit){const original=city.map.parks.find(p=>p.id===park.id);const surveyedNeighbor=!pointInPolygon({x,z},original.points)&&city.map.buildings.some(b=>pointInPolygon({x,z},b.points));if(!surveyedNeighbor)hits.push({x,z,y:hit.point.y,name:hit.object.name});}
   }
   plazas.push({name:park.name,samples,hits});
  }
  // The previously visible invented building at the NE plaza corner.
  ray.ray.origin.set(97,150,-25);const corner=ray.intersectObjects(meshes,false).filter(h=>h.point.y>2).map(h=>h.point.y);
  const place=city.places.find(p=>p.id==='hacienda'),g=city.scene.getObjectByName('place:hacienda');
  const descriptor=g.userData.portal,normal=new T.Vector3(Math.sin(descriptor.rotation),0,Math.cos(descriptor.rotation)).transformDirection(g.matrixWorld),portal=new T.Vector3(...descriptor.center).applyMatrix4(g.matrixWorld),entrance=[];
  for(const y of [2,7,12,16]){
   const origin=portal.clone().addScaledVector(normal,8);origin.y=y;
   ray.set(origin,normal.clone().negate());const hit=ray.intersectObject(g,true)[0];entrance.push({y,photo:!!hit?.object.userData.photoPanel,distance:hit?.distance});
  }
  return {plazas,corner,entrance,duplicateHacienda:city.colliders.near(place.center,60).some(c=>c.id===109353323),portalHeight:g.userData.haciendaPortalHeight,instances:city.trees.records[0].parts.map(p=>({name:p.mesh.name,index:p.index,count:p.mesh.count})),stats:city.stats};
 });
 await fs.writeFile('test-results/v51-spatial-audit.json',JSON.stringify(audit,null,2));
 check('Rendered buildings leave plazas and their unbuilt perimeter clear',audit.plazas.every(p=>p.hits.length===0));
 check('The former NE-corner building is absent from rendered geometry',audit.corner.length===0);
 check('Hacienda entrance is visible at four heights without solid geometry covering it',audit.entrance.every(p=>p.photo));
 check('Hacienda has no second generic building or collider in the same footprint',!audit.duplicateHacienda);
 check('Tree animation keeps valid instance indices after spatial grouping',audit.instances.every(p=>p.index>=0&&p.index<p.count));
 await page.evaluate(()=>{__qa.view([25,165,57],[22,0,19]);__qa.freeze(false);});await page.waitForTimeout(400);await page.screenshot({path:'test-results/v51-plaza-clear.png'});
 await page.evaluate(()=>__qa.view([92,16,-32],[124,14,-22]));await page.waitForTimeout(400);await page.screenshot({path:'test-results/v51-hacienda-portal.png'});
 await page.evaluate(()=>__qa.view([69,12,0],[112,10,1]));await page.waitForTimeout(400);await page.screenshot({path:'test-results/v51-hacienda-wing.png'});
 check('No WebGL shader errors or JavaScript exceptions',errors.length===0);
 await fs.writeFile('test-results/v51-regressions.json',JSON.stringify({checks,errors,audit},null,2));
}finally{await browser.close();}
