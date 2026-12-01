import { NextRequest, NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { slugify } from '@/lib/utils';
import { sanitizeTranslations, TRANSLATABLE } from '@/lib/translations';

// GET - List all categories (public)
export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      include: { _count: { select: { portfolioItems: true } } },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({ success: true, data: categories });
  } catch (error) {
    console.error('Categories GET error:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao buscar categorias.' },
      { status: 500 }
    );
  }
}

// POST - Create category (admin only)
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Não autorizado.' }, { status: 401 });
    }

    const { name, description, translations } = await request.json();

    if (!name) {
      return NextResponse.json(
        { success: false, error: 'Nome é obrigatório.' },
        { status: 400 }
      );
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug: slugify(name),
        description: description || null,
        translations: sanitizeTranslations(translations, TRANSLATABLE.category) as Prisma.InputJsonObject | undefined,
      },
    });

    return NextResponse.json({ success: true, data: category }, { status: 201 });
  } catch (error) {
    console.error('Categories POST error:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao criar categoria.' },
      { status: 500 }
    );
  }
}
