import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';

const label=process.argv[2]||'current';
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[],samples=[];
page.on('pageerror',e=>errors.push(e.message));
await fs.mkdir('test-results',{recursive:true});
try{
 await page.addInitScript(()=>localStorage.setItem('tucuman-settings',JSON.stringify({quality:'high',time:'day',motion:false,traffic:1,resolution:'auto',volume:0})));
 await page.goto('http://localhost:4173/?qa=1');
 await page.waitForFunction(()=>(window.__qa&&__game.getState().renderer.frame>5)||!document.querySelector('#webgl-error').classList.contains('hidden'),null,{timeout:90000});
 assert.equal(await page.locator('#error-detail').textContent(),'');
 const cdp=await page.context().newCDPSession(page);
 await cdp.send('Profiler.enable');
 await cdp.send('Profiler.start');
 for(const time of ['day','sunset','night']){
  await page.evaluate(time=>__qa.setTime(time),time);
  await page.waitForTimeout(2000);
  const sample=await page.evaluate(()=>new Promise(resolve=>{
   const frames=[],draws=[],triangles=[];let start=performance.now(),last=start;
   function tick(now){frames.push(now-last);last=now;draws.push(__game.getState().renderer.calls);triangles.push(__game.getState().renderer.triangles);
    if(now-start<8000)return requestAnimationFrame(tick);
    frames.shift();frames.sort((a,b)=>a-b);const q=p=>frames[Math.min(frames.length-1,Math.floor(frames.length*p))];
    resolve({time:__game.getState().settings.time,fps:1000/(frames.reduce((s,t)=>s+t,0)/frames.length),p50:q(.5),p95:q(.95),p99:q(.99),over50:frames.filter(t=>t>50).length,over100:frames.filter(t=>t>100).length,frames:frames.length,draws:Math.round(draws.reduce((s,t)=>s+t,0)/draws.length),triangles:Math.round(triangles.reduce((s,t)=>s+t,0)/triangles.length),render:__qa.getRenderState()});
   }requestAnimationFrame(tick);
  }));samples.push(sample);console.log(JSON.stringify(sample));
  await page.screenshot({path:`test-results/${label}-intro-${time}.png`});
 }
 const {profile}=await cdp.send('Profiler.stop');
 await fs.writeFile(`test-results/${label}.cpuprofile`,JSON.stringify(profile));
 await page.click('#play');await page.evaluate(()=>__qa.setTime('day'));
 for(const [name,pos,target] of [['plaza',[20,175,55],[10,0,15]],['hacienda',[61,15,-21],[117,10,-20]]]){
  await page.evaluate(({pos,target})=>__qa.view(pos,target),{pos,target});await page.waitForTimeout(600);
  await page.screenshot({path:`test-results/${label}-${name}.png`});
 }
 const objects=await page.evaluate(()=>{
  const city=__game.getCity(),byMaterial={},instances=[];
  city.scene.traverse(o=>{if(o.isMesh){const k=o.material?.type||'multi';byMaterial[k]=(byMaterial[k]||0)+1;if(o.isInstancedMesh)instances.push({name:o.name,count:o.count,radius:o.boundingSphere?.radius});}});
  return {byMaterial,instances,stats:city.stats};
 });
 assert.equal(errors.length,0,errors.join('\n'));
 await fs.writeFile(`test-results/${label}-performance.json`,JSON.stringify({samples,objects,errors},null,2));
}finally{await browser.close();}
