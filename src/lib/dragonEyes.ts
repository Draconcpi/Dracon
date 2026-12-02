/** Dragon Eyes page options stored in Settings (prefix `de_`). */
export const DE_SETTINGS_PREFIX = 'de_';

export interface DragonEyesPageSettings {
  heroImage: string;
  showStatus: boolean;
  showConstellation: boolean;
  showUpdates: boolean;
  showLore: boolean;
  showGallery: boolean;
  showCta: boolean;
  ctaPrimaryUrl: string;
  ctaSecondaryUrl: string;
}

export const DE_DEFAULTS: DragonEyesPageSettings = {
  heroImage: '',
  showStatus: true,
  showConstellation: true,
  showUpdates: true,
  showLore: true,
  showGallery: true,
  showCta: true,
  ctaPrimaryUrl: '/portfolio',
  ctaSecondaryUrl: '/contact',
};

const KEYS: Record<keyof DragonEyesPageSettings, string> = {
  heroImage: 'de_hero_image',
  showStatus: 'de_show_status',
  showConstellation: 'de_show_constellation',
  showUpdates: 'de_show_updates',
  showLore: 'de_show_lore',
  showGallery: 'de_show_gallery',
  showCta: 'de_show_cta',
  ctaPrimaryUrl: 'de_cta_primary_url',
  ctaSecondaryUrl: 'de_cta_secondary_url',
};

/** Settings rows → typed options, falling back to defaults. */
export function readDragonEyesSettings(raw: Record<string, string>): DragonEyesPageSettings {
  const out = { ...DE_DEFAULTS } as Record<string, string | boolean>;
  for (const [field, key] of Object.entries(KEYS)) {
    if (raw[key] === undefined) continue;
    out[field] = typeof DE_DEFAULTS[field as keyof DragonEyesPageSettings] === 'boolean' ? raw[key] === 'true' : raw[key];
  }
  return out as unknown as DragonEyesPageSettings;
}

/** Typed options → Settings rows. */
export function toDragonEyesSettings(value: DragonEyesPageSettings): Record<string, string> {
  return Object.fromEntries(
    Object.entries(KEYS).map(([field, key]) => [key, String(value[field as keyof DragonEyesPageSettings]).trim()])
  );
}

/** Only internal paths and http(s) links are allowed as button targets. */
export function safeHref(url: string, fallback: string): { href: string; external: boolean } {
  const value = url.trim();
  if (value.startsWith('/') && !value.startsWith('//')) return { href: value, external: false };
  if (/^https?:\/\/[^\s]+$/i.test(value)) return { href: value, external: true };
  return { href: fallback, external: false };
}
