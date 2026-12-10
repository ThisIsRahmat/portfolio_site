import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;
export type Post = CollectionEntry<'writing'>;

/**
 * Drafts are visible in `astro dev` only. In a production build they are
 * filtered out here, and every page, RSS feed, OG image and sitemap entry
 * comes from these helpers, so drafts never get built.
 */
const isVisible = ({ data }: { data: { draft: boolean } }) => import.meta.env.DEV || !data.draft;

const byDateDesc = (a: { data: { date: Date } }, b: { data: { date: Date } }) =>
  b.data.date.valueOf() - a.data.date.valueOf();

/** All visible projects, newest first. */
export async function getProjects(): Promise<Project[]> {
  return (await getCollection('projects', isVisible)).sort(byDateDesc);
}

/** Visible projects with featured ones first, then newest first. */
export async function getProjectsFeaturedFirst(): Promise<Project[]> {
  return (await getProjects()).sort((a, b) => Number(b.data.featured) - Number(a.data.featured));
}

/** All visible posts, newest first. */
export async function getPosts(): Promise<Post[]> {
  return (await getCollection('writing', isVisible)).sort(byDateDesc);
}

/** Image used for cards and link previews (video covers use their poster). */
export function coverImage(project: Project) {
  const cover = project.data.cover;
  if (!cover) return undefined;
  return 'image' in cover ? cover.image : cover.poster;
}

export const formatDate = (d: Date, style: 'long' | 'month' = 'long') =>
  d.toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'long',
    ...(style === 'long' ? { day: 'numeric' } : {}),
    timeZone: 'UTC',
  });
