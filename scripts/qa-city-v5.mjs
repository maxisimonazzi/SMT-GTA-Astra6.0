import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
await fs.mkdir('test-results',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true}),page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[],checks=[];
page.on('pageerror',e=>errors.push(e.message));const check=(name,value)=>{assert.ok(value,name);checks.push(name);console.log('PASS',name);};
try{
 await page.addInitScript(()=>localStorage.setItem('tucuman-settings',JSON.stringify({time:'day',quality:'medium',traffic:0,motion:false})));
 await page.goto('http://localhost:4173/?qa=1');await page.waitForFunction(()=>(window.__qa&&window.__game.getState().renderer.frame>5)||!document.querySelector('#webgl-error').classList.contains('hidden'),null,{timeout:60000});
 const startupError=await page.locator('#error-detail').textContent();assert.equal(startupError,'','Scene initialization: '+startupError);
 await page.screenshot({path:'test-results/v5-intro.png'});await page.click('#play');await page.evaluate(()=>__qa.freeze(true));
 const scene=await page.evaluate(()=>({stats:__game.getState().stats,places:__game.getCity().landmarks.map(p=>({id:p.id,name:p.name,front:p.front,rotation:p.rotation})),features:__game.getCity().parkFeatures}));
 check('Ten verified named addresses are represented',scene.places.filter(p=>['jockey','caja','teatro','hacienda','corona','nougues','pizzada','bluebell','hospital','mayo'].includes(p.id)).length===10);
 check('Independencia has its mapped fountain and separate dry amphitheater',scene.features.fountains.some(p=>p.id===560408497)&&!!scene.features.amphitheater&&!!scene.features.statue);
 for(const p of scene.places.filter(p=>p.front)){
  const nx=Math.sin(p.rotation),nz=Math.cos(p.rotation),tall=p.id==='corona',dist=tall?48:p.id==='hacienda'?42:p.id==='hospital'?45:30;
  await page.evaluate(({p,nx,nz,dist,tall})=>{const medical=['hospital','mayo'].includes(p.id),d=medical?6:dist,along=medical?26:0;__qa.view([p.front.x+nx*d+nz*along, medical?5:tall?21:13,p.front.z+nz*d-nx*along],[p.front.x,tall?18:medical?7:9,p.front.z]);__qa.freeze(false);},{p,nx,nz,dist,tall});
  await page.waitForTimeout(230);await page.screenshot({path:`test-results/v5-${p.id}.png`});
 }
 await page.evaluate(()=>{const p=__game.getCity().plazaCenter;__qa.view([p.x+5,140,p.z+40],[p.x,0,p.z]);});await page.waitForTimeout(250);await page.screenshot({path:'test-results/v5-plaza-plan.png'});
 await page.evaluate(()=>__qa.freeze(true));
 const result=await page.evaluate(async()=>{
  const {distance,circlePolygon}=await import('./core.js'),city=__game.getCity();
  const p=city.poles.records.find(p=>distance(p,{x:0,z:0})<700&&!city.colliders.near(p,5).some(c=>c!==p.collider&&circlePolygon(p,3.6,c.points))&&city.map.nearRoad(p,false).distance<city.map.nearRoad(p,false).seg.width/2+2);
  if(!p)throw Error('No isolated roadside lamp available');
  const road=city.map.nearRoad(p),h=Math.atan2(p.x-road.x,p.z-road.z),fx=Math.sin(h),fz=Math.cos(h);
  const setup=speed=>__qa.teleport({x:p.x-fx*2.52,z:p.z-fz*2.52,heading:h,speed});
  setup(12);__qa.stepPlayer(.25);const low={broken:p.broken,speed:__game.getState().player.speed,distance:distance(__game.getState().player,p)};
  __qa.stepPlayer(.6);setup(26);const before=Array.from(p.parts[0].mesh.instanceMatrix.array.slice(p.parts[0].index*16,p.parts[0].index*16+16));__qa.stepPlayer(.16);const high={broken:p.broken,active:p.collider.active,light:p.light.active,health:__game.getState().player.health};__qa.stepPlayer(2.6);
  const after=Array.from(p.parts[0].mesh.instanceMatrix.array.slice(p.parts[0].index*16,p.parts[0].index*16+16));return {id:p.id,low,high,before,after,pos:{x:p.x,z:p.z},broken:city.poles.brokenCount,falling:city.poles.falling.size};
 });
 await fs.writeFile('test-results/v5-poles-debug.json',JSON.stringify(result,null,2));
 check('Moderate impact rebounds and leaves the post intact',!result.low.broken&&result.low.speed< -2&&result.low.distance>2.6);
 console.log('Pole result',JSON.stringify({low:result.low,high:result.high}));
 check('Fast impact breaks the post, disables collision and switches its lamp off',result.high.broken&&!result.high.active&&!result.high.light&&result.high.health<100);
 check('The broken post falls and settles visibly',result.falling===0&&result.broken===1&&result.before.some((v,i)=>Math.abs(v-result.after[i])>.1));
 await page.evaluate(p=>{__qa.view([p.x+12,8,p.z+15],[p.x,1,p.z]);__qa.freeze(false);},result.pos);await page.waitForTimeout(250);await page.screenshot({path:'test-results/v5-post-fallen.png'});
 await page.evaluate(()=>__qa.view(null));await page.keyboard.press('r');await page.waitForTimeout(100);await page.keyboard.press('e');await page.waitForTimeout(700);
 await page.evaluate(()=>{const p=__game.getState().foot,fx=Math.sin(p.heading),fz=Math.cos(p.heading);__qa.view([p.x+fx*3.8+fz*.8,1.4,p.z+fz*3.8-fx*.8],[p.x,1.0,p.z]);});await page.waitForTimeout(250);await page.screenshot({path:'test-results/v5-person.png'});
 await page.keyboard.press('m');await page.selectOption('#map-place',String(scene.places.findIndex(p=>p.id==='corona')));check('Map selector locates Corona with its address',await page.locator('.leaflet-popup-content').textContent().then(t=>t.includes('24 de Septiembre 498')));await page.screenshot({path:'test-results/v5-place-map.png'});await page.click('#panel-close');
 check('No runtime exceptions',errors.length===0);await fs.writeFile('test-results/qa-city-v5.json',JSON.stringify({checks,errors,scene,result},null,2));
}catch(e){await page.screenshot({path:'test-results/v5-failure.png'});console.error(e,errors);process.exitCode=1;}finally{await browser.close();}
