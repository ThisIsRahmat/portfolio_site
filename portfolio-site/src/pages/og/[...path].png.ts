import type { APIRoute, GetStaticPaths } from 'astro';
import { SITE_DESCRIPTION, SITE_TITLE } from '../../consts';
import { coverImage, getPosts, getProjects, type Project } from '../../lib/content';
import { renderOgImage, type OgOptions } from '../../lib/og';

/**
 * Link-preview images, generated at build time:
 *   /og/default.png             home and index pages
 *   /og/projects/<slug>.png     one per project (title + cover)
 *   /og/writing/<slug>.png      one per post
 * Drafts are excluded in production because the helpers exclude them.
 */
const footer = 'thisisrahmat.com';

// Astro attaches the source file path to imported images at build time.
const coverPath = (p: Project) => (coverImage(p) as { fsPath?: string } | undefined)?.fsPath;

export const getStaticPaths = (async () => {
  const [projects, posts] = await Promise.all([getProjects(), getPosts()]);

  const pages: { params: { path: string }; props: OgOptions }[] = [
    { params: { path: 'default' }, props: { title: SITE_TITLE, subtitle: SITE_DESCRIPTION, footer } },
    ...projects.map((p) => ({
      params: { path: `projects/${p.id}` },
      props: { title: p.data.title, subtitle: p.data.summary, kicker: 'Project', coverPath: coverPath(p), footer },
    })),
    ...posts.map((p) => ({
      params: { path: `writing/${p.id}` },
      props: { title: p.data.title, subtitle: p.data.summary, kicker: 'Writing', footer },
    })),
  ];
  return pages;
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const png = await renderOgImage(props as OgOptions);
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
