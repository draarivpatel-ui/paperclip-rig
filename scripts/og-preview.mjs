// Renders the social preview card (docs/og-preview.png, 1200 x 630) with headless Chrome.
// Node stdlib only. Usage: node node scripts/og-preview.mjs
// Env: CHROME_PATH points at a Chrome or Chromium binary when it is not found automatically.
// On macOS, keep the render off the foreground:
//   taskpolicy -c background nice -n 15 node node scripts/og-preview.mjs
//
// The card markup below is served on 127.0.0.1, captured at 2x device scale and box filtered
// down to 1200 x 630, so the PNG depends only on this file, the font files under fonts/ and the Chrome
// build. A throwaway Chrome profile in one temp folder is removed on exit, together with the
// local server, whether the run succeeds, fails or is interrupted.

import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { inflateSync, deflateSync } from 'node:zlib';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OUTPUT = join(ROOT, 'docs', 'og-preview.png');
const WIDTH = 1200;
const HEIGHT = 630;
const SCALE = 2;

const CARD = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Paperclip preview card</title>
<style>
  @font-face { font-family: "Fraunces"; src: url(__FRAUNCES__) format("woff2"); font-weight: 100 900; font-display: block; }
  @font-face { font-family: "Hanken Grotesk"; src: url(__HANKEN__) format("woff2"); font-weight: 100 900; font-display: block; }
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
  body { background: #F8F5EE; color: #161615; font-family: "Hanken Grotesk", system-ui, -apple-system, "Segoe UI", sans-serif; }
  .art { position: absolute; inset: 0; width: 1200px; height: 630px; }
  .card { position: relative; box-sizing: border-box; width: 1200px; height: 630px; padding: 56px 72px 60px; display: flex; flex-direction: column; }
  .brand { display: flex; align-items: center; gap: 16px; }
  .brand svg { display: block; width: 44px; height: 44px; }
  .brand span { font-size: 27px; font-weight: 650; letter-spacing: -0.005em; }
  .url { position: absolute; top: 68px; right: 72px; font: 500 20px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; color: #5C574C; }
  h1 { margin: 46px 0 0; max-width: 600px; font-family: "Fraunces", "Iowan Old Style", "Palatino Linotype", Georgia, serif; font-size: 78px; line-height: 1.04; font-weight: 580; letter-spacing: -0.025em; }
  .lede { margin: 24px 0 0; max-width: 590px; font-size: 29px; line-height: 1.42; color: #5C574C; }
  .chips { display: flex; flex-wrap: wrap; gap: 12px; margin-top: auto; max-width: 600px; }
  .chip { padding: 10px 18px; border: 1.5px solid #CFC6B2; border-radius: 2px; background: #FFFFFF; font-size: 21px; font-weight: 600; color: #161615; }
</style>
</head>
<body>
<svg class="art" viewBox="0 0 1200 630" aria-hidden="true">
  <rect x="700" y="96" width="292" height="252" rx="2" fill="#FFFDF8" stroke="#CFC6B2"/>
  <rect x="712" y="108" width="120" height="104" rx="2" fill="#C84B31"/>
  <rect x="840" y="108" width="80" height="104" rx="2" fill="#2B4C7E"/>
  <rect x="928" y="108" width="52" height="48" rx="2" fill="#24594C"/>
  <rect x="928" y="164" width="52" height="48" rx="2" fill="#E4DDCD" stroke="#CFC6B2"/>
  <rect x="712" y="220" width="268" height="44" rx="2" fill="#F8F5EE" stroke="#8F876F"/>
  <path d="M779 220v44M846 220v44M913 220v44" stroke="#CFC6B2"/>
  <rect x="716" y="270" width="168" height="66" rx="2" fill="#E4DDCD" stroke="#CFC6B2"/>
  <rect x="892" y="270" width="84" height="66" rx="2" fill="#E4DDCD" stroke="#CFC6B2"/>
  <rect x="1030" y="96" width="14" height="14" fill="#161615"/>
  <rect x="1044" y="96" width="14" height="14" fill="#161615"/>
  <rect x="1086" y="96" width="14" height="14" fill="#161615"/>
  <rect x="1100" y="96" width="14" height="14" fill="#161615"/>
  <rect x="1016" y="110" width="14" height="14" fill="#161615"/>
  <rect x="1030" y="110" width="14" height="14" fill="#C84B31"/>
  <rect x="1044" y="110" width="14" height="14" fill="#C84B31"/>
  <rect x="1058" y="110" width="14" height="14" fill="#161615"/>
  <rect x="1072" y="110" width="14" height="14" fill="#161615"/>
  <rect x="1086" y="110" width="14" height="14" fill="#C84B31"/>
  <rect x="1100" y="110" width="14" height="14" fill="#C84B31"/>
  <rect x="1114" y="110" width="14" height="14" fill="#161615"/>
  <rect x="1016" y="124" width="14" height="14" fill="#161615"/>
  <rect x="1030" y="124" width="14" height="14" fill="#C84B31"/>
  <rect x="1044" y="124" width="14" height="14" fill="#F2B5A0"/>
  <rect x="1058" y="124" width="14" height="14" fill="#C84B31"/>
  <rect x="1072" y="124" width="14" height="14" fill="#C84B31"/>
  <rect x="1086" y="124" width="14" height="14" fill="#C84B31"/>
  <rect x="1100" y="124" width="14" height="14" fill="#C84B31"/>
  <rect x="1114" y="124" width="14" height="14" fill="#161615"/>
  <rect x="1016" y="138" width="14" height="14" fill="#161615"/>
  <rect x="1030" y="138" width="14" height="14" fill="#C84B31"/>
  <rect x="1044" y="138" width="14" height="14" fill="#C84B31"/>
  <rect x="1058" y="138" width="14" height="14" fill="#C84B31"/>
  <rect x="1072" y="138" width="14" height="14" fill="#C84B31"/>
  <rect x="1086" y="138" width="14" height="14" fill="#C84B31"/>
  <rect x="1100" y="138" width="14" height="14" fill="#C84B31"/>
  <rect x="1114" y="138" width="14" height="14" fill="#161615"/>
  <rect x="1030" y="152" width="14" height="14" fill="#161615"/>
  <rect x="1044" y="152" width="14" height="14" fill="#C84B31"/>
  <rect x="1058" y="152" width="14" height="14" fill="#C84B31"/>
  <rect x="1072" y="152" width="14" height="14" fill="#C84B31"/>
  <rect x="1086" y="152" width="14" height="14" fill="#C84B31"/>
  <rect x="1100" y="152" width="14" height="14" fill="#161615"/>
  <rect x="1044" y="166" width="14" height="14" fill="#161615"/>
  <rect x="1058" y="166" width="14" height="14" fill="#C84B31"/>
  <rect x="1072" y="166" width="14" height="14" fill="#C84B31"/>
  <rect x="1086" y="166" width="14" height="14" fill="#161615"/>
  <rect x="1058" y="180" width="14" height="14" fill="#161615"/>
  <rect x="1072" y="180" width="14" height="14" fill="#161615"/>
  <rect x="1016" y="232" width="26" height="26" fill="#C84B31"/>
  <rect x="1046" y="232" width="26" height="26" fill="#2B4C7E"/>
  <rect x="1076" y="232" width="26" height="26" fill="#24594C"/>
  <rect x="1106" y="232" width="26" height="26" fill="#E4DDCD" stroke="#CFC6B2"/>
  <path d="M700 520C790 400 900 600 1010 470S1100 380 1136 436" fill="none" stroke="#2B4C7E" stroke-width="4" stroke-linecap="round"/>
  <path d="M700 520L790 400M900 600L1010 470M1010 470L1100 380" stroke="#8F876F" stroke-width="1.5"/>
  <rect x="785" y="395" width="10" height="10" fill="#F8F5EE" stroke="#2B4C7E" stroke-width="2"/>
  <rect x="895" y="595" width="10" height="10" fill="#F8F5EE" stroke="#2B4C7E" stroke-width="2"/>
  <rect x="1095" y="375" width="10" height="10" fill="#F8F5EE" stroke="#2B4C7E" stroke-width="2"/>
  <circle cx="700" cy="520" r="7" fill="#161615"/>
  <circle cx="1136" cy="436" r="7" fill="#161615"/>
  <circle cx="1010" cy="470" r="9" fill="#C84B31"/>
</svg>
<main class="card">
  <div class="brand">
    <svg viewBox="0 0 120 120" aria-hidden="true"><path d="M60 34C60 50.67 62.65 67.55 60 84 59.17 89.14 50 96 50 96 50 96 40.74 89.15 40 84 37.27 64.86 36.82 45.07 40 26 41.01 19.94 46.5 14.75 52 12 56.77 9.61 63.23 9.61 68 12 73.5 14.75 79.09 19.92 80 26 83.26 47.76 83.7 70.31 80 92 78.81 98.99 72.15 104.48 66 108 61.95 110.32 56.67 108 52 108" fill="none" stroke="#161615" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <span>Paperclip Rig</span>
  </div>
  <span class="url">aariv.xyz/paperclip-rig</span>
  <h1>Rig the outline.<br>Pack the sheet.</h1>
  <p class="lede">Bezier editor, pixel animator and MaxRects atlas packer in one dependency free file.</p>
  <div class="chips">
    <span class="chip">Bezier editor</span>
    <span class="chip">Pixel animator</span>
    <span class="chip">MaxRects atlas packer</span>
  </div>
</main>
</body>
</html>`;

// The card sets its type in the fonts shipped with the page, embedded as data URIs, so the
// render does not depend on the fonts installed on the machine.
const FONT_FILES = { __FRAUNCES__: 'fraunces-var.woff2', __HANKEN__: 'hanken-grotesk-var.woff2' };

function cardMarkup() {
  let html = CARD;
  for (const [token, name] of Object.entries(FONT_FILES)) {
    const bytes = readFileSync(join(ROOT, 'fonts', name));
    html = html.split(token).join(`data:font/woff2;base64,${bytes.toString('base64')}`);
  }
  return html;
}

/* ---------- PNG codec (8 bit RGB and RGBA, no interlacing) ---------- */

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const CRC_TABLE = new Int32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c;
}
function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}
function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

function decodePng(buf) {
  if (!buf.subarray(0, 8).equals(SIGNATURE)) throw new Error('not a PNG file');
  let width = 0;
  let height = 0;
  let channels = 0;
  const idat = [];
  for (let offset = 8; offset + 12 <= buf.length;) {
    const length = buf.readUInt32BE(offset);
    const type = buf.toString('ascii', offset + 4, offset + 8);
    const data = buf.subarray(offset + 8, offset + 8 + length);
    if (crc32(buf.subarray(offset + 4, offset + 8 + length)) !== buf.readUInt32BE(offset + 8 + length)) {
      throw new Error(`corrupt ${type} chunk`);
    }
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      const depth = data[8];
      const colorType = data[9];
      if (depth !== 8 || (colorType !== 2 && colorType !== 6)) throw new Error(`unsupported PNG format: depth ${depth}, type ${colorType}`);
      if (data[10] !== 0 || data[11] !== 0 || data[12] !== 0) throw new Error('unsupported PNG compression, filter or interlace');
      channels = colorType === 2 ? 3 : 4;
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') {
      break;
    }
    offset += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * channels;
  const pixels = Buffer.alloc(height * stride);
  let pos = 0;
  for (let y = 0; y < height; y += 1) {
    const filter = raw[pos];
    pos += 1;
    const row = pixels.subarray(y * stride, (y + 1) * stride);
    const prior = y ? pixels.subarray((y - 1) * stride, y * stride) : null;
    raw.copy(row, 0, pos, pos + stride);
    pos += stride;
    for (let x = 0; x < stride; x += 1) {
      const left = x >= channels ? row[x - channels] : 0;
      const up = prior ? prior[x] : 0;
      const corner = prior && x >= channels ? prior[x - channels] : 0;
      if (filter === 1) row[x] = (row[x] + left) & 0xff;
      else if (filter === 2) row[x] = (row[x] + up) & 0xff;
      else if (filter === 3) row[x] = (row[x] + ((left + up) >> 1)) & 0xff;
      else if (filter === 4) row[x] = (row[x] + paeth(left, up, corner)) & 0xff;
      else if (filter !== 0) throw new Error(`unsupported PNG filter ${filter}`);
    }
  }
  return { width, height, channels, pixels };
}

function encodePng({ width, height, channels, pixels }) {
  const stride = width * channels;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0;
    pixels.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = channels === 3 ? 2 : 6;
  return Buffer.concat([
    SIGNATURE,
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/* Averages each SCALE x SCALE block. Colors are weighted by alpha so transparent edges stay clean. */
function downsample(image) {
  const { channels, pixels } = image;
  const width = image.width / SCALE;
  const height = image.height / SCALE;
  const opaque = channels === 3 || !pixels.some((v, i) => i % 4 === 3 && v !== 255);
  const outChannels = opaque ? 3 : 4;
  const out = Buffer.alloc(width * height * outChannels);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let dy = 0; dy < SCALE; dy += 1) {
        for (let dx = 0; dx < SCALE; dx += 1) {
          const i = ((y * SCALE + dy) * image.width + x * SCALE + dx) * channels;
          const alpha = channels === 4 ? pixels[i + 3] : 255;
          r += pixels[i] * alpha;
          g += pixels[i + 1] * alpha;
          b += pixels[i + 2] * alpha;
          a += alpha;
        }
      }
      const o = (y * width + x) * outChannels;
      out[o] = Math.round(r / a);
      out[o + 1] = Math.round(g / a);
      out[o + 2] = Math.round(b / a);
      if (outChannels === 4) out[o + 3] = Math.round(a / (SCALE * SCALE));
    }
  }
  return { width, height, channels: outChannels, pixels: out };
}

/* ---------- Capture ---------- */

// CHROME_PATH wins. Otherwise the macOS Applications folder is scanned for a browser bundle
// whose name ends in ".app" and holds "chrome"; its executable sits in Contents/MacOS under
// the bundle name. The vendor name is deliberately not spelled out.
function findChrome() {
  const candidates = [process.env.CHROME_PATH, '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean);
  try {
    for (const app of readdirSync('/Applications').sort()) {
      if (/chrome/i.test(app) && app.endsWith('.app')) {
        candidates.push(join('/Applications', app, 'Contents', 'MacOS', app.slice(0, -4)));
      }
    }
  } catch {
    /* no Applications folder */
  }
  const found = candidates.find((candidate) => existsSync(candidate));
  if (!found) throw new Error('Chrome not found; set CHROME_PATH to a Chrome or Chromium binary');
  return found;
}

function serveCard(html) {
  const body = Buffer.from(html, 'utf8');
  const server = createServer((req, res) => {
    if ((req.url || '/').split('?')[0] !== '/') {
      res.writeHead(404, { 'content-type': 'text/plain' });
      res.end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'content-length': body.length });
    res.end(body);
  });
  return new Promise((resolvePromise, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolvePromise(server));
  });
}

function capture(url, workDir, state) {
  const shot = join(workDir, 'capture.png');
  const args = [
    '--headless=new',
    `--user-data-dir=${join(workDir, 'profile')}`,
    `--screenshot=${shot}`,
    `--window-size=${WIDTH},${HEIGHT}`,
    `--force-device-scale-factor=${SCALE}`,
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-sync',
    '--disable-background-networking',
    '--disable-component-update',
    '--metrics-recording-only',
    '--mute-audio',
    '--lang=en-US',
    '--virtual-time-budget=2000',
    '--run-all-compositor-stages-before-draw',
    url,
  ];
  return new Promise((resolvePromise, reject) => {
    const chrome = spawn(findChrome(), args, { stdio: 'ignore' });
    state.chrome = chrome;
    const timer = setTimeout(() => {
      chrome.kill('SIGKILL');
      reject(new Error('Chrome capture timed out'));
    }, 60000);
    chrome.once('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    chrome.once('exit', (code) => {
      clearTimeout(timer);
      state.chrome = null;
      if (code === 0 && existsSync(shot)) resolvePromise(readFileSync(shot));
      else reject(new Error(`Chrome capture failed (exit ${code})`));
    });
  });
}

/* ---------- Main ---------- */

// One state object so an interrupt can tear down the same server, browser and temp folder
// that the run created.
const state = { server: null, chrome: null, workDir: null };

function teardown() {
  if (state.chrome) {
    try {
      state.chrome.kill('SIGKILL');
    } catch {
      /* already gone */
    }
    state.chrome = null;
  }
  if (state.server) {
    state.server.closeAllConnections();
    state.server.close();
    state.server = null;
  }
  if (state.workDir) {
    rmSync(state.workDir, { recursive: true, force: true });
    state.workDir = null;
  }
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    teardown();
    process.exit(130);
  });
}

async function main() {
  try {
    state.workDir = mkdtempSync(join(tmpdir(), 'og-preview-'));
    state.server = await serveCard(cardMarkup());
    const shot = await capture(`http://127.0.0.1:${state.server.address().port}/`, state.workDir, state);
    const image = decodePng(shot);
    if (image.width !== WIDTH * SCALE || image.height !== HEIGHT * SCALE) {
      throw new Error(`captured ${image.width}x${image.height}, expected ${WIDTH * SCALE}x${HEIGHT * SCALE}`);
    }
    const png = encodePng(downsample(image));
    mkdirSync(dirname(OUTPUT), { recursive: true });
    writeFileSync(OUTPUT, png);
    console.log(`${WIDTH}x${HEIGHT} ${png.length} bytes sha256 ${createHash('sha256').update(png).digest('hex')}`);
  } finally {
    teardown();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
