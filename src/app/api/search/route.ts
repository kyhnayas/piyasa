import { NextResponse } from 'next/server';
import { getAllProfessionsAsync } from '@/lib/professions';
import { normalizeTurkish } from '@/lib/turkish-normalize';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = normalizeTurkish(searchParams.get('q') || '');
  const allProfessions = await getAllProfessionsAsync();

  if (!q) {
    return NextResponse.json({
      success: true,
      total: allProfessions.length,
      data: allProfessions.slice(0, 8),
    });
  }

  const results = allProfessions.filter((p) =>
    normalizeTurkish(p.title).includes(q) ||
    normalizeTurkish(p.summary).includes(q) ||
    normalizeTurkish(p.category).includes(q) ||
    normalizeTurkish(p.slug).includes(q) ||
    p.skills.some((s) => normalizeTurkish(s).includes(q))
  );

  return NextResponse.json({
    success: true,
    total: results.length,
    data: results,
  });
}
