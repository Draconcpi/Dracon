import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { sanitizeTranslations, TRANSLATABLE } from '@/lib/translations';
import { parseDateInput } from '@/lib/utils';
import { parseVideoUrl } from '@/lib/video';

const MAX_TEXT = 10000;

// PUT - Update a project update (admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Não autorizado.' }, { status: 401 });
    }

    const body = await request.json();
    const data: Record<string, unknown> = {};

    for (const field of ['title', 'text'] as const) {
      if (body[field] === undefined) continue;
      const value = typeof body[field] === 'string' ? body[field].trim() : '';
      if (!value || value.length > MAX_TEXT) {
        return NextResponse.json({ success: false, error: 'Preencha título e texto (até 10.000 caracteres).' }, { status: 400 });
      }
      data[field] = value;
    }

    if (body.date !== undefined) {
      const date = parseDateInput(body.date);
      if (date) data.date = date;
    }
    if (body.imageUrl !== undefined) {
      data.imageUrl = typeof body.imageUrl === 'string' && body.imageUrl.trim() ? body.imageUrl.trim() : null;
    }
    if (body.videoUrl !== undefined) {
      const videoUrl = typeof body.videoUrl === 'string' ? body.videoUrl.trim() : '';
      if (videoUrl && !parseVideoUrl(videoUrl)) {
        return NextResponse.json(
          { success: false, error: 'Link de vídeo não reconhecido (YouTube, Vimeo, Google Drive ou arquivo .mp4/.webm).' },
          { status: 400 }
        );
      }
      data.videoUrl = videoUrl || null;
    }
    if (body.published !== undefined) data.published = body.published === true;
    if (body.translations !== undefined) data.translations = sanitizeTranslations(body.translations, TRANSLATABLE.update);

    const update = await prisma.constellationUpdate.update({
      where: { id: (await params).id },
      data,
    });

    return NextResponse.json({ success: true, data: update });
  } catch (error) {
    console.error('Updates PUT error:', error);
    return NextResponse.json({ success: false, error: 'Erro ao salvar atualização.' }, { status: 500 });
  }
}

// DELETE - Remove a project update (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Não autorizado.' }, { status: 401 });
    }

    await prisma.constellationUpdate.delete({ where: { id: (await params).id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Updates DELETE error:', error);
    return NextResponse.json({ success: false, error: 'Erro ao excluir atualização.' }, { status: 500 });
  }
}
