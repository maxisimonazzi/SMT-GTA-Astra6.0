import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[],checks=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
const check=(name,value)=>{assert.ok(value,name);checks.push(name);console.log('PASS',name);};
try{
 await page.addInitScript(()=>localStorage.setItem('tucuman-settings',JSON.stringify({quality:'high',time:'day',motion:false,traffic:0,volume:0})));
 await page.goto('http://localhost:4173/?qa=1');await page.waitForFunction(()=>window.__qa,null,{timeout:90000});await page.click('#play');
 const audit=await page.evaluate(async()=>{
  const {circlePolygon,collisionResolve,pointInPolygon}=await import('./core.js'),{roadClearance}=await import('./street-furniture.js'),city=__game.getCity(),park=city.map.parks.find(p=>p.id===83586371);
  const benches=city.parkFeatures.benches.map(p=>{const q={...p},collider=city.colliders.near(p,2).find(c=>c.kind==='prop'&&circlePolygon(p,.1,c.points));collisionResolve(q,.3,city.colliders);return {inPark:pointInPolygon(p,park.points),clear:roadClearance(city.map,p),solid:!!collider&&!circlePolygon(q,.29,collider.points)};});
  const g=city.scene.getObjectByName('place:nougues'),photos=[];g.traverse(o=>{if(o.material?.map?.image)photos.push({loaded:o.material.map.image.width>0,source:o.userData.photoPanel});});
  return {benches,parkLamps:city.poles.records.filter(p=>p.park).length,source:g.userData.referencePhoto,photos,canopy:city.trees.records.filter(t=>!t.palm).every(t=>t.parts.some(p=>p.canopyTop))};
 });
 check('Plaza benches stay in the plaza and block walking through their seats',audit.benches.length>10&&audit.benches.every(b=>b.inPark&&b.clear>.65&&b.solid));
 check('Pedestrian lamps replace road-style lamps within Independencia',audit.parkLamps>=12);
 check('Nougues historical facade textures load successfully',audit.source.includes('2006')&&audit.photos.some(p=>p.source)&&audit.photos.every(p=>p.loaded));
 check('Tree crowns keep their upper canopy in the animated falling parts',audit.canopy);
 const lamp=await page.evaluate(async()=>{
  __qa.freeze(true);const {circlePolygon,distance}=await import('./core.js'),city=__game.getCity();const p=city.poles.records.find(p=>p.park&&!city.colliders.near(p,5).some(c=>c!==p.collider&&circlePolygon(p,3.6,c.points)));if(!p)throw Error('No clear park lamp');
  const road=city.map.nearRoad(p),heading=Math.atan2(p.x-road.x,p.z-road.z),fx=Math.sin(heading),fz=Math.cos(heading);
  const setup=speed=>__qa.teleport({x:p.x-fx*2.52,z:p.z-fz*2.52,heading,speed});setup(10);__qa.stepPlayer(.25);const slow=!p.broken&&__game.getState().player.speed<0;
  __qa.stepPlayer(.6);setup(26);__qa.stepPlayer(.18);__qa.stepPlayer(2.6);return {slow,fast:p.broken&&!p.collider.active&&!p.light.active,settled:city.poles.falling.size===0};
 });
 check('Park lamps rebound at low speed and fall with their lights off at high speed',lamp.slow&&lamp.fast&&lamp.settled);
 await page.evaluate(()=>{__qa.freeze(false);__qa.view([95,52,85],[-90,8,-18]);});await page.waitForTimeout(1800);await page.screenshot({path:'test-results/v6-city-day.png'});
 const c=await page.evaluate(()=>__game.getCity().plazaCenter);
 for(const [name,pos,target]of [['libertad',[c.x+9,6,c.z-18],[c.x,4.5,c.z]],['plaza',[c.x+22,8,c.z+30],[c.x,1,c.z]]]){await page.evaluate(({pos,target})=>__qa.view(pos,target),{pos,target});await page.waitForTimeout(500);await page.screenshot({path:`test-results/v6-${name}.png`});}
 await page.evaluate(()=>{const p=__game.getCity().places.find(p=>p.id==='nougues');__qa.view([p.front.x+Math.sin(p.rotation)*28,10,p.front.z+Math.cos(p.rotation)*28],[p.front.x,7,p.front.z]);});await page.waitForTimeout(500);await page.screenshot({path:'test-results/v6-nougues.png'});
 await page.evaluate(()=>{__qa.setTime('night');const p=__game.getCity().plazaCenter;__qa.view([p.x-36,4,p.z-30],[p.x-37,1,p.z+20]);});await page.waitForTimeout(2000);await page.screenshot({path:'test-results/v6-plaza-night.png'});
 check('No runtime or shader errors',errors.length===0);await fs.writeFile('test-results/v6-city-report.json',JSON.stringify({checks,audit,lamp,errors},null,2));
}finally{await browser.close();}
