/** The social preview image: a 1200×630 crop of the portrait. */
import { getImage } from 'astro:assets';
import { site } from '../config/site';
import ogSource from '../assets/portrait/portrait-og.jpg';

export async function ogImage(): Promise<{ url: string; width: number; height: number }> {
  const og = await getImage({ src: ogSource, width: 1200, format: 'jpg', quality: 82 });
  return { url: new URL(og.src, site.url).href, width: 1200, height: Math.round((1200 * ogSource.height) / ogSource.width) };
}
