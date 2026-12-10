// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

import cloudflare from '@astrojs/cloudflare';

// `astro dev` vs `astro build`. The config doesn't receive the command directly.
const isDev = process.argv.includes('dev');

// https://astro.build/config
export default defineConfig({
    site: 'https://thisisrahmat.com',
    integrations: [mdx(), sitemap()],
    redirects: {
        // Old page name.
        '/work': '/projects/',
    },

    // Self-hosted fonts (IBM Plex, OFL, from Fontsource): no third-party requests,
    // and Astro adds preload links and size-matched fallbacks to limit layout shift.
    fonts: [
        {
            provider: fontProviders.local(),
            name: 'IBM Plex Mono',
            cssVariable: '--font-plex-mono',
            fallbacks: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
            options: {
                variants: [
                    {
                        src: ['./src/assets/fonts/ibm-plex-mono-latin-400-normal.woff2'],
                        weight: 400,
                        style: 'normal',
                        display: 'swap',
                    },
                    {
                        src: ['./src/assets/fonts/ibm-plex-mono-latin-400-italic.woff2'],
                        weight: 400,
                        style: 'italic',
                        display: 'swap',
                    },
                ],
            },
        },
        {
            provider: fontProviders.local(),
            name: 'IBM Plex Sans',
            cssVariable: '--font-plex-sans',
            fallbacks: ['system-ui', 'sans-serif'],
            options: {
                variants: [
                    {
                        src: ['./src/assets/fonts/ibm-plex-sans-latin-wght-normal.woff2'],
                        weight: '100 700',
                        style: 'normal',
                        display: 'swap',
                    },
                    {
                        src: ['./src/assets/fonts/ibm-plex-sans-latin-wght-italic.woff2'],
                        weight: '100 700',
                        style: 'italic',
                        display: 'swap',
                    },
                ],
            },
        },
    ],

    adapter: cloudflare({
        platformProxy: {
            enabled: true
        },

        // Every page is static, so optimise images once at build time with sharp
        // instead of on request through Cloudflare Image Transformations.
        // In dev, images are served unresized: the adapter's dev image service
        // fails on the first page load after starting (a load-order bug,
        // "Cannot read properties of undefined (reading 'validateOptions')").
        imageService: isDev ? 'passthrough' : 'compile',
        // Prerender in Node so build-time code (sharp, OG image generation) can run.
        prerenderEnvironment: 'node',
    }),
});