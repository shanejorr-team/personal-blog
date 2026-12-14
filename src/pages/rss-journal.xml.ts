import rss from '@astrojs/rss';
import { locale } from '../i18n';
import { listPosts } from '../i18n/content';
import type { APIContext } from 'astro';

export async function GET(context: APIContext) {
  const { es, href, tagName, lang, t, journal } = locale(context.url);
  const publishedPosts = await listPosts('photography-journal', es);

  return rss({
    title: journal + ' - Shane Orr',
    description: t('Travel photo stories and essays from around the world', 'Relatos de viaje y ensayos fotográficos de todo el mundo'),
    site: new URL(href('/'), context.site),
    items: publishedPosts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      link: href(`/journal/${post.slug}`),
      pubDate: post.data.date,
      categories: post.data.tags.map(tagName),
    })),
    customData: `<language>${lang}</language>`,
  });
}
