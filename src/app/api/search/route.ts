import { NextResponse } from 'next/server';
import { getProfessionDirectoryItemsAsync } from '@/lib/professions';
import { normalizeTurkish } from '@/lib/turkish-normalize';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = normalizeTurkish(searchParams.get('q') || '');
  const allProfessions = await getProfessionDirectoryItemsAsync();

  const cacheHeaders = {
    'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600',
  };

  if (!q) {
    return NextResponse.json(
      {
        success: true,
        total: allProfessions.length,
        data: allProfessions.slice(0, 8),
      },
      { headers: cacheHeaders }
    );
  }

  const results = allProfessions.filter((p) =>
    normalizeTurkish(p.title).includes(q) ||
    normalizeTurkish(p.summary).includes(q) ||
    normalizeTurkish(p.category).includes(q) ||
    normalizeTurkish(p.slug).includes(q) ||
    (p.skills && p.skills.some((s) => normalizeTurkish(s).includes(q)))
  );

  return NextResponse.json(
    {
      success: true,
      total: results.length,
      data: results,
    },
    { headers: cacheHeaders }
  );
}
