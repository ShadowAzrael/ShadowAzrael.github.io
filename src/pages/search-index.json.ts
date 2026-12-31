import type { APIRoute } from 'astro';
import { getPublishedPostMetas } from '@/lib/posts';

export const GET: APIRoute = async () => {
  const posts = await getPublishedPostMetas();
  const payload = posts.map((post) => ({
    title: post.title,
    href: post.href,
    kind: post.kind,
    kindLabel: post.kindLabel,
    date: post.dateLabel,
    tags: post.tags,
    summary: post.summary,
    text: post.plainText.slice(0, 2400),
  }));

  return new Response(JSON.stringify(payload), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
