// Captures the overlay (stage.html) frame by frame and pipes PNGs into ffmpeg, which
// composites them over the NASA background video and muxes the mixed audio.
// Usage: node render.js <out.mp4> <bg.mp4> <audio.wav> <seconds> [startSecond]
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const puppeteer = require(process.env.PPTR || 'puppeteer-core');
const [out, bg, audio, secs, start0] = process.argv.slice(2);
const noAudio = audio === 'none';
const DIR = __dirname, R = path.dirname(DIR);
const FPS = 30, T0 = Number(start0 || 0), DUR = Number(secs);
const frames = Math.round(DUR * FPS);
const spec = JSON.parse(fs.readFileSync(path.join(R, 'scenes.json'), 'utf8'));
const captions = JSON.parse(fs.readFileSync(path.join(DIR, 'captions.json'), 'utf8'));
const world = JSON.parse(fs.readFileSync(path.join(R, 'assets/data/countries-110m.json'), 'utf8'));

(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--disable-gpu', '--font-render-hinting=none', '--allow-file-access-from-files'], defaultViewport: { width: 1920, height: 1080, deviceScaleFactor: 1 }, protocolTimeout: 0 });
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(DIR, 'stage.html'), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate((d) => window.init(d), { spec, captions, world });
  const args = ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-ss', String(T0), '-i', bg];
  if (!noAudio) args.push('-ss', String(T0), '-i', audio);
  args.push('-filter_complex', '[1:v]setpts=PTS-STARTPTS[bg];[bg][0:v]overlay=format=auto[v]', '-map', '[v]');
  if (noAudio) args.push('-an'); else args.push('-map', '2:a', '-c:a', 'aac', '-b:a', '192k');
  args.push('-t', String(DUR), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), out);
  const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let i = 0; i < frames; i++) {
    const t = T0 + i / FPS;
    await page.evaluate((x) => window.render(x), t);
    const png = await page.screenshot({ omitBackground: true, type: 'png', optimizeForSpeed: true });
    if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 300 === 0) console.error('frame', i, '/', frames, ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  await browser.close();
  console.error('done', out);
})().catch((e) => { console.error('render failed:', e.message); process.exit(1); });
