const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  p.on('requestfailed', r => errs.push('failed: ' + r.url().slice(-40)));
  await p.goto('file://' + __dirname + '/../index.html'); await p.waitForTimeout(500);
  await p.evaluate(() => {
    loadJson({ blocks: { languageVersion: 0, blocks: [
      { type: 'hub_when_play', x: 10, y: 10, next: { block: { type: 'controls_repeat_ext', inputs: { TIMES: { shadow: { type: 'math_number', fields: { NUM: 3 } } },
        DO: { block: { type: 'hub_show', inputs: { VALUE: { block: { type: 'hub_timer' } } } , next: { block: { type: 'hub_wait', inputs: { SECS: { shadow: { type: 'math_number', fields: { NUM: 0.1 } } } } } } } } },
        next: { block: { type: 'hub_forever', inputs: { DO: { block: { type: 'controls_if', inputs: { IF0: { block: { type: 'hub_tilted', fields: { DIR: 'left' } } }, DO0: { block: { type: 'hub_show', inputs: { VALUE: { shadow: { type: 'text', fields: { TEXT: 'LEFT' } } } } } } } } } } } } } } },
      { type: 'hub_when_button', x: 400, y: 10, next: { block: { type: 'hub_show', inputs: { VALUE: { shadow: { type: 'text', fields: { TEXT: 'BUTTON' } } } } } } },
    ] } });
    hub.sensors.hasTilt = true;
  });
  await p.click('#playBtn'); await p.waitForTimeout(500);
  console.log('after loop:', await p.textContent('#screen'));
  await p.evaluate(() => { hub.sensors.tiltX = -30; }); await p.waitForTimeout(100);
  console.log('tilt left:', await p.textContent('#screen'));
  await p.evaluate(() => { hub.sensors.tiltX = 0; hub.sensors.button = true; }); await p.waitForTimeout(100);
  console.log('button:', await p.textContent('#screen'));
  console.log('running dot:', await p.getAttribute('#runDot', 'class'));
  await p.click('#stopBtn'); await p.waitForTimeout(100);
  console.log('stopped dot:', await p.getAttribute('#runDot', 'class'), errs);
  await b.close();
})();
