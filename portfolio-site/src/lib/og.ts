/**
 * Build-time Open Graph image renderer (1200x630 PNG).
 *
 * satori lays out a small flexbox tree and draws the text as SVG paths
 * (so the result doesn't depend on fonts installed on the build machine);
 * sharp then converts the SVG to PNG. Nothing here ships to the browser.
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

const COLORS = {
  bg: '#f3efe7',
  ink: '#1c1a17',
  soft: '#4a463f',
  muted: '#6b665c',
  rule: '#d9d2c3',
  accent: '#8b3a1f',
};

// Resolved from the project root: this module is bundled, so import.meta.url moves.
const fontFile = (name: string) => readFile(resolve(process.cwd(), 'src/assets/og-fonts', name));

let fontsPromise: Promise<Parameters<typeof satori>[1]['fonts']> | undefined;
function loadFonts() {
  fontsPromise ??= Promise.all([
    fontFile('fraunces-latin-400-normal.woff'),
    fontFile('newsreader-latin-400-normal.woff'),
    fontFile('newsreader-latin-400-italic.woff'),
  ]).then(([fraunces, newsreader, newsreaderItalic]) => [
    { name: 'Fraunces', data: fraunces, weight: 400, style: 'normal' },
    { name: 'Newsreader', data: newsreader, weight: 400, style: 'normal' },
    { name: 'Newsreader', data: newsreaderItalic, weight: 400, style: 'italic' },
  ]);
  return fontsPromise;
}

// Tiny helper so the layout below reads like JSX without needing React.
type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, ...children: (Node | string | null | undefined)[]): Node => ({
  type,
  props: { style, children: children.filter((c) => c != null) },
});

const COVER_W = 520;
const COVER_MAX_H = 486;

async function coverDataUri(path: string) {
  const meta = await sharp(path).metadata();
  const aspect = (meta.width ?? 16) / (meta.height ?? 9);
  const height = Math.round(Math.min(COVER_MAX_H, COVER_W / aspect));
  const buf = await sharp(path) // first frame only for GIFs
    .resize(COVER_W * 2, height * 2, { fit: 'cover' })
    .jpeg({ quality: 82 })
    .toBuffer();
  return { src: `data:image/jpeg;base64,${buf.toString('base64')}`, height };
}

export interface OgOptions {
  title: string;
  /** Short line under the title. */
  subtitle?: string;
  /** Small label above the title, e.g. "Project". */
  kicker?: string;
  /** Absolute file path to a cover image (png/jpg/webp/gif). */
  coverPath?: string;
  /** Text in the footer, e.g. the site name. */
  footer: string;
}

export async function renderOgImage({ title, subtitle, kicker, coverPath, footer }: OgOptions): Promise<Buffer> {
  const cover = coverPath ? await coverDataUri(coverPath) : undefined;
  const textWidth = cover ? 1200 - 72 * 2 - COVER_W - 56 : 1200 - 72 * 2;
  const long = title.length > (cover ? 38 : 60);
  const titleSize = cover ? (long ? 46 : 60) : long ? 64 : 80;

  const text = h(
    'div',
    { display: 'flex', flexDirection: 'column', width: textWidth, height: OG_HEIGHT - 72 * 2, flexShrink: 0, justifyContent: 'space-between' },
    h(
      'div',
      { display: 'flex', flexDirection: 'column' },
      h('div', { width: 64, height: 4, backgroundColor: COLORS.accent, marginBottom: 36 }),
      kicker
        ? h(
            'div',
            { fontFamily: 'Newsreader', fontSize: 26, letterSpacing: 3, textTransform: 'uppercase', color: COLORS.muted, marginBottom: 18 },
            kicker,
          )
        : null,
      h(
        'div',
        {
          fontFamily: 'Fraunces',
          fontSize: titleSize,
          lineHeight: 1.1,
          letterSpacing: -1,
          color: COLORS.ink,
          display: 'block',
          lineClamp: 4,
        },
        title,
      ),
      subtitle
        ? h(
            'div',
            {
              fontFamily: 'Newsreader',
              fontStyle: 'italic',
              fontSize: long ? 28 : 32,
              lineHeight: 1.35,
              color: COLORS.soft,
              marginTop: 24,
              display: 'block',
              lineClamp: cover ? 3 : 2,
            },
            subtitle,
          )
        : null,
    ),
    h('div', { display: 'flex', fontFamily: 'Newsreader', fontSize: 28, color: COLORS.muted }, footer),
  );

  const root = h(
    'div',
    {
      // Content box inside a 72px margin (satori sizes boxes content-box).
      width: OG_WIDTH - 72 * 2,
      height: OG_HEIGHT - 72 * 2,
      margin: 72,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    text,
    cover
      ? {
          type: 'img',
          props: {
            src: cover.src,
            width: COVER_W,
            height: cover.height,
            style: { flexShrink: 0, objectFit: 'cover', borderRadius: 10, border: `1px solid ${COLORS.rule}` },
          },
        }
      : null,
  );

  const page = h('div', { display: 'flex', width: OG_WIDTH, height: OG_HEIGHT, backgroundColor: COLORS.bg }, root);

  const svg = await satori(page as Parameters<typeof satori>[0], {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    fonts: await loadFonts(),
  });
  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}
