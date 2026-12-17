#!/usr/bin/env node
// Checks a local artifact page in headless Chrome at full-screen and pane sizes (pass 375x812 for phone),
// without touching the Claude app's browser pane.
// Usage: node .agents/skills/design-artifact/check-artifact.mjs <url> <out-dir> [WxH ...]
// Prints, for each size, the real viewport width, any sideways overflow and its
// widest offenders, and script errors, and saves a full-page screenshot to <out-dir>.
// Chrome is started fresh and quit at the end, so nothing is left open.
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [url, out, ...sizeArgs] = process.argv.slice(2);
if (!url || !out) { console.error('usage: check-artifact.mjs <url> <out-dir> [WxH ...]'); process.exit(2); }
const sizes = (sizeArgs.length ? sizeArgs : ['1440x900', '720x900'])
  .map(s => s.split('x').map(Number));
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
mkdirSync(out, { recursive: true });
const profile = mkdtempSync(join(tmpdir(), 'check-artifact-'));
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));

let ws;
const done = code => { try { ws?.close(); } catch {} chrome.kill(); setTimeout(() => { rmSync(profile, { recursive: true, force: true }); process.exit(code); }, 300); };
setTimeout(() => { console.error('timed out'); done(1); }, 60000);

try {
  const portFile = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !existsSync(portFile); i++) await sleep(100);
  const port = readFileSync(portFile, 'utf8').split('\n')[0];
  const page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const pending = new Map(), waiters = [], errors = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a => a.value ?? a.description).join(' '));
    waiters.filter(w => w.method === m.method).forEach(w => { w.resolve(m); waiters.splice(waiters.indexOf(w), 1); });
  };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const once = method => new Promise(resolve => waiters.push({ method, resolve }));
  await send('Page.enable'); await send('Runtime.enable');

  const report = [];
  for (const [width, height] of sizes) {
    errors.length = 0;
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    const loaded = once('Page.loadEventFired');
    await send('Page.navigate', { url });
    await loaded; await sleep(800);
    const r = await send('Runtime.evaluate', { returnByValue: true, expression: `(() => {
      const vw = innerWidth, sw = document.documentElement.scrollWidth;
      const wide = [...document.body.querySelectorAll('*')].map(e => [e, e.getBoundingClientRect()])
        .filter(([e, b]) => b.width && b.right > vw + 1 && getComputedStyle(e).position !== 'fixed')
        .sort((a, b) => b[1].right - a[1].right).slice(0, 5)
        .map(([e, b]) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\\s+/).join('.') : '') + ' right=' + Math.round(b.right));
      return { innerWidth: vw, scrollWidth: sw, pageHeight: document.documentElement.scrollHeight, overflowsSideways: sw > vw + 1, pastRightEdge: wide };
    })()` });
    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
    const file = join(out, `check-${width}x${height}.png`);
    writeFileSync(file, Buffer.from(shot.result.data, 'base64'));
    report.push({ size: `${width}x${height}`, ...r.result.result.value, scriptErrors: [...errors], screenshot: file });
  }
  // One short line per size, to keep the report cheap to read.
  for (const r of report) {
    const asked = Number(r.size.split('x')[0]);
    const bad = [r.innerWidth > asked + 1 && `TOO WIDE: the phone zooms out to fit ${r.innerWidth}px`, r.overflowsSideways && `OVERFLOW scrollWidth=${r.scrollWidth}`, r.pastRightEdge.length && `past edge: ${r.pastRightEdge.join(', ')}`,
      r.scriptErrors.length && `ERRORS: ${r.scriptErrors.join(' | ').slice(0, 300)}`].filter(Boolean);
    console.log(`${r.size} (viewport ${r.innerWidth}, height ${r.pageHeight}): ${bad.length ? bad.join('; ') : 'ok'} -> ${r.screenshot}`);
  }
  done(0);
} catch (e) { console.error(e); done(1); }
