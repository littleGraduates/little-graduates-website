import type { CollectionEntry } from 'astro:content';

type Post = CollectionEntry<'blog'>;

/** Cover photo: the one set in the CMS, or the first photo inside the post. */
export function cover(post: Post): string | undefined {
  if (post.data.image) return post.data.image;
  return post.body?.match(/!\[[^\]]*\]\((\/media\/[^)\s]+\.(?:jpe?g|png|webp))/i)?.[1];
}

/** Title for search results: no emoji, and the school's name only where it fits in about 60 characters. */
export function searchTitle(post: Post): string {
  const title = post.data.title.replace(/\p{Extended_Pictographic}\uFE0F?/gu, '').replace(/\s+/g, ' ').trim();
  const full = `${title} | The Little Graduates`;
  return full.length <= 60 || !/graduates/i.test(title) && full.length <= 65 ? full : title;
}

export const postDate = (post: Post) =>
  post.data.date.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/** Other posts to read next: same category first, then the newest. */
export function related(post: Post, all: Post[], count = 3): Post[] {
  const topics = new Set([...post.data.categories.filter((c) => c !== 'Uncategorized'), ...post.data.tags]);
  const shared = (p: Post) => [...p.data.categories, ...p.data.tags].filter((t) => topics.has(t)).length;
  return all
    .filter((p) => p.id !== post.id && !p.data.draft)
    .sort((a, b) => shared(b) - shared(a) || +b.data.date - +a.data.date)
    .slice(0, count);
}
