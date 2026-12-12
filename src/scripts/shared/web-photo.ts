import sharp from 'sharp';

export const PHOTO_EDGE = 2560;
export const HERO_EDGE = 3840;

export async function checkPhotoSize(file: string, hero = false): Promise<string | null> {
  const edge = hero ? HERO_EDGE : PHOTO_EDGE;
  try {
    const { width, height } = await sharp(file).metadata();
    if (Math.max(width, height) <= edge) return null;
    return `${file} is ${width}×${height}. Export a copy with a longest edge of at most ${edge}px.`;
  } catch {
    return `Cannot read ${file}. Check the image and whether Git LFS downloaded it.`;
  }
}

/** Produce a display copy. Preserve the crop and avoid resampling small exports. */
export async function webJPEG(input: Buffer, hero = false): Promise<Buffer> {
  const edge = hero ? HERO_EDGE : PHOTO_EDGE;
  const image = sharp(input);
  const { format, width, height, orientation } = await image.metadata();
  if (format !== 'jpeg') throw new Error('Expected a JPEG file');
  if (Math.max(width, height) <= edge && (!orientation || orientation === 1)) return input;

  return image.autoOrient()
    .resize(edge, edge, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 90, chromaSubsampling: '4:4:4', progressive: true })
    .toBuffer();
}
