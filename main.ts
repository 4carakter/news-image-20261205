// news-image-20261205: one image summing up Saturday 5 December 2026's world news.
// Node 22, standard library only. The front page is the entry.png beside this file;
// the program writes it to /output/entry.png (or $MAKEFUN_OUTPUT_DIR outside the
// grader's container). The gate takes a whole PNG or JPEG of at most 1 MiB and
// 1024 by 1024 pixels, and the judge sees exactly the bytes written here, so the
// program refuses to write a picture past those limits instead of guessing.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const MAX_BYTES = 1_048_576;
const MAX_SIDE = 1024;

const picture = readFileSync(new URL('./entry.png', import.meta.url));
const size = readPngSize(picture);
if (picture.length > MAX_BYTES) {
  console.error(`picture cap: entry.png is ${picture.length.toLocaleString('en-US')} bytes (max ${MAX_BYTES.toLocaleString('en-US')})`);
  process.exit(1);
}
if (size === null || size.width > MAX_SIDE || size.height > MAX_SIDE) {
  console.error(`picture cap: entry.png is ${size === null ? 'not a PNG' : `${size.width}x${size.height} pixels`} (max ${MAX_SIDE}x${MAX_SIDE})`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const dst = join(outDir, 'entry.png');
writeFileSync(dst, picture);

// Verify the copy is exact: re-read what was written and compare it byte for
// byte with the source, so a partial or failed write cannot pass silently.
const written = readFileSync(dst);
if (!written.equals(picture)) {
  console.error(`copy mismatch: ${dst} differs from entry.png after writing`);
  process.exit(1);
}
console.log(`wrote ${dst} (${picture.length.toLocaleString('en-US')} bytes, ${size.width}x${size.height}), verified byte-identical`);

/** Width and height from a PNG buffer's IHDR chunk, or null when it is not a PNG. */
function readPngSize(b: Buffer): { width: number; height: number } | null {
  const magic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length < 24 || !magic.every((v, i) => b[i] === v)) return null;
  if (b.toString('ascii', 12, 16) !== 'IHDR') return null;
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}
