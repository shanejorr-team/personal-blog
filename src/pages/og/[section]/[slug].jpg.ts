import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import {
  SOCIAL_IMAGE_SECTIONS,
  renderSocialImage,
  type SocialImageSection,
} from '../../../utils/socialImage';

// Builds /og/{section}/{slug}.jpg for every post that has a featured image.
export const getStaticPaths = (async () => {
  const sections = Object.entries(SOCIAL_IMAGE_SECTIONS) as [
    SocialImageSection,
    (typeof SOCIAL_IMAGE_SECTIONS)[SocialImageSection],
  ][];

  const paths = await Promise.all(
    sections.map(async ([section, collection]) => {
      const posts = await getCollection(collection);
      return posts
        .filter((post) => post.data.featuredImage)
        .map((post) => ({
          // Match the slugs the post pages use (`post.slug`). The writings
          // collection's legacy glob loader sets `slug` at runtime, but its
          // type only declares `id`.
          params: { section, slug: 'slug' in post ? post.slug : post.id },
          props: { featuredImage: post.data.featuredImage! },
        }));
    }),
  );

  return paths.flat();
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const image = await renderSocialImage(props.featuredImage);
  return new Response(new Uint8Array(image), {
    headers: { 'Content-Type': 'image/jpeg' },
  });
};
