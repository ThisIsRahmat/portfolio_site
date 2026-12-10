// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
    site: 'https://thisisrahmat.com',
    integrations: [mdx(), sitemap()],
    redirects: {
        // Old page name.
        '/work': '/projects/',
    },

    // Self-hosted fonts (OFL, from Fontsource): no request to Google, and
    // Astro adds preload links and size-matched fallbacks to limit layout shift.
    fonts: [
        {
            provider: fontProviders.local(),
            name: 'Fraunces',
            cssVariable: '--font-fraunces',
            fallbacks: ['Iowan Old Style', 'Georgia', 'serif'],
            options: {
                variants: [
                    {
                        src: ['./src/assets/fonts/fraunces-latin-opsz-normal.woff2'],
                        weight: '100 900',
                        style: 'normal',
                        display: 'swap',
                    },
                ],
            },
        },
        {
            provider: fontProviders.local(),
            name: 'Newsreader',
            cssVariable: '--font-newsreader',
            fallbacks: ['Iowan Old Style', 'Georgia', 'serif'],
            options: {
                variants: [
                    {
                        src: ['./src/assets/fonts/newsreader-latin-wght-normal.woff2'],
                        weight: '200 800',
                        style: 'normal',
                        display: 'swap',
                    },
                    {
                        src: ['./src/assets/fonts/newsreader-latin-wght-italic.woff2'],
                        weight: '200 800',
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
        imageService: 'compile',
        // Prerender in Node so build-time code (sharp, OG image generation) can run.
        prerenderEnvironment: 'node',
    }),
});