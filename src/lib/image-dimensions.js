import { closeSync, openSync, readSync } from "node:fs";
import path from "node:path";

/**
 * Reads the pixel width of a local image in /public from its file header
 * (WebP, JPEG, PNG) without decoding it. Used to decide which photos are large
 * enough to be shown wide inside an article; small ones stay in the gallery.
 */
const cache = new Map();

function readHead(file, bytes) {
  const fd = openSync(file, "r");
  try {
    const buf = Buffer.alloc(bytes);
    const read = readSync(fd, buf, 0, bytes, 0);
    return buf.subarray(0, read);
  } finally {
    closeSync(fd);
  }
}

function webpWidth(b) {
  const chunk = b.toString("ascii", 12, 16);
  if (chunk === "VP8 ") return b.readUInt16LE(26) & 0x3fff;
  if (chunk === "VP8L") return 1 + (((b[22] & 0x3f) << 8) | b[21]);
  if (chunk === "VP8X") return 1 + b.readUIntLE(24, 3);
  return null;
}

function jpegWidth(b) {
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) return null;
    const marker = b[i + 1];
    const length = b.readUInt16BE(i + 2);
    // SOF0–SOF15 except DHT (C4), JPG (C8) and DAC (CC) carry the frame size.
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return b.readUInt16BE(i + 7);
    }
    i += 2 + length;
  }
  return null;
}

export function getLocalImageWidth(src) {
  if (typeof src !== "string" || !src.startsWith("/")) return null;
  if (cache.has(src)) return cache.get(src);

  let width = null;
  try {
    const file = path.join(process.cwd(), "public", decodeURIComponent(src.split("?")[0]));
    const head = readHead(file, 64 * 1024);
    if (head.toString("ascii", 0, 4) === "RIFF" && head.toString("ascii", 8, 12) === "WEBP") width = webpWidth(head);
    else if (head[0] === 0xff && head[1] === 0xd8) width = jpegWidth(head);
    else if (head.toString("ascii", 1, 4) === "PNG") width = head.readUInt32BE(16);
  } catch {
    width = null;
  }

  cache.set(src, width);
  return width;
}
