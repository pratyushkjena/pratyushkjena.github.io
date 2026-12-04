import type { APIRoute } from 'astro';
import { llmsText } from '../lib/llms';

/** /llms.txt, generated from the site data at build time (see src/lib/llms.ts). */
export const GET: APIRoute = async () =>
  new Response(await llmsText(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
