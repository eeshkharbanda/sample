// Usage: node render.js <outDir> [fps] [onlyTimesCsv]
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const out = process.argv[2], fps = +(process.argv[3] || 30), only = process.argv[4];
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await p.goto('file://' + path.resolve(__dirname, 'reel.html'));
  await p.evaluate(() => document.fonts.ready);
  const total = await p.evaluate(() => window.TOTAL);
  const times = only ? only.split(',').map(Number) : [...Array(Math.round(total * fps)).keys()].map(f => f / fps);
  for (let k = 0; k < times.length; k++) {
    await p.evaluate(t => render(t), times[k]);
    await p.screenshot({ path: `${out}/${String(k).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 93 });
  }
  console.log('frames', times.length, 'total', total);
  await b.close();
})();
