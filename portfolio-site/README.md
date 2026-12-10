# thisisrahmat.com

My personal site: things I've built and things I've written. Built with
[Astro](https://astro.build), deployed on Cloudflare.

## Commands

Run from this folder (`portfolio-site/`):

| Command                      | What it does                                                    |
| :--------------------------- | :-------------------------------------------------------------- |
| `npm install`                | Install dependencies                                            |
| `npm run dev`                | Dev server at `localhost:4321`. **Drafts are visible here.**    |
| `npm run build`              | Production build to `dist/`. Drafts are left out.               |
| `npm run new:project <slug>` | Scaffold a draft project in `src/content/projects/<slug>/`      |
| `npm run new:post <slug>`    | Scaffold a draft post in `src/content/writing/<slug>/`          |

## How content works

- Projects live in `src/content/projects/<slug>/index.mdx`, posts in
  `src/content/writing/<slug>/index.mdx`. The folder name is the URL:
  `/projects/<slug>/`, `/writing/<slug>/`.
- Frontmatter is checked against the schemas in `src/content.config.ts`. If
  something is missing or the wrong type, `npm run dev` / `npm run build`
  tells you which field.
- `draft: true` entries show up in `npm run dev` with a red **DRAFT** badge.
  They are never built in production: no page, no card, no OG image, not in
  RSS or the sitemap.
- Safety net: an entry with `draft: false` whose title or summary still
  contains `TODO` or `EXAMPLE` fails the build, so placeholder text can't ship.
- The home page shows the latest 4 projects (featured first) and latest 5
  posts. A section with nothing published is hidden, and so is its nav link.
- `example-project` and `example-post` are examples of the shape, kept as
  drafts. Leave them or delete them, they never publish.

## Adding a project

1. Scaffold it:

   ```sh
   npm run new:project my-thing
   ```

   This creates `src/content/projects/my-thing/index.mdx` with today's date,
   a title from the slug, `summary: "TODO"` and `draft: true`. Or copy
   [`templates/project.mdx`](templates/project.mdx) by hand.

2. Add a cover (optional, but it's what people see first). Pick one:
   - **Image or GIF:** put it next to `index.mdx`, ideally 1600px wide
     (16:9 looks best on cards). Images are resized and converted to WebP at
     build time. GIFs are served as-is so they stay animated, which makes
     them heavy: prefer a short video.
   - **Video (mp4/webm):** put it in `public/projects/my-thing/`, plus a
     poster image next to `index.mdx`. The poster is used on cards and in link
     previews. Videos autoplay muted and looped, with controls, and don't
     autoplay for people who've asked their OS for reduced motion.

3. Fill in the frontmatter, write the body, check it in `npm run dev`, then
   set `draft: false`.

Frontmatter:

```yaml
---
title: "My thing"                # required
summary: "One line on what it is" # required, max 160 chars
date: 2026-12-10                 # required
tags: ["python", "cv"]           # optional, default []
featured: false                  # optional; true = first on the home page
draft: true                      # optional, default false. true = dev only
status: in progress              # required: shipped | in progress | experiment

# optional, image version:
cover:
  image: ./cover.png
  alt: "What the image shows"    # required with a cover

# optional, video version:
# cover:
#   video: /projects/my-thing/demo.mp4
#   poster: ./poster.png
#   alt: "What the video shows"

links:                           # all optional; each becomes a button
  demo: https://...
  repo: https://github.com/thisisrahmat/...
  writeup: /writing/my-thing/    # a path on this site or a full URL
---
```

The body is plain Markdown/MDX with no required structure. Images in the
body go next to `index.mdx` and are referenced like
`![What it shows](./screenshot.png)`. Always write the alt text.

## Adding a post

1. Scaffold it:

   ```sh
   npm run new:post my-post
   ```

   Or copy [`templates/post.mdx`](templates/post.mdx) to
   `src/content/writing/my-post/index.mdx`.

2. Fill in the frontmatter, write, check it in `npm run dev`, then set
   `draft: false`.

Frontmatter:

```yaml
---
title: "My post"                 # required
summary: "One line about it"     # required, max 200 chars. List, RSS, link previews
date: 2026-12-10                 # required
tags: ["notes"]                  # optional, default []
draft: true                      # optional, default false. true = dev only
---
```

## Link previews (OG images)

Each published project and post gets a 1200×630 preview image at build time
(`src/lib/og.ts`, `src/pages/og/[...path].png.ts`): title, summary and the
cover (or video poster) for projects. Other pages use `/og/default.png`.
These are rendered with [satori](https://github.com/vercel/satori) and sharp
during the build, so no JavaScript ships to visitors. To check one locally,
run `npm run dev` and open e.g. `http://localhost:4321/og/projects/<slug>.png`.

## Other notes

- Site URL is set in `astro.config.mjs` (`site`). Canonical URLs, `og:url`,
  RSS and the sitemap use it.
- `/work` redirects to `/projects/` (301, via the generated `_redirects`).
- Fonts (IBM Plex Mono for the name, nav, headings and titles; IBM Plex Sans
  for body text) are self-hosted from `src/assets/fonts/`. The OG renderer
  uses WOFF copies in `src/assets/og-fonts/`. SIL Open Font License,
  licences included in both folders.

Based on the [Bear Blog](https://github.com/HermanMartinus/bearblog/) theme.
