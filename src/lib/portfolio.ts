import prisma from '@/lib/prisma';
import { slugify } from '@/lib/utils';

/** Slug from the title, numbered when another work already uses it (sequence parts often share a title). */
export async function uniquePortfolioSlug(title: string, excludeId?: string) {
  const base = slugify(title) || 'obra';
  let slug = base;
  for (let n = 2; ; n++) {
    const taken = await prisma.portfolioItem.findFirst({
      where: { slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
      select: { id: true },
    });
    if (!taken) return slug;
    slug = `${base}-${n}`;
  }
}

/** Sequence (subgroup) name from the admin form: trimmed, empty clears it. */
export function parseSeries(value: unknown): string | null | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'string') return null;
  const name = value.trim().slice(0, 120);
  return name || null;
}
