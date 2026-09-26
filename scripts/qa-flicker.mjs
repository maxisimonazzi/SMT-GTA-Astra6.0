import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';

const label = process.argv[2] || 'after', quality=process.argv[3]||'medium';
await fs.mkdir('test-results', {recursive: true});
const browser = await chromium.launch({channel: 'chrome', headless: true});
const page = await browser.newPage({viewport: {width: 1280, height: 800}}), errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
try {
  await page.addInitScript(quality=>localStorage.setItem('tucuman-settings',JSON.stringify({quality,time:'sunset',traffic:1,motion:false})),quality);
  await page.goto('http://127.0.0.1:4173/?qa=1');
  await page.waitForFunction(() => window.__qa, {timeout: 60000});
  await page.waitForTimeout(1800);
  await page.evaluate(() => { window.__qa.freeze(true); document.querySelector('#menu').classList.add('hidden'); });
  const report = await page.evaluate(() => {
    const map = window.__game.getMap(), points = [];
    // Follow fixed physical road points while the intro camera moves by centimetres.
    // Lighting and all actors are frozen. Large colour jumps expose depth fighting.
    for (const s of map.drivable) {
      for (const t of [.10, .15, .25, .45, .65, .8, .9]) for (const lateral of [-.30, 0, .3]) {
        const x = s.a.x + (s.b.x - s.a.x) * t + (s.b.z - s.a.z) / s.len * s.width * lateral;
        const z = s.a.z + (s.b.z - s.a.z) * t - (s.b.x - s.a.x) / s.len * s.width * lateral;
        if (Math.abs(x) < 300 && Math.abs(z) < 300) points.push([x, .066, z]);
      }
    }
    const pos = [185, 153, 148], target = [-18, 9, -6], frames = [];
    for (let i = 0; i < 12; i++) frames.push(window.__qa.sampleFrame([pos[0] + i * .035, pos[1], pos[2] - i * .02], target, points));
    const jumps = [];
    for (let i = 0; i < points.length; i++) {
      const samples = frames.map(f => f[i]).filter(Boolean); if (samples.length !== frames.length) continue;
      const range = Math.max(...[0, 1, 2].map(c => Math.max(...samples.map(s => s[c])) - Math.min(...samples.map(s => s[c]))));
      if (range > 45) jumps.push({point: points[i], range});
    }
    return {samples: points.length, unstable: jumps.length, examples: jumps.slice(0, 12), render: window.__qa.getRenderState()};
  });
  await page.screenshot({path: `test-results/v3-${label}-ground.png`});
  await page.evaluate(() => { document.querySelector('#menu').classList.remove('hidden'); window.__qa.freeze(false); });
  await page.waitForTimeout(4000);
  await page.screenshot({path: `test-results/v3-${label}-intro.png`});
  const result = {label, errors, ...report};
  console.log(JSON.stringify(result, null, 2));
  await fs.writeFile(`test-results/v3-${label}-flicker.json`, JSON.stringify(result, null, 2));
  if (errors.length || label !== 'before' && report.unstable > report.samples * .06) process.exitCode = 1;
} finally { await browser.close(); }
