import { NextRequest, NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { sanitizeTranslations, TRANSLATABLE } from '@/lib/translations';
import { parseDateInput } from '@/lib/utils';
import { parseVideoUrl } from '@/lib/video';

const MAX_TEXT = 10000;

// GET - Published project updates (admins get drafts too with ?all=1)
export async function GET(request: NextRequest) {
  try {
    const includeDrafts = request.nextUrl.searchParams.get('all') === '1' && !!(await getSession());
    const updates = await prisma.constellationUpdate.findMany({
      where: includeDrafts ? undefined : { published: true },
      orderBy: { date: 'desc' },
    });
    return NextResponse.json({ success: true, data: updates });
  } catch (error) {
    console.error('Updates GET error:', error);
    return NextResponse.json({ success: true, data: [] });
  }
}

// POST - Create a project update (admin only)
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Não autorizado.' }, { status: 401 });
    }

    const body = await request.json();
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const text = typeof body.text === 'string' ? body.text.trim() : '';
    if (!title || !text || text.length > MAX_TEXT) {
      return NextResponse.json(
        { success: false, error: 'Preencha título e texto (até 10.000 caracteres).' },
        { status: 400 }
      );
    }

    const videoUrl = typeof body.videoUrl === 'string' ? body.videoUrl.trim() : '';
    if (videoUrl && !parseVideoUrl(videoUrl)) {
      return NextResponse.json(
        { success: false, error: 'Link de vídeo não reconhecido (YouTube, Vimeo, Google Drive ou arquivo .mp4/.webm).' },
        { status: 400 }
      );
    }

    const update = await prisma.constellationUpdate.create({
      data: {
        title,
        text,
        date: parseDateInput(body.date) ?? new Date(),
        imageUrl: typeof body.imageUrl === 'string' && body.imageUrl.trim() ? body.imageUrl.trim() : null,
        videoUrl: videoUrl || null,
        published: body.published !== false,
        translations: sanitizeTranslations(body.translations, TRANSLATABLE.update) as Prisma.InputJsonObject | undefined,
      },
    });

    return NextResponse.json({ success: true, data: update }, { status: 201 });
  } catch (error) {
    console.error('Updates POST error:', error);
    return NextResponse.json({ success: false, error: 'Erro ao criar atualização.' }, { status: 500 });
  }
}
