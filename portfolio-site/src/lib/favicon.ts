/**
 * Build-time favicon images: from your photo (circle-cropped) when
 * src/assets/me.* exists, otherwise from the monogram in public/favicon.svg.
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { photoPath } from './photo';

const monogram = () => readFile(resolve(process.cwd(), 'public/favicon.svg'));

/** Square PNG of the given size. `round` crops the photo to a circle. */
export async function iconPng(size: number, round: boolean): Promise<Buffer> {
  if (!photoPath) {
    return sharp(await monogram(), { density: 384 }).resize(size, size).png().toBuffer();
  }
  const square = sharp(photoPath).rotate().resize(size, size, { fit: 'cover' });
  if (!round) return square.png().toBuffer();
  const mask = Buffer.from(
    `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}"/></svg>`,
  );
  return square.composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
}

/** A .ico file holding PNG images (supported by every current browser). */
export async function iconIco(sizes = [16, 32, 48]): Promise<Buffer> {
  const pngs = await Promise.all(sizes.map((s) => iconPng(s, true)));
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(sizes.length, 4);
  let offset = 6 + 16 * sizes.length;
  const entries = sizes.map((size, i) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt16LE(1, 4); // colour planes
    e.writeUInt16LE(32, 6); // bits per pixel
    e.writeUInt32LE(pngs[i].length, 8);
    e.writeUInt32LE(offset, 12);
    offset += pngs[i].length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...pngs]);
}
