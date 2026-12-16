import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async ({ site }) => {
  const posts = await getCollection('articles');
  const paths = ['/', '/en/about/', '/en/contact/', '/en/experience/', '/en/articles/',
    '/en/work/search-panel/', ...posts.filter(p => p.id.endsWith('.en.md')).map(p => '/en/articles/' + p.slug + '/')];
  const urls = paths.map(path => '<url><loc>' + new URL(path, site).href.replaceAll('&', '&amp;') + '</loc></url>');
  return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.join('\n') + '\n</urlset>', { headers: { 'Content-Type': 'application/xml' } });
};
