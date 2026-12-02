// Database content is written in Portuguese; other languages live in each record's `translations` JSON.

export type ContentLocale = 'pt' | 'en';
export type TranslatedFields = Record<string, string | string[]>;
export type Translations = Partial<Record<Exclude<ContentLocale, 'pt'>, TranslatedFields>>;

/** Text fields an admin can translate, per content type. */
export const TRANSLATABLE = {
  category: ['name', 'description'],
  portfolio: ['title', 'description', 'series'],
  service: ['title', 'shortDescription', 'description', 'price', 'priceNote', 'features'],
  character: ['name', 'role', 'description'],
  lore: ['title', 'text'],
  gallery: ['title'],
  update: ['title', 'text'],
} as const;

const filled = (value: unknown) =>
  typeof value === 'string' ? value.trim().length > 0 : Array.isArray(value) && value.length > 0;

/** The record with its text in the visitor's language, falling back to Portuguese field by field. */
export function localize<T>(item: T, locale: ContentLocale): T {
  if (!item || typeof item !== 'object') return item;
  const record = item as Record<string, unknown>;
  const translated = locale === 'pt' ? undefined : (record.translations as Translations | null | undefined)?.[locale];

  let out = record;
  if (translated && typeof translated === 'object') {
    out = { ...record };
    for (const [key, value] of Object.entries(translated)) if (filled(value)) out[key] = value;
  }
  if (record.category && typeof record.category === 'object') {
    out = out === record ? { ...record } : out;
    out.category = localize(record.category, locale);
  }
  return out as T;
}

/** Fields that have Portuguese text but no English translation yet. */
export function missingTranslations(item: Record<string, unknown>, fields: readonly string[]): string[] {
  const en = (item.translations as Translations | null | undefined)?.en ?? {};
  return fields.filter((field) => filled(item[field]) && !filled(en[field]));
}

/** Server side: keep only known text fields from an admin payload. */
export function sanitizeTranslations(input: unknown, fields: readonly string[]): Translations | undefined {
  if (!input || typeof input !== 'object') return undefined;
  const en = (input as Record<string, unknown>).en;
  const clean: TranslatedFields = {};
  if (en && typeof en === 'object') {
    for (const field of fields) {
      const value = (en as Record<string, unknown>)[field];
      if (typeof value === 'string' && value.trim()) clean[field] = value.trim().slice(0, 10000);
      if (Array.isArray(value)) {
        const list = value.filter((v): v is string => typeof v === 'string' && v.trim().length > 0).map((v) => v.trim().slice(0, 500));
        if (list.length) clean[field] = list.slice(0, 50);
      }
    }
  }
  return { en: clean };
}
