import type { APIRoute } from 'astro';
import { iconPng } from '../lib/favicon';

export const GET: APIRoute = async () =>
  new Response(new Uint8Array(await iconPng(192, true)), { headers: { 'Content-Type': 'image/png' } });
