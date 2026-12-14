import rss from '@astrojs/rss';
import { locale } from '../i18n';
import { listPosts } from '../i18n/content';
import type { APIContext } from 'astro';

export async function GET(context: APIContext) {
  const { es, href, tagName, lang, t, adoption } = locale(context.url);
  const publishedPosts = await listPosts('adoption', es);

  return rss({
    title: adoption + ' - Shane Orr',
    description: t('Stories and reflections from our adoption journey', 'Historias y reflexiones sobre nuestro proceso de adopción'),
    site: new URL(href('/'), context.site),
    items: publishedPosts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      link: href(`/adoption/${post.slug}`),
      pubDate: post.data.date,
      categories: post.data.tags.map(tagName),
    })),
    customData: `<language>${lang}</language>`,
  });
}
