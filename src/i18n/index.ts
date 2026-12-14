import catalog from './es.json';
import type { Photo } from '../utils/db';

export function locale(url: URL) {
  const es = /^\/es(\/|$)/.test(url.pathname);
  const path = url.pathname.replace(/^\/es(?=\/|$)/, '') || '/';
  const href = (route: string) => es ? '/es' + route : route;
  const t = (english: string, spanish: string) => es ? spanish : english;
  const term = (group: keyof typeof catalog, key: string) =>
    es ? (catalog[group] as Record<string, string>)[key] ?? key : key;
  const place = (name: string) => term('places', name);
  const tagName = (tag: string) => term('tags', tag);
  const photoText = (photo: Photo) => es ? {
    ...photo,
    caption: term('captions', photo.caption),
    location: place(photo.location),
    country: place(photo.country),
  } : photo;
  return {
    es, path, href, t, place, tagName, photoText,
    lang: t('en', 'es-419'),
    home: t('Home', 'Inicio'),
    portfolio: t('Portfolio', 'Portafolio'),
    journal: t('Photography Journal', 'Diario fotográfico'),
    writings: t('Other Writings', 'Otros escritos'),
    adoption: t('Adoption', 'Adopción'),
    about: t('About', 'Sobre mí'),
    viewAll: t('View All →', 'Ver todo →'),
  };
}
