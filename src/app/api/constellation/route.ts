import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { DE_DEFAULTS, DE_SETTINGS_PREFIX, readDragonEyesSettings } from '@/lib/dragonEyes';

// Helper: safely query a model that may not exist yet in the generated client
async function safeQuery<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch {
    return fallback;
  }
}

// GET - Return all constellation data (public). Admins can pass ?all=1 to include inactive characters.
export async function GET(request: NextRequest) {
  try {
    const includeInactive =
      request.nextUrl.searchParams.get('all') === '1' && !!(await getSession());

    const [characters, lines, lore, gallery, updates, settings] = await Promise.all([
      safeQuery(
        () =>
          prisma.constellationCharacter.findMany({
            where: includeInactive ? undefined : { active: true },
            orderBy: { order: 'asc' },
          }),
        []
      ),
      safeQuery(
        () =>
          prisma.constellationLine.findMany({
            include: { from: true, to: true },
          }),
        []
      ),
      safeQuery(
        () => prisma.constellationLore.findMany({ orderBy: { order: 'asc' } }),
        []
      ),
      safeQuery(
        () =>
          prisma.constellationGallery.findMany({ orderBy: { order: 'asc' } }),
        []
      ),
      safeQuery(
        () =>
          prisma.constellationUpdate.findMany({
            where: includeInactive ? undefined : { published: true },
            orderBy: { date: 'desc' },
          }),
        []
      ),
      safeQuery(
        () => prisma.settings.findMany({ where: { key: { startsWith: DE_SETTINGS_PREFIX } } }),
        []
      ),
    ]);

    const page = readDragonEyesSettings(Object.fromEntries(settings.map((s) => [s.key, s.value])));

    return NextResponse.json({
      success: true,
      data: { characters, lines, lore, gallery, updates, page },
    });
  } catch (error) {
    console.error('Constellation GET error:', error);
    // Return empty data instead of 500 so the page still renders
    return NextResponse.json({
      success: true,
      data: { characters: [], lines: [], lore: [], gallery: [], updates: [], page: DE_DEFAULTS },
    });
  }
}
