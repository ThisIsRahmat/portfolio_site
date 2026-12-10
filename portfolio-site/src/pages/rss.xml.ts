import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE_TITLE } from '../consts';
import { getPosts } from '../lib/content';

// getPosts() leaves out drafts in production builds.
export async function GET(context: APIContext) {
  const posts = await getPosts();
  return rss({
    title: `${SITE_TITLE} · Writing`,
    description: `Posts and notes by ${SITE_TITLE}.`,
    site: context.site!,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.summary,
      pubDate: post.data.date,
      categories: post.data.tags,
      link: `/writing/${post.id}/`,
    })),
    customData: '<language>en-gb</language>',
  });
}
