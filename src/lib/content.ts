import { unstable_cache } from 'next/cache';
import prisma from '@/lib/prisma';
import type { ContentOverrides } from '@/i18n/editable';

export const CONTENT_TAG = 'site-content';
export const TEXT_PREFIX = 'text.';

/** Text overrides saved from the admin "Textos do Site" page (uncached). */
export async function readContentOverrides(): Promise<ContentOverrides> {
  const rows = await prisma.settings.findMany({ where: { key: { startsWith: TEXT_PREFIX } } });
  const overrides: ContentOverrides = { pt: {}, en: {} };
  for (const { key, value } of rows) {
    const [, locale, ...path] = key.split('.');
    if (locale === 'pt' || locale === 'en') overrides[locale][path.join('.')] = value;
  }
  return overrides;
}

// Failures are cached too (for a few minutes) so an unreachable DB doesn't stall every render
export const getContentOverrides = unstable_cache(
  async (): Promise<ContentOverrides> => {
    try {
      return await readContentOverrides();
    } catch (error) {
      console.error('Content overrides unavailable:', error);
      return { pt: {}, en: {} };
    }
  },
  ['site-content-overrides'],
  { tags: [CONTENT_TAG], revalidate: 300 }
);

export const getSeoSettings = unstable_cache(
  async (): Promise<{ title?: string; description?: string }> => {
    try {
      const rows = await prisma.settings.findMany({
        where: { key: { in: ['site_title', 'site_description'] } },
      });
      const map = Object.fromEntries(rows.map((r: { key: string; value: string }) => [r.key, r.value.trim()]));
      return { title: map.site_title || undefined, description: map.site_description || undefined };
    } catch (error) {
      console.error('SEO settings unavailable:', error);
      return {};
    }
  },
  ['site-seo-settings'],
  { tags: [CONTENT_TAG], revalidate: 300 }
);

export interface SiteProfile {
  /** Legal identity shown in the footer (Decreto 7.962/2013, art. 2). */
  company: { name: string; document: string; address: string };
  /** Only profiles the owner has filled in. */
  social: Record<string, string>;
}

const SOCIAL_KEYS = ['instagram', 'twitter', 'artstation', 'behance'] as const;
const EMPTY_PROFILE: SiteProfile = { company: { name: '', document: '', address: '' }, social: {} };

export const getSiteProfile = unstable_cache(
  async (): Promise<SiteProfile> => {
    try {
      const rows = await prisma.settings.findMany({
        where: { OR: [{ key: { startsWith: 'company_' } }, { key: { startsWith: 'social_' } }] },
      });
      const map = Object.fromEntries(rows.map((r: { key: string; value: string }) => [r.key, r.value.trim()]));
      const social: Record<string, string> = {};
      for (const key of SOCIAL_KEYS) {
        const url = map[`social_${key}`];
        if (url && /^https:\/\//.test(url)) social[key] = url;
      }
      return {
        company: { name: map.company_name ?? '', document: map.company_document ?? '', address: map.company_address ?? '' },
        social,
      };
    } catch (error) {
      console.error('Site profile unavailable:', error);
      return EMPTY_PROFILE;
    }
  },
  ['site-profile'],
  { tags: [CONTENT_TAG], revalidate: 300 }
);
