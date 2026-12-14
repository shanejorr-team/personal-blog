import rss from '@astrojs/rss';
import { locale } from '../i18n';
import { listPosts } from '../i18n/content';
import type { APIContext } from 'astro';

export async function GET(context: APIContext) {
  const { es, href, tagName, lang, t, writings } = locale(context.url);
  const publishedPosts = await listPosts('writings', es);

  return rss({
    title: writings + ' - Shane Orr',
    description: t('Thoughts, tutorials, and musings on photography, technology, and life', 'Ideas, tutoriales y reflexiones sobre temas diversos'),
    site: new URL(href('/'), context.site),
    items: publishedPosts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      link: href(`/writings/${post.slug}`),
      pubDate: post.data.date,
      categories: post.data.tags.map(tagName),
    })),
    customData: `<language>${lang}</language>`,
  });
}
