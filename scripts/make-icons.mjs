// Generates crisp PWA icons (dark slate background + emerald dumbbell emblem) with zero dependencies.
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const BG = [9, 13, 22];        // #090d16
const CARD = [18, 28, 45];     // #121c2d
const ACCENT = [16, 185, 129]; // #10b981
const GLOW = [52, 211, 153];   // #34d399

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

function png(size, rgb) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    rgb.copy(raw, y * (size * 3 + 1) + 1, y * size * 3, (y + 1) * size * 3);
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function inRoundedRect(x, y, cx, cy, hw, hh, r) {
  const dx = Math.max(Math.abs(x - cx) - hw + r, 0);
  const dy = Math.max(Math.abs(y - cy) - hh + r, 0);
  return dx * dx + dy * dy <= r * r;
}

function sampleColor(x, y) {
  // Subtle ring & card glow
  const distCenter = Math.hypot(x - 0.5, y - 0.5);
  let r = BG[0], g = BG[1], b = BG[2];

  if (inRoundedRect(x, y, 0.5, 0.5, 0.44, 0.44, 0.14)) {
    const grad = Math.max(0, 1 - distCenter * 1.4);
    r = CARD[0] + grad * 10;
    g = CARD[1] + grad * 22;
    b = CARD[2] + grad * 18;
  }

  // Outer emerald ring
  if (distCenter >= 0.34 && distCenter <= 0.37) {
    r = ACCENT[0]; g = ACCENT[1]; b = ACCENT[2];
  }

  // Dumbbell rotated -28 deg around center
  const angle = (28 * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const rx = (x - 0.5) * cos - (y - 0.5) * sin + 0.5;
  const ry = (x - 0.5) * sin + (y - 0.5) * cos + 0.5;

  const isBar = inRoundedRect(rx, ry, 0.5, 0.5, 0.16, 0.028, 0.015);
  const isLeftOuter = inRoundedRect(rx, ry, 0.30, 0.5, 0.032, 0.115, 0.018);
  const isLeftInner = inRoundedRect(rx, ry, 0.365, 0.5, 0.026, 0.085, 0.015);
  const isRightInner = inRoundedRect(rx, ry, 0.635, 0.5, 0.026, 0.085, 0.015);
  const isRightOuter = inRoundedRect(rx, ry, 0.70, 0.5, 0.032, 0.115, 0.018);

  if (isBar || isLeftOuter || isLeftInner || isRightInner || isRightOuter) {
    const highlight = Math.max(0, 1 - Math.abs(ry - 0.46) * 4);
    r = ACCENT[0] + (GLOW[0] - ACCENT[0]) * highlight;
    g = ACCENT[1] + (GLOW[1] - ACCENT[1]) * highlight;
    b = ACCENT[2] + (GLOW[2] - ACCENT[2]) * highlight;
  }

  return [r, g, b];
}

function render(size) {
  const ss = 3;
  const out = Buffer.alloc(size * size * 3);
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let tr = 0, tg = 0, tb = 0;
      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const [cr, cg, cb] = sampleColor((px + (sx + 0.5) / ss) / size, (py + (sy + 0.5) / ss) / size);
          tr += cr; tg += cg; tb += cb;
        }
      }
      const n = ss * ss;
      const idx = (py * size + px) * 3;
      out[idx] = Math.round(tr / n);
      out[idx + 1] = Math.round(tg / n);
      out[idx + 2] = Math.round(tb / n);
    }
  }
  return png(size, out);
}

const dir = new URL('../public/icons/', import.meta.url);
mkdirSync(dir, { recursive: true });
for (const [name, size] of [
  ['icon-192.png', 192],
  ['icon-512.png', 512],
  ['apple-touch-icon.png', 180],
]) {
  writeFileSync(new URL(name, dir), render(size));
  console.log('wrote', name);
}

writeFileSync(
  new URL('favicon.svg', dir),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="22" fill="#090d16"/>
  <rect x="6" y="6" width="88" height="88" rx="18" fill="#121c2d" stroke="#10b981" stroke-width="3"/>
  <g transform="rotate(-28 50 50)" fill="#10b981">
    <rect x="34" y="47" width="32" height="6" rx="3" fill="#34d399"/>
    <rect x="26" y="38" width="7" height="24" rx="3"/>
    <rect x="34" y="41" width="6" height="18" rx="2.5"/>
    <rect x="60" y="41" width="6" height="18" rx="2.5"/>
    <rect x="67" y="38" width="7" height="24" rx="3"/>
  </g>
</svg>\n`,
);
console.log('wrote favicon.svg');
