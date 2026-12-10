#!/usr/bin/env node
/**
 * Scaffold a draft entry from templates/.
 *
 *   npm run new:project my-slug
 *   npm run new:post my-slug
 *
 * Creates src/content/<collection>/<slug>/index.mdx with draft: true,
 * today's date and a title made from the slug. Put images for the entry
 * in the same folder.
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const kinds = {
  project: { template: 'project.mdx', collection: 'projects' },
  post: { template: 'post.mdx', collection: 'writing' },
};

const [kind, slug] = process.argv.slice(2);
const fail = (msg) => {
  console.error(`\n  ${msg}\n`);
  process.exit(1);
};

if (!kinds[kind]) fail('Usage: npm run new:project <slug>   or   npm run new:post <slug>');
if (!slug) fail(`Missing slug. Example: npm run new:${kind} my-${kind}`);
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  fail(`"${slug}" isn't a valid slug. Use lowercase letters, numbers and dashes, e.g. my-${kind}`);
}

const { template, collection } = kinds[kind];
const dir = join(root, 'src/content', collection, slug);
const file = join(dir, 'index.mdx');
if (existsSync(dir) || existsSync(join(root, 'src/content', collection, `${slug}.mdx`))) {
  fail(`${relative(root, dir)} already exists.`);
}

const title = slug
  .split('-')
  .map((w, i) => (i === 0 ? w[0].toUpperCase() + w.slice(1) : w))
  .join(' ');
const today = new Date().toISOString().slice(0, 10);

const content = (await readFile(join(root, 'templates', template), 'utf8'))
  .replace(/^title: .*$/m, `title: ${JSON.stringify(title)}`)
  // Drafts must still pass the schema, so give the summary a marker that the
  // build refuses to publish (see src/content.config.ts).
  .replace(/^summary: .*$/m, 'summary: "TODO"')
  .replace(/^date: .*$/m, `date: ${today}`)
  .replaceAll('<slug>', slug);

await mkdir(dir, { recursive: true });
await writeFile(file, content);

console.log(`\n  Created ${relative(root, file)} (draft)\n`);
if (kind === 'project') {
  console.log(`  Cover image: put it in ${relative(root, dir)}/`);
  console.log(`  Demo video:  put it in public/projects/${slug}/`);
}
console.log(`  Preview:     npm run dev, then http://localhost:4321/${collection}/${slug}/\n`);
