import type { MetadataRoute } from 'next';

const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://copaitiexam.vercel.app';

// Only pages that open without an account.
export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/sample-paper', '/signup', '/login'].map((path) => ({ url: `${site}${path}` }));
}
