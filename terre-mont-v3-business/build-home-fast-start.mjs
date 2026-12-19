import { createReadStream, createWriteStream } from 'node:fs';
import { open, rename, unlink } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';

if (!process.argv[2]) await import('./build-home-base.mjs');

const file = process.argv[2] || 'public/media/terre-mont-banner-3f1f705720cf.mp4';
const out = file + '.faststart';
const input = await open(file, 'r');

const read = async (length, position) => {
  const b = Buffer.alloc(length);
  const { bytesRead } = await input.read(b, 0, length, position);
  if (bytesRead !== length) throw Error('Unexpected end of MP4');
  return b;
};
const atom = (b, at, end) => {
  if (at + 8 > end) throw Error('Invalid MP4 atom header');
  const short = b.readUInt32BE(at);
  const type = b.toString('ascii', at + 4, at + 8);
  if (short === 1 && at + 16 > b.length) throw Error('Missing extended MP4 atom size');
  const size = short === 1 ? Number(b.readBigUInt64BE(at + 8)) : short || end - at;
  const header = short === 1 ? 16 : 8;
  if (!Number.isSafeInteger(size) || size < header || at + size > end) throw Error('Invalid MP4 atom length: ' + type);
  return { type, size, header };
};

try {
  const total = (await input.stat()).size;
  const top = [];
  for (let pos = 0; pos < total;) {
    const head = await read(Math.min(16, total - pos), pos);
    const a = atom(head, 0, total - pos);
    top.push({ ...a, pos });
    pos += a.size;
  }
  const media = top.filter(x => x.type === 'mdat');
  const metadata = top.filter(x => x.type === 'moov');
  if (media.length !== 1 || metadata.length !== 1) throw Error('Expected a conventional single-mdat MP4');
  const mdat = media[0], moov = metadata[0];
  if (moov.pos < mdat.pos) {
    console.log('Banner MP4 is already fast start');
  } else {
    if (moov.size > 32 * 1024 * 1024) throw Error('Unexpectedly large MP4 metadata');
    const b = await read(moov.size, moov.pos);
    const containers = new Set(['moov', 'trak', 'mdia', 'minf', 'stbl']);
    let adjusted = 0;
    function walk(start, end) {
      for (let at = start; at < end;) {
        const a = atom(b, at, end);
        const body = at + a.header;
        if (containers.has(a.type)) walk(body, at + a.size);
        if (a.type === 'stco' || a.type === 'co64') {
          if (a.size < a.header + 8) throw Error('Invalid MP4 chunk table');
          const n = b.readUInt32BE(body + 4), bytes = a.type === 'stco' ? 4 : 8;
          if (body + 8 + bytes * n > at + a.size) throw Error('Truncated MP4 chunk table');
          for (let j = 0; j < n; j++) {
            const off = body + 8 + j * bytes;
            const pos = bytes === 4 ? BigInt(b.readUInt32BE(off)) : b.readBigUInt64BE(off);
            if (pos < BigInt(mdat.pos + mdat.header) || pos >= BigInt(mdat.pos + mdat.size)) throw Error('MP4 chunk outside media data');
            const next = pos + BigInt(moov.size);
            if (bytes === 4) b.writeUInt32BE(Number(next), off);
            else b.writeBigUInt64BE(next, off);
            adjusted++;
          }
        }
        at += a.size;
      }
    }
    walk(0, b.length);
    if (!adjusted) throw Error('No MP4 chunk offsets found');
    const copy = (start, end) => createReadStream(file, { start, end: end - 1 });
    await pipeline(async function* () {
      if (mdat.pos) yield* copy(0, mdat.pos);
      yield b;
      yield* copy(mdat.pos, moov.pos);
      if (moov.pos + moov.size < total) yield* copy(moov.pos + moov.size, total);
    }, createWriteStream(out, { flags: 'wx' }));
    const result = await open(out, 'r');
    try {
      if ((await result.stat()).size !== total) throw Error('MP4 size changed');
    } finally { await result.close(); }
    await rename(out, file);
    console.log('Banner MP4 fast start: moved ' + moov.size + ' bytes of metadata, adjusted ' + adjusted + ' offsets; media bytes unchanged.');
  }
} catch (e) {
  await unlink(out).catch(() => {});
  throw e;
} finally { await input.close(); }
