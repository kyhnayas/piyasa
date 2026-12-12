import { NextResponse } from 'next/server';
import { getProfessionDirectoryItemsAsync } from '@/lib/professions';

export const revalidate = 3600;

export async function GET() {
  try {
    const professions = await getProfessionDirectoryItemsAsync();
    return NextResponse.json(
      {
        success: true,
        total: professions.length,
        data: professions,
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
        },
      }
    );
  } catch (err: any) {
    console.error('Error fetching professions in /api/professions:', err.message);
    const { PROFESSIONS_DATA } = await import('@/data/mock-data');
    return NextResponse.json({ success: true, source: 'fallback', data: PROFESSIONS_DATA });
  }
}
