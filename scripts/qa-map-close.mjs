import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];
page.on('pageerror',e=>errors.push(e.stack));
try{
 await page.addInitScript(()=>localStorage.setItem('tucuman-settings',JSON.stringify({quality:'low',time:'day',traffic:0,motion:false,volume:0})));
 await page.goto('http://localhost:4173/?qa=1');await page.waitForFunction(()=>window.__qa,null,{timeout:90000});await page.click('#play');
 for(let i=0;i<12;i++){
  await page.click('#map-open');
  await page.evaluate(()=>{const s=document.querySelector('#map-place');for(const id of ['padilla','fet']){s.value=String(__game.getCity().landmarks.findIndex(p=>p.id===id));s.dispatchEvent(new Event('change'));}});
  await page.click('#panel-close');await page.waitForTimeout(300);
 }
 assert.equal(errors.length,0,errors.join('\n'));
 console.log('PASS Twelve rapid place-selection / map-close cycles without Leaflet errors');
}finally{await browser.close();}
