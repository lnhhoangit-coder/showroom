import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createWriteStream } from 'node:fs';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

await import('./snapshot-v2.mjs');
await mkdir('public/media', { recursive: true });
for (const file of ['index.html', 'home.css', 'shop.js', 'media/highlands.jpg',  'tay-nguyen.js', 'support.js', 'banner-video.js',
  'media/terre-mont-hop-qua-2027.jpg', 'media/tuyen-chon-tay-nguyen-a.jpg', 'media/tuyen-chon-tay-nguyen-b.jpg']) {
  await copyFile('homepage/' + file, 'public/' + file);
}

const fontPackage = 'https://cdn.jsdelivr.net/npm/@fontsource/noto-serif@5.3.0/';
const fontFiles = ['latin', 'latin-ext', 'vietnamese'].map(
  subset => 'files/noto-serif-' + subset + '-600-normal.woff2'
);
await mkdir('public/fonts', { recursive: true });
await Promise.all([...fontFiles, 'LICENSE'].map(async file => {
  const response = await fetch(fontPackage + file);
  if (!response.ok) throw new Error('Noto Serif: ' + file + ' (' + response.status + ')');
  await writeFile('public/fonts/' + file.split('/').at(-1), Buffer.from(await response.arrayBuffer()));
}));

// Full files are shipped in the source archive. Deployments can supply ordered chunks.
const videoDirectory = 'banner-media';
const names = await readdir(videoDirectory);
const videos = [
  { input: 'banner-original.mp4', output: 'terre-mont-banner-a577cfca57b1.mp4', digest: 'a577cfca57b197e61c4240710fde855f0c87a1ffb9a0e60b7d30642d09cb1542' },
  { input: 'banner-1080.mp4', output: 'mang-den-banner.mp4', digest: '17f6fe73d992684c8ddb28b5f6bae7d1a6b05e157badca7d02568dd454f7625b' },
  { input: 'banner-720.mp4', output: 'mang-den-banner-720.mp4', digest: '29af4a7afc9a37ead72fa51e651c5f95aeb7bffbc6528d49ba8966931b3e4706' }
];
for (const { input, output, digest } of videos) {
  const parts = names.filter(name => name.startsWith(input + '.part')).sort();
  const bytes = names.includes(input)
    ? await readFile(join(videoDirectory, input))
    : Buffer.concat(await Promise.all(parts.map(name => readFile(join(videoDirectory, name)))));
  if (createHash('sha256').update(bytes).digest('hex') !== digest || bytes.toString('ascii', 4, 8) !== 'ftyp') {
    throw new Error('Invalid default banner video: ' + input);
  }
  await writeFile(join('public/media', output), bytes);
  console.log('Banner: ' + input + ' (' + bytes.length + ' bytes)');
}



const originalVideoUrl = new URL('https://drive.usercontent.google.com/download');
originalVideoUrl.search = new URLSearchParams({
  id: '1D4bfdQ08PELr3w7dUEaK8X18k4j93yz0',
  export: 'download',
  confirm: 't'
});
const originalVideo = 'public/media/terre-mont-banner-3f1f705720cf.mp4';
const originalSize = 335338287;
const originalDigest = '3f1f705720cf6a492014cd80b2dd7a142697364636e2784541651529c63d6f83';
const response = await fetch(originalVideoUrl, { signal: AbortSignal.timeout(120_000) });
if (!response.ok || !response.body || /text\/html/i.test(response.headers.get('content-type') ?? '')) {
  throw new Error('Original banner download failed (HTTP ' + response.status + ')');
}
const digest = createHash('sha256');
let size = 0;
await pipeline(
  Readable.fromWeb(response.body),
  async function* (chunks) {
    for await (const chunk of chunks) {
      size += chunk.length;
      if (size > originalSize) throw new Error('Original banner exceeded expected size');
      digest.update(chunk);
      yield chunk;
    }
  },
  createWriteStream(originalVideo + '.partial')
);
if (size !== originalSize || digest.digest('hex') !== originalDigest) {
  throw new Error('Original banner did not match the Drive file');
}
await rename(originalVideo + '.partial', originalVideo);
console.log('Original banner verified by SHA-256 (' + size + ' bytes)');
