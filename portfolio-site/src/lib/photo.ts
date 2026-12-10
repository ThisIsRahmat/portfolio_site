import type { ImageMetadata } from 'astro';

/**
 * Your photo: src/assets/me.jpg (or .jpeg/.png/.webp).
 * When present it is the site header (in place of the name) and the favicon.
 * When missing, the header shows the name and the favicon is a plain monogram.
 */
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/me.{jpg,jpeg,png,webp}', { eager: true });

export const photo: ImageMetadata | undefined = Object.values(files)[0]?.default;

/** Absolute path of the photo on disk (build time only), for sharp. */
export const photoPath = (photo as { fsPath?: string } | undefined)?.fsPath;
