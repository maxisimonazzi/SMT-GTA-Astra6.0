import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
await fs.mkdir('test-results',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[],checks=[];
page.on('pageerror',e=>errors.push(e.message));
const check=(name,value)=>{assert.ok(value,name);checks.push(name);console.log('PASS',name);};
try{
 await page.addInitScript(()=>localStorage.setItem('tucuman-settings',JSON.stringify({time:'day',quality:'medium',traffic:0,motion:false})));
 await page.goto('http://127.0.0.1:4173/?qa=1');
 await page.waitForFunction(()=>window.__qa&&window.__game.getState().renderer.frame>5,null,{timeout:60000});
 await page.screenshot({path:'test-results/v4-menu-initial.png'});
 await page.click('#play');await page.waitForTimeout(1300);await page.keyboard.press('e');
 check('E exits the stationary taxi in a clear position',!(await page.evaluate(()=>__game.getState())).inCar);
 await page.waitForTimeout(800);await page.evaluate(()=>__qa.freeze(true));
 await page.keyboard.down('ArrowUp');await page.evaluate(()=>__qa.stepPlayer(2));await page.keyboard.up('ArrowUp');await page.evaluate(()=>__qa.stepPlayer(.4));
 for(const [key,axis,sign] of [['ArrowUp','forward',1],['ArrowDown','forward',-1],['ArrowRight','right',1],['ArrowLeft','right',-1]]){
  const before=await page.evaluate(()=>__game.getState().foot);
  await page.keyboard.down(key);await page.evaluate(()=>__qa.stepPlayer(.5));await page.keyboard.up(key);await page.evaluate(()=>__qa.stepPlayer(.4));
  const after=await page.evaluate(()=>__game.getState().foot),h=before.cameraHeading;
  const forward=(after.x-before.x)*Math.sin(h)+(after.z-before.z)*Math.cos(h),right=-(after.x-before.x)*Math.cos(h)+(after.z-before.z)*Math.sin(h);
  check(key+' moves in its screen direction without orbiting',sign*(axis==='forward'?forward:right)>.9&&Math.abs(axis==='forward'?right:forward)<.1&&before.cameraHeading===after.cameraHeading);
  check(key+' stops when released',Math.hypot(after.vx,after.vz)===0);
 }
 await page.evaluate(()=>__qa.freeze(false));await page.waitForTimeout(500);await page.screenshot({path:'test-results/v4-walking.png'});
 await page.keyboard.press('r');await page.evaluate(()=>__qa.freeze(true));
 const id=await page.evaluate(async()=>{const {distance,circlePolygon}=await import('./core.js');const city=__game.getCity();return city.trees.records.find(t=>!t.palm&&distance(t,{x:0,z:0})<90&&city.trees.records.every(o=>o===t||distance(t,o)>4)&&!city.colliders.near(t,5).some(b=>b.kind!=='tree'&&circlePolygon(t,4,b.points)))?.id;});
 assert.notEqual(id,undefined,'An isolated real scene tree is available');
 const result=await page.evaluate(id=>{
  const tree=__game.getCity().trees.records[id];const setup=speed=>__qa.teleport({x:tree.x,z:tree.z-2.55,heading:0,speed});
  const matrix=()=>Array.from(tree.parts[0].mesh.instanceMatrix.array.slice(tree.parts[0].index*16,tree.parts[0].index*16+16));
  setup(3);__qa.stepPlayer(.35);const slow={broken:tree.broken,speed:__game.getState().player.speed,z:__game.getState().player.z};
  setup(18);const before=matrix();__qa.stepPlayer(.12);const fast={broken:tree.broken,active:tree.collider.active,health:__game.getState().player.health};
  __qa.stepPlayer(2.8);return {id,slow,fast,settled:matrix(),before,falling:__game.getCity().trees.falling.size,count:__game.getState().brokenTrees,pos:{x:tree.x,z:tree.z}};
 },id);
 check('Slow impact blocks the taxi and leaves the tree intact',!result.slow.broken&&result.slow.speed<1);
 check('Fast frontal impact breaks the tree, clears collision and damages the taxi',result.fast.broken&&!result.fast.active&&result.fast.health<100);
 check('Trunk and canopy fall and settle instead of disappearing',result.falling===0&&result.before.some((v,i)=>Math.abs(v-result.settled[i])>.1)&&result.count===1);
 await page.evaluate(p=>{__qa.view([p.x+13,7,p.z+16],[p.x,1,p.z+3]);__qa.freeze(false);},result.pos);await page.waitForTimeout(400);await page.screenshot({path:'test-results/v4-tree-broken.png'});
 check('No browser exceptions',errors.length===0);
 await fs.writeFile('test-results/qa-walking-trees.json',JSON.stringify({checks,errors,result},null,2));
}catch(e){await page.screenshot({path:'test-results/v4-controls-failure.png'});console.error(e,errors);process.exitCode=1;}finally{await browser.close();}
