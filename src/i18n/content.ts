import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { filterDrafts, sortByDate } from '../utils/helpers';

type Collection = 'photography-journal' | 'writings' | 'adoption';
type Post = CollectionEntry<Collection>;

export async function localize(post: Post, es: boolean) {
  const translation = es ? await getEntry('spanish', post.collection + '/' + post.id) : undefined;
  return {
    slug: post.id,
    data: { ...post.data, ...translation?.data },
    entry: translation ?? post,
  };
}

export async function listPosts(collection: Collection, es: boolean) {
  const originals = sortByDate(filterDrafts(await getCollection(collection)));
  return Promise.all(originals.map(post => localize(post, es)));
}

export async function postPaths(collection: Collection) {
  const posts = filterDrafts(await getCollection(collection));
  return posts.map(post => ({ params: { slug: post.id }, props: { original: post } }));
}
