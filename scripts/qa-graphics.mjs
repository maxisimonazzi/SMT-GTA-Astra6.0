import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';

await fs.mkdir('test-results', {recursive: true});
const browser = await chromium.launch({channel: 'chrome', headless: true});
const page = await browser.newPage({viewport: {width: 1440, height: 900}}), errors = [], samples = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
try {
  await page.goto('http://127.0.0.1:4173/?qa=1');
  await page.waitForFunction(() => window.__qa, {timeout: 60000});
  for (const quality of ['low', 'medium', 'high']) {
    for (const time of ['day', 'sunset', 'night']) {
      await page.click('#settings-open');
      await page.selectOption('#quality', quality);
      await page.click(`[data-time="${time}"]`);
      await page.click('#panel-close');
      await page.waitForTimeout(1600);
      const sample = await page.evaluate(() => ({...window.__game.getState(), render: window.__qa.getRenderState()}));
      assert.ok(sample.render.draws > 100);
      assert.equal(sample.settings.quality, quality);
      assert.equal(sample.settings.time, time);
      if (quality !== 'low') assert.ok(sample.render.samples > 0);
      if (quality === 'high') {
        assert.ok(sample.render.aoProjection);
        assert.equal(sample.render.aoNear, sample.render.near);
        assert.equal(sample.render.aoFar, sample.render.far);
        assert.ok(sample.render.aoExcluded > 0);
      }
      await page.screenshot({path: `test-results/v3-intro-${quality}-${time}.png`});
      samples.push({quality, time, fps: sample.fps, render: sample.render});
      console.log(`PASS intro ${quality}/${time}: ${sample.fps} FPS, ${sample.render.draws} draws`);
    }
  }
  await page.click('#settings-open');
  await page.uncheck('#motion');
  await page.click('[data-time="sunset"]');
  await page.click('#panel-close');
  await page.waitForTimeout(2000);
  const stillA = await page.evaluate(() => window.__qa.getRenderState().camera);
  await page.waitForTimeout(500);
  const stillB = await page.evaluate(() => window.__qa.getRenderState().camera);
  assert.ok(Math.hypot(...stillB.map((v, i) => v - stillA[i])) < .002, 'Reduced-motion intro remains still');
  await page.click('#play');
  await page.keyboard.down('w'); await page.waitForTimeout(1000); await page.keyboard.up('w');
  const moving = await page.evaluate(() => window.__qa.getRenderState());
  assert.ok(moving.aoProjection && moving.near === .5 && moving.aoNear === .5, 'AO follows the gameplay camera projection');
  await page.keyboard.press('c'); await page.keyboard.press('c'); await page.waitForTimeout(1000);
  const hood = await page.evaluate(() => window.__qa.getRenderState());
  assert.equal(hood.near, .3); assert.equal(hood.aoNear, .3);
  await page.screenshot({path: 'test-results/v3-hood-high.png'});
  await page.keyboard.press('c');
  await page.keyboard.down(' '); await page.waitForTimeout(1500); await page.keyboard.up(' ');
  await page.screenshot({path: 'test-results/v3-street-high.png'});
  const stabilization = await page.evaluate(async () => {
    const {stabilizeSun} = await import('./render-stability.js');
    const sun = window.__game.getCity().scene.children.find(o => o.isDirectionalLight);
    window.__qa.freeze(true);
    stabilizeSun(sun, {x: 0, z: 0}); const a = sun.target.position.toArray();
    stabilizeSun(sun, {x: .00001, z: .00001}); const b = sun.target.position.toArray();
    const stable = a.every((v, i) => v === b[i]);
    window.__qa.freeze(false); return stable;
  });
  assert.ok(stabilization, 'Sub-texel movement does not change the shadow projection');
  assert.equal(errors.length, 0, errors.join('\n'));
  await fs.writeFile('test-results/v3-graphics-report.json', JSON.stringify({samples, errors, reducedMotion: true, cameraProjection: true, stableShadows: true}, null, 2));
  console.log('PASS reduced motion, camera depth, ambient occlusion and shadow stability');
} finally { await browser.close(); }
