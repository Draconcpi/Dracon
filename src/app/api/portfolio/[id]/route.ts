import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { parseDateInput } from '@/lib/utils';
import { parseSeries, uniquePortfolioSlug } from '@/lib/portfolio';
import { sanitizeTranslations, TRANSLATABLE } from '@/lib/translations';
import { parseVideoUrl } from '@/lib/video';

// GET - Single portfolio item (public)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const item = await prisma.portfolioItem.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: { category: true },
    });

    if (!item) {
      return NextResponse.json(
        { success: false, error: 'Item não encontrado.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: item });
  } catch (error) {
    console.error('Portfolio GET by ID error:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao buscar item.' },
      { status: 500 }
    );
  }
}

// PUT - Update portfolio item (admin only)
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
    const { title, description, imageUrl, thumbnailUrl, videoUrl, categoryId, tags, featured, order } = body;

    const id = (await params).id;
    const updateData: Record<string, unknown> = {};
    if (title) { updateData.title = title; updateData.slug = await uniquePortfolioSlug(title, id); }
    if (description !== undefined) updateData.description = description;
    const date = parseDateInput(body.date);
    if (date !== undefined) updateData.date = date;
    const series = parseSeries(body.series);
    if (series !== undefined) updateData.series = series;
    if (body.seriesOrder !== undefined && Number.isFinite(Number(body.seriesOrder))) updateData.seriesOrder = Math.trunc(Number(body.seriesOrder));
    if (videoUrl !== undefined) {
      const video = videoUrl ? parseVideoUrl(videoUrl) : null;
      if (videoUrl && !video) {
        return NextResponse.json(
          { success: false, error: 'Link de vídeo não suportado. Use YouTube, Vimeo, Google Drive ou um link .mp4/.webm.' },
          { status: 400 }
        );
      }
      updateData.videoUrl = video ? String(videoUrl).trim() : null;
      if (imageUrl !== undefined) updateData.imageUrl = imageUrl || video?.poster || '';
    } else if (imageUrl !== undefined) {
      updateData.imageUrl = imageUrl;
    }
    if (body.translations !== undefined) updateData.translations = sanitizeTranslations(body.translations, TRANSLATABLE.portfolio);
    if (thumbnailUrl !== undefined) updateData.thumbnailUrl = thumbnailUrl;
    if (categoryId !== undefined) updateData.categoryId = categoryId;
    if (tags !== undefined) updateData.tags = tags;
    if (featured !== undefined) updateData.featured = featured;
    if (order !== undefined) updateData.order = order;

    const item = await prisma.portfolioItem.update({
      where: { id },
      data: updateData,
      include: { category: true },
    });

    return NextResponse.json({ success: true, data: item });
  } catch (error) {
    console.error('Portfolio PUT error:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao atualizar item.' },
      { status: 500 }
    );
  }
}

// DELETE - Delete portfolio item (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Não autorizado.' }, { status: 401 });
    }

    await prisma.portfolioItem.delete({ where: { id: (await params).id } });

    return NextResponse.json({ success: true, message: 'Item deletado.' });
  } catch (error) {
    console.error('Portfolio DELETE error:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao deletar item.' },
      { status: 500 }
    );
  }
}
