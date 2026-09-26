import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true}),page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
try{
 await page.addInitScript(()=>localStorage.setItem('tucuman-settings',JSON.stringify({time:'day',quality:'medium',motion:false,traffic:1})));
 await page.goto('http://127.0.0.1:4173/?qa=1');await page.waitForFunction(()=>window.__qa,null,{timeout:60000});
 await page.screenshot({path:'test-results/v4-intro.png'});await page.click('#play');await page.waitForTimeout(1000);
 const views=[['government',[5,8,-7],[-63,13,-23]],['francis',[-9,9,-81],[-30,16,-83]],['historic',[53,5,292],[34,4,316]],['cathedral',[58,7,65],[51,16,122]],['blocks',[30,190,440],[0,0,240]],['street',[-7,4,-164],[-7,5,-285]]];
 const positions=[];
 for(const [name,pos,target]of views){
  const actual=await page.evaluate(async({pos,target})=>{const {circlePolygon}=await import('./core.js'),p={x:pos[0],z:pos[2]},city=__game.getCity();if(city.colliders.near(p,1).some(b=>b.height>pos[1]&&circlePolygon(p,.5,b.points))){const road=__game.getMap().nearRoad(p,false);pos[0]=road.x;pos[2]=road.z;}__qa.view(pos,target);return pos;},{pos,target});
  positions.push({name,pos:actual,target});await page.waitForTimeout(700);await page.screenshot({path:`test-results/v4-${name}.png`});
 }
 assert.equal(errors.length,0,errors.join('\n'));
 await fs.writeFile('test-results/qa-city-v4.json',JSON.stringify({positions,errors,state:await page.evaluate(()=>__game.getState())},null,2));console.log(JSON.stringify({positions,errors}));
}finally{await browser.close();}
