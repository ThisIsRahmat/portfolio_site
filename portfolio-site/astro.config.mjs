// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
    site: 'https://example.com',
    integrations: [mdx(), sitemap()],
    redirects: {
        // Old page name.
        '/work': '/projects/',
    },

    //   fonts: [
    //       {
    //           provider: fontProviders.local(),
    //           name: 'Atkinson',
    //           cssVariable: '--font-atkinson',
    //           fallbacks: ['sans-serif'],
    //           options: {
    //               variants: [
    //                   {
    //                       src: ['./src/assets/fonts/atkinson-regular.woff'],
    //                       weight: 400,
    //                       style: 'normal',
    //                       display: 'swap',
    //                   },
    //                   {
    //                       src: ['./src/assets/fonts/atkinson-bold.woff'],
    //                       weight: 700,
    //                       style: 'normal',
    //                       display: 'swap',
    //                   },
    //               ],
    //           },
    //       },
    // 	],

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