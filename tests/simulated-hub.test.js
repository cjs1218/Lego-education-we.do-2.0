const { chromium } = require('playwright');
const mock = () => {
  window.__writes = []; window.__notify = {};
  const mkChar = (uuid, svc) => {
    const listeners = [];
    const ch = {
      uuid, properties: { write: true, writeWithoutResponse: true },
      addEventListener: (t, f) => listeners.push(f),
      startNotifications: async () => ch,
      writeValueWithResponse: async (d) => { window.__writes.push([uuid.slice(4,8), ...d]); },
      readValue: async () => new DataView(new Uint8Array([87]).buffer),
    };
    window.__notify[uuid.slice(4,8)] = (bytes) => listeners.forEach(f => f({ target: { value: new DataView(new Uint8Array(bytes).buffer) } }));
    return ch;
  };
  const svc = (uuid) => ({ getCharacteristic: async (c) => mkChar(typeof c === 'string' && c.length > 10 ? c : '0000' + (c === 'battery_level' ? '2a19' : c) ) });
  navigator.bluetooth = { requestDevice: async () => ({
    name: 'LPF2 Smart Hub', addEventListener: () => {},
    gatt: { connected: true, connect: async function () { return { getPrimaryService: async (u) => svc(u) }; }, getPrimaryService: async (u) => svc(u), disconnect() {} },
  }) };
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
  await p.addInitScript(mock);
  await p.goto('file://' + __dirname + '/../index.html');
  await p.waitForTimeout(800);
  await p.click('#connectBtn'); await p.waitForTimeout(300);
  // attach motor on port 1, distance sensor on port 2
  await p.evaluate(() => { __notify['1527']([1,1,0,1]); __notify['1527']([2,1,0,35]); __notify['1560']([0,2,7]); });
  await p.waitForTimeout(200);
  console.log('status:', await p.textContent('#status'), '|', await p.textContent('#battery'), '|', await p.textContent('#portA'), '|', await p.textContent('#portB'), '| dist', await p.textContent('#sDist'));
  await p.evaluate(() => __writes.length = 0);
  await p.click('#playBtn'); await p.waitForTimeout(400);
  console.log('screen while running:', await p.textContent('#screen'));
  await p.waitForTimeout(2400);
  console.log('writes from example program:', JSON.stringify(await p.evaluate(() => __writes)));
  // trigger 'when closer than 30': far first then close
  await p.evaluate(() => { __writes.length = 0; __notify['1560']([0,2,9]); });
  await p.waitForTimeout(100);
  await p.evaluate(() => __notify['1560']([0,2,1]));
  await p.waitForTimeout(500);
  console.log('after close event:', await p.textContent('#screen'), JSON.stringify(await p.evaluate(() => __writes)));
  await p.click('#stopBtn'); await p.waitForTimeout(200);
  console.log('stop:', await p.textContent('#screen'), JSON.stringify(await p.evaluate(() => __writes.slice(-3))));
  await p.screenshot({ path: __dirname + '/screenshot.png' });
  console.log('errors:', errs);
  await b.close();
})();
