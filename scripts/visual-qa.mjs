import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
await fs.mkdir('test-results',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
try{
 await page.goto('http://127.0.0.1:4173/?qa=1');
 await page.waitForFunction(()=>window.__qa,{timeout:60000});await page.click('#play');
 await page.waitForTimeout(2000);await page.screenshot({path:'test-results/v2-street.png'});
 const views=[['government',[5,8,-7],[-63,13,-23]],['francis',[17,7,-75],[-28,15,-85]],['historic',[65,4,326],[32,4,316]],['cathedral',[58,7,65],[51,16,122]]];
 for(const [name,pos,target]of views){await page.evaluate(({pos,target})=>{window.__qa.setTime('day');window.__qa.view(pos,target);},{pos,target});await page.waitForTimeout(500);await page.screenshot({path:`test-results/v2-${name}.png`});}
 const audit=await page.evaluate(async()=>{const {roadClearance}=await import('./street-furniture.js');const city=window.__game.getCity(),map=window.__game.getMap();return{furniture:city.furniturePositions.length,signals:city.signalMeshes.length,invalid:city.furniturePositions.filter(p=>roadClearance(map,p)<.64),landmarks:city.landmarks,stats:window.__game.getState()};});
 await page.evaluate(()=>window.__qa.view(null));await page.keyboard.press('Escape');await page.click('#pause-settings');await page.selectOption('#quality','high');await page.click('[data-time="sunset"]');await page.click('#panel-close');await page.waitForTimeout(1800);await page.screenshot({path:'test-results/v2-high.png'});
 const high=await page.evaluate(()=>window.__game.getState());
 console.log(JSON.stringify({errors,audit,high},null,2));await fs.writeFile('test-results/v2-visual-report.json',JSON.stringify({errors,audit,high},null,2));
 if(errors.length||audit.invalid.length)process.exitCode=1;
}finally{await browser.close();}
