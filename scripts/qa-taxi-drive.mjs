import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
page.on('pageerror',e=>errors.push(e.message));
try{
 await page.addInitScript(()=>localStorage.setItem('tucuman-settings',JSON.stringify({quality:'high',time:'day',traffic:1,motion:false,volume:0,resolution:'auto'})));
 await page.goto('http://127.0.0.1:4173/');await page.waitForFunction(()=>window.__game,{timeout:60000});
 await page.click('#missions-open');await page.click('[data-mission="taxi"]');
 await page.evaluate(()=>{window.__driveFrames=[];let last=performance.now();function tick(now){window.__driveFrames.push(now-last);last=now;if(!window.__driveDone)requestAnimationFrame(tick);}requestAnimationFrame(tick);});
 const initial=await page.evaluate(()=>window.__game.getState());
 const held=new Set();let state=initial;
 const start=Date.now();
 while(Date.now()-start<25000&&state.mission?.stage===0){
  const p=state.player,t=state.mission.target,dx=t.x-p.x,dz=t.z-p.z,dist=Math.hypot(dx,dz);
  const diff=Math.atan2(Math.sin(Math.atan2(dx,dz)-p.heading),Math.cos(Math.atan2(dx,dz)-p.heading));
  const want=new Set();
  if(dist<6.5)want.add(' ');
  else{
   const targetSpeed=Math.min(10,Math.max(2,(dist-5)*.8));
   if(p.speed<targetSpeed-.4)want.add('w');else if(p.speed>targetSpeed+.8)want.add('s');
   if(Math.abs(diff)>.07)want.add(diff>0?'a':'d');
  }
  for(const key of held)if(!want.has(key)){await page.keyboard.up(key);held.delete(key);}
  for(const key of want)if(!held.has(key)){await page.keyboard.down(key);held.add(key);}
  await page.waitForTimeout(100);state=await page.evaluate(()=>window.__game.getState());
 }
 for(const key of held)await page.keyboard.up(key);
 await page.screenshot({path:'test-results/v2-taxi-real-input.png'});
 const timing=await page.evaluate(()=>{window.__driveDone=true;const f=window.__driveFrames.slice(3).sort((a,b)=>a-b),q=p=>f[Math.floor(f.length*p)];return {quality:__game.getState().settings.quality,fps:1000/(f.reduce((a,b)=>a+b,0)/f.length),p95:q(.95),p99:q(.99),over50:f.filter(t=>t>50).length,over100:f.filter(t=>t>100).length,frames:f.length};});
 const result={timing,elapsedSeconds:(Date.now()-start)/1000,initial:initial.player,final:state.player,stage:state.mission?.stage,errors,note:'First taxi pickup reached with browser keyboard input. No teleport or mission-state mutation.'};
 await fs.writeFile('test-results/taxi-drive-report.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
 assert.ok(state.mission?.stage>=1,'The first passenger must board through real driving');assert.equal(errors.length,0);
}finally{await browser.close();}
