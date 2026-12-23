// Generates MYRENT PWA icons (terracotta house mark) as PNGs at build time.
// Pure Node (zlib only) so no extra dependencies are needed.
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const outDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "client", "public", "icons");
mkdirSync(outDir, { recursive: true });

const TERRA = [196, 98, 45], CREAM = [245, 239, 224], INK = [26, 18, 8], SAGE = [122, 140, 110];

function pixel(x, y, maskable) {
  // coordinates in 0..1024 space
  const pad = maskable ? 180 : 110;
  // roof: two slanted bands
  const roofY = 215 + Math.abs(x - 512) * (255 / (512 - pad));
  if (y > roofY && y < roofY + 60 && x > pad - 20 && x < 1024 - pad + 20) return CREAM;
  // walls
  if (x >= pad + 90 && x <= 1024 - pad - 90 && y >= 470 && y <= 810) {
    if (x >= 437 && x <= 587 && y >= 610) return INK; // door
    const d1 = (x - (pad + 185)) ** 2 + (y - 575) ** 2;
    const d2 = (x - (1024 - pad - 185)) ** 2 + (y - 575) ** 2;
    if (d1 < 35 ** 2 || d2 < 35 ** 2) return SAGE; // windows
    return CREAM;
  }
  return TERRA;
}

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
export function iconPng(size, maskable = false) {
  const raw = Buffer.alloc(size * (size * 3 + 1));
  let o = 0;
  for (let j = 0; j < size; j++) {
    raw[o++] = 0;
    for (let i = 0; i < size; i++) {
      const [r, g, b] = pixel((i / size) * 1024, (j / size) * 1024, maskable);
      raw[o++] = r; raw[o++] = g; raw[o++] = b;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; // 8-bit RGB
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

if (process.argv[1] && process.argv[1].endsWith("generate-icons.mjs")) {
for (const [name, size, maskable] of [
  ["icon-192.png", 192, false],
  ["icon-512.png", 512, false],
  ["icon-maskable-512.png", 512, true],
  ["apple-touch-icon.png", 180, false],
  ["favicon-32.png", 32, false],
]) {
  writeFileSync(path.join(outDir, name), iconPng(size, maskable));
  console.log("wrote", name);
}
}
