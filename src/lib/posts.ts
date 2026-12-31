import { getCollection, type CollectionEntry } from 'astro:content';

export type PostEntry = CollectionEntry<'posts'>;
export type PostKind = 'article' | 'note';

export interface PostMeta {
  id: string;
  slug: string;
  href: string;
  title: string;
  date: Date;
  dateLabel: string;
  year: number;
  kind: PostKind;
  kindLabel: string;
  tags: string[];
  summary: string;
  wordCount: number;
  readingMinutes: number;
  readingLabel: string;
  plainText: string;
}

const KIND_LABELS: Record<PostKind, string> = {
  article: '长文',
  note: '短文',
};

function stripMarkdown(raw: string): string {
  return raw
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[([^\n]*?)\]\([^)\s]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s*>\s*\[!(?:note|tip|warning|caution|important)\]\s*/gim, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~>-]+/g, ' ')
    .replace(/\|/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function countWords(markdown: string): number {
  const text = stripMarkdown(markdown);
  const cjk = text.match(/[\u4e00-\u9fff]/g)?.length ?? 0;
  const latin = text
    .replace(/[\u4e00-\u9fff]/g, ' ')
    .split(/\s+/)
    .filter((token) => /[a-zA-Z0-9]/.test(token)).length;
  return cjk + latin;
}

export function formatDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function toPostMeta(entry: PostEntry): PostMeta {
  const rawBody = entry.body ?? '';
  const wordCount = countWords(rawBody);
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 360));
  const plainText = stripMarkdown(rawBody);
  const slug = entry.id.replace(/\.md$/, '');
  const summary =
    entry.data.summary?.trim() ||
    (plainText.length > 96 ? `${plainText.slice(0, 96).trim()}…` : plainText);

  return {
    id: entry.id,
    slug,
    href: `/posts/${slug}/`,
    title: entry.data.title,
    date: entry.data.date,
    dateLabel: formatDate(entry.data.date),
    year: entry.data.date.getUTCFullYear(),
    kind: entry.data.kind,
    kindLabel: KIND_LABELS[entry.data.kind],
    tags: entry.data.tags,
    summary,
    wordCount,
    readingMinutes,
    readingLabel: `${readingMinutes} 分钟`,
    plainText,
  };
}

export async function getPublishedPosts(): Promise<PostEntry[]> {
  const entries = await getCollection('posts', ({ data }) => !data.draft);
  return entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getPublishedPostMetas(): Promise<PostMeta[]> {
  const entries = await getPublishedPosts();
  return entries.map(toPostMeta);
}

export function groupByYear(posts: PostMeta[]): Array<{ year: number; items: PostMeta[] }> {
  const map = new Map<number, PostMeta[]>();
  for (const post of posts) {
    const list = map.get(post.year);
    if (list) {
      list.push(post);
    } else {
      map.set(post.year, [post]);
    }
  }
  return Array.from(map.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([year, items]) => ({ year, items }));
}

export function collectTags(posts: PostMeta[]): Array<{ tag: string; count: number }> {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-CN'))
    .map(([tag, count]) => ({ tag, count }));
}
