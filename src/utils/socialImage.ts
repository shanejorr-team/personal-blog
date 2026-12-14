import type { ImageMetadata } from 'astro';
import sharp from 'sharp';

/**
 * Social preview (Open Graph / Twitter card) images.
 *
 * Post heroes are full-size originals (often 8-10 MB PNGs), which exceed the
 * preview-image size limits of X, LinkedIn and Facebook. Each post's hero is
 * instead rendered at build time into a small 1200x630 JPEG served from
 * /og/{section}/{slug}.jpg by src/pages/og/[section]/[slug].jpg.ts.
 */

export const SOCIAL_IMAGE_WIDTH = 1200;
export const SOCIAL_IMAGE_HEIGHT = 630;
const SOCIAL_IMAGE_QUALITY = 82;

/** URL path sections, matched to their content collections. */
export const SOCIAL_IMAGE_SECTIONS = {
  journal: 'photography-journal',
  writings: 'writings',
  adoption: 'adoption',
} as const;

export type SocialImageSection = keyof typeof SOCIAL_IMAGE_SECTIONS;

/** Path of a post's social preview image, or undefined if it has no hero. */
export function getSocialImagePath(
  section: SocialImageSection,
  slug: string,
  featuredImage: ImageMetadata | undefined,
): string | undefined {
  return featuredImage ? `/og/${section}/${slug}.jpg` : undefined;
}

/** Crop and resize a hero image into a social preview JPEG. */
export async function renderSocialImage(featuredImage: ImageMetadata): Promise<Buffer> {
  // Astro attaches the source file's path to imported images.
  const sourcePath = (featuredImage as ImageMetadata & { fsPath?: string }).fsPath;
  if (!sourcePath) {
    throw new Error(`Cannot find the source file for social image ${featuredImage.src}`);
  }

  return sharp(sourcePath)
    .rotate() // apply EXIF orientation
    .resize(SOCIAL_IMAGE_WIDTH, SOCIAL_IMAGE_HEIGHT, { fit: 'cover' })
    .flatten({ background: '#ffffff' }) // JPEG has no transparency
    .jpeg({ quality: SOCIAL_IMAGE_QUALITY, mozjpeg: true })
    .toBuffer();
}
