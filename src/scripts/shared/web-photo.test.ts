import assert from 'node:assert/strict';
import { test } from 'node:test';
import sharp from 'sharp';
import { webJPEG } from './web-photo';

function jpeg(width: number, height: number, orientation = 1) {
  return sharp({ create: { width, height, channels: 3, background: 'green' } })
    .withMetadata({ orientation }).jpeg().toBuffer();
}

test('limits the long edge, preserves the crop and honors EXIF rotation', async () => {
  const input = await jpeg(4000, 2000, 6);
  const normal = await sharp(await webJPEG(input)).metadata();
  assert.deepEqual([normal.width, normal.height], [1280, 2560]);
  assert.equal(normal.orientation, undefined);
  const hero = await sharp(await webJPEG(input, true)).metadata();
  assert.deepEqual([hero.width, hero.height], [1920, 3840]);
});

test('leaves small JPEGs byte-identical and avoids a second encoding', async () => {
  const input = await jpeg(512, 512);
  assert.deepEqual(await webJPEG(input), input);
  const web = await webJPEG(await jpeg(3000, 1500));
  assert.deepEqual(await webJPEG(web), web);
});

test('rejects non-JPEG input even if the filename looks valid', async () => {
  const png = await sharp(await jpeg(16, 16)).png().toBuffer();
  await assert.rejects(webJPEG(png), /Expected a JPEG/);
});
