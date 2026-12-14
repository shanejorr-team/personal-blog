// Run after npm run build. Inspect static HTML, independent of client scripts.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { parse } from 'parse5';

const read = path => readFileSync('dist/' + path, 'utf8');
const paths = readdirSync('dist', { recursive: true }).filter(file => file.endsWith('index.html'));
const pages = new Set(paths.map(file => '/' + file.slice(0, -'index.html'.length)));
const catalog = JSON.parse(readFileSync('src/i18n/es.json', 'utf8'));

function elements(path) {
  const result = [];
  function walk(node) {
    if (node.attrs) {
      const attrs = Object.fromEntries(node.attrs.map(a => [a.name, a.value]));
      result.push({ tag: node.tagName, ...attrs });
    }
    node.childNodes?.forEach(walk);
  }
  walk(parse(read(path.slice(1) + 'index.html')));
  return result;
}

test('every route has a reciprocal language link, correct metadata and local navigation', () => {
  assert.ok(pages.has('/es/'));
  const sitemap = read('sitemap-0.xml');
  for (const path of pages) {
    const es = path.startsWith('/es/');
    const other = es ? path.slice(3) : '/es' + path;
    const nodes = elements(path);
    const toggles = nodes.filter(n => 'data-language-toggle' in n);
    assert.equal(toggles.length, 1, path);
    assert.equal(toggles[0].href, other, path);
    assert.ok(pages.has(other), path);
    assert.equal(nodes.find(n => n.tag === 'html').lang, es ? 'es-419' : 'en', path);
    if (path.endsWith('/encuentro/')) {
      assert.match(nodes.find(n => n.name === 'robots').content, /noindex/);
      assert.ok(!sitemap.includes(path));
    } else {
      assert.ok(sitemap.includes('shaneorr.me' + path + '</loc>'), path);
      assert.equal(new URL(nodes.find(n => n.rel === 'canonical').href).pathname, path);
      const alternate = nodes.find(n => n.rel === 'alternate' && n.hreflang === (es ? 'en' : 'es-419'));
      assert.equal(new URL(alternate.href).pathname, other);
    }
    for (const n of nodes) {
      if (es && n['data-footnote-backref'] !== undefined) assert.match(n['aria-label'], /^Volver a la referencia/);
      if (n.tag !== 'a' || !n.href?.startsWith('/') || n === toggles[0] || 'download' in n) continue;
      const target = new URL(n.href, 'https://www.shaneorr.me').pathname.replace(/\/?$/, '/');
      assert.ok(pages.has(target), path + ' → ' + target);
      assert.equal(target.startsWith('/es/'), es, path + ' → ' + target);
    }
  }
});

test('translated pages preserve images, captions, references and photo metadata', () => {
  for (const path of pages) {
    if (path.startsWith('/es/')) continue;
    const original = elements(path);
    const spanish = elements('/es' + path);
    for (const tag of ['img', 'figcaption', 'iframe', 'video']) {
      const count = items => items.filter(n => n.tag === tag).length;
      assert.equal(count(spanish), count(original), path + ' ' + tag);
    }
    const references = items => items.filter(n => 'data-footnote-ref' in n).map(n => n.href);
    assert.deepEqual(references(spanish), references(original), path);
    const photos = items => new Map(items.filter(n => n['data-caption']).map(n => [n['data-original-src'], n]));
    const translated = photos(spanish);
    for (const [key, photo] of photos(original)) {
      const target = translated.get(key);
      const caption = catalog.captions[photo['data-caption']];
      assert.ok(caption && target, path + ' ' + key);
      assert.equal(target['data-caption'], caption);
      assert.equal(target['data-location-name'], catalog.places[photo['data-location-name']]);
      assert.equal(target['data-country-name'], catalog.places[photo['data-country-name']]);
      assert.ok(target['data-alt'].includes(caption));
    }
  }
});

test('Spanish RSS feeds point to every published article exactly once', () => {
  for (const section of ['journal', 'writings', 'adoption']) {
    const feed = read('es/rss-' + section + '.xml');
    assert.match(feed, /<language>es-419<\/language>/);
    const links = [...feed.matchAll(/<item>.*?<link>(.*?)<\/link>/gs)].map(m => new URL(m[1]).pathname);
    const prefix = '/es/' + section + '/';
    const published = [...pages].filter(path => path.startsWith(prefix) && path !== prefix);
    assert.deepEqual(links.sort(), published.sort());
  }
});
