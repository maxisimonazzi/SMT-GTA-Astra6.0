import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';

// Inject fixtures only into this isolated test page, leaving the shipped game
// and the user's current session untouched. updatePlayer remains the real code.
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[],checks=[];
page.on('pageerror',e=>errors.push(e.message));
try{
 await page.route('**/main.js',async route=>{
  const response=await route.fetch(),source=await response.text();
  assert.ok(source.includes('window.__qa={'),'QA injection point is present');
  const fixture=`window.__qa={carFixture:(p,o={})=>{
   qaFrozen=true;inCar=true;keys.clear();collisionCooldown=0;
   city.colliders.near=()=>[];
   for(const t of traffic)t.mesh.visible=false;
   const t=traffic.find(t=>t.bus===!!o.bus);Object.assign(t,{x:0,z:0,heading:0,speed:0,hit:0,steer:0},o);t.mesh.visible=o.visible!==false;animateCar(t.mesh,t,0);
   Object.assign(player,{x:0,z:0,heading:0,speed:0,steer:0,health:100,impactVX:0,impactVZ:0,reboundTime:0},p);
   animateCar(playerMesh,player,0);
  },carStep:(seconds,input={})=>{
   keys.clear();for(const[name,key]of Object.entries({forward:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD'}))if(input[name])keys.add(key);
   for(let i=0;i<Math.round(seconds*60);i++)updatePlayer(1/60);keys.clear();
   return {...player};
  },`;
  await route.fulfill({response,body:source.replace('window.__qa={',fixture)});
 });
 await page.addInitScript(()=>localStorage.setItem('tucuman-settings',JSON.stringify({quality:'low',time:'day',traffic:0,motion:false,volume:0})));
 await page.goto('http://localhost:4173/?qa=1');await page.waitForFunction(()=>window.__qa,null,{timeout:90000});await page.click('#play');
 const result=await page.evaluate(()=>{
  const results=[];
  __qa.carFixture({x:2.35,z:0,heading:0,speed:4});let p=__qa.carStep(1/60);
  results.push({name:'Parallel cars with a visible side gap do not collide',pass:Math.abs(p.x-2.35)<.01&&p.speed>3,actual:p});
  // The sedan's bumper must stop at the bus's real front, not pass into it.
  __qa.carFixture({x:0,z:6.7,heading:Math.PI,speed:3},{bus:true});p=__qa.carStep(.5);
  results.push({name:'A bus front is solid across its real full length',pass:p.z>6.35,actual:p});
  __qa.carFixture({x:2.65,z:0,heading:-.30,speed:6});p=__qa.carStep(2,{forward:true});
  results.push({name:'A shallow diagonal scrape slides past instead of repeatedly stopping',pass:p.z>4&&p.speed>2,actual:p});
  // Start at a grazing diagonal contact, then reverse clear of the other car.
  __qa.carFixture({x:2.0,z:2.1,heading:-Math.PI/4,speed:0});const start=__qa.carStep(1/60);
  p=__qa.carStep(2,{back:true});
  results.push({name:'Reverse releases a diagonal contact without sticking',pass:p.x>start.x+2&&p.speed< -2,actual:{start,end:p}});
  return results;
 });
 for(const item of result){checks.push(item);console.log(item.pass?'PASS':'FAIL',item.name,JSON.stringify(item.actual));}
 await fs.writeFile('test-results/car-collisions.json',JSON.stringify({checks,errors},null,2));
 assert.equal(errors.length,0,errors.join('\n'));assert.ok(checks.every(c=>c.pass),'Vehicle contact regressions');
}finally{await browser.close();}
