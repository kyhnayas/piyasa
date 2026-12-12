import { MetadataRoute } from 'next';
import fs from 'fs';
import path from 'path';
import { getAllProfessions, getProfessionSlugsForSitemapAsync } from '@/lib/professions';
import { queryCloudD1 } from '@/lib/cloud-d1';
import { EDITORIAL_GUIDES } from '@/data/editorial-guides';

export const revalidate = 3600;

const STATIC_LAST_MODIFIED = new Date('2026-12-02T00:00:00.000Z');

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://piyasa.work';
  const now = new Date();
  const hasEmdash = Boolean(process.env.EMDASH_URL);

  // 1. Static Core, Tool & E-E-A-T Trust Routes
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/meslekler`,
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: `${baseUrl}/hangi-bolum-ne-is-yapar`,
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/maas-hesapla`,
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/maas-karsilastir`,
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/maas-bildir`,
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/veri-metodolojisi`,
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/hakkimizda`,
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/iletisim`,
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/kvkk`,
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/gizlilik-politikasi`,
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/kullanim-sartlari`,
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/rehber`,
      lastModified: new Date('2026-12-12T00:00:00.000Z'),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    ...EDITORIAL_GUIDES.map((g) => ({
      url: `${baseUrl}/rehber/${g.slug}`,
      lastModified: new Date(g.updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.85,
    })),
  ];

  // 2. Canonical Main Profession Routes (~486+ URLs, NO city doorway subpages)
  const dynamicRoutes: MetadataRoute.Sitemap = [];

  try {
    let profSlugs: { slug: string; updated_at?: string }[] = [];
    let postSlugs: { slug: string; updated_at?: string }[] = [];

    try {
      const cloudProfs = await getProfessionSlugsForSitemapAsync();
      if (cloudProfs && cloudProfs.length > 0) {
        profSlugs = [...cloudProfs].sort((a, b) => a.slug.localeCompare(b.slug));
      }
      if (hasEmdash) {
        const cloudPosts = await queryCloudD1<{ slug: string; updated_at?: string }>(
          "SELECT slug, updated_at FROM ec_posts WHERE status = 'published'",
          [],
          { allowStaticCache: true }
        );
        if (cloudPosts && cloudPosts.length > 0) {
          postSlugs = cloudPosts;
        }
      }
    } catch (d1Err) {
      console.warn('Sitemap Cloudflare D1 query skipped/failed, trying local fallback:', d1Err);
    }

    if (profSlugs.length === 0) {
      const d1Dir = path.join(
        process.cwd(),
        'editorial',
        '.wrangler',
        'state',
        'v3',
        'd1',
        'miniflare-D1DatabaseObject'
      );
      if (fs.existsSync(d1Dir)) {
        const sqliteFiles = fs
          .readdirSync(d1Dir)
          .filter((f) => f.endsWith('.sqlite') && !f.startsWith('metadata'));
        if (sqliteFiles.length > 0) {
          const { DatabaseSync } = await import('node:sqlite');
          const db = new DatabaseSync(path.join(d1Dir, sqliteFiles[0]));

          profSlugs = db
            .prepare(
              "SELECT slug, updated_at FROM ec_professions WHERE status = 'published' OR status IS NULL ORDER BY slug ASC"
            )
            .all() as any[];

          if (hasEmdash) {
            try {
              postSlugs = db
                .prepare("SELECT slug, updated_at FROM ec_posts WHERE status = 'published'")
                .all() as any[];
            } catch {
              postSlugs = [];
            }
          }
        }
      }
    }

    if (profSlugs.length === 0) {
      profSlugs = getAllProfessions().map((p) => ({ slug: p.slug }));
    }

    for (const p of profSlugs) {
      const modDate = p.updated_at ? new Date(p.updated_at) : now;
      dynamicRoutes.push({
        url: `${baseUrl}/meslekler/${p.slug}`,
        lastModified: Number.isNaN(modDate.getTime()) ? now : modDate,
        changeFrequency: 'weekly',
        priority: 0.9,
      });
    }

    for (const post of postSlugs) {
      const modDate = post.updated_at ? new Date(post.updated_at) : now;
      dynamicRoutes.push({
        url: `${baseUrl}/rehber/${post.slug}`,
        lastModified: Number.isNaN(modDate.getTime()) ? now : modDate,
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }
  } catch (err) {
    console.error('Sitemap generation error:', err);
  }

  return [...staticRoutes, ...dynamicRoutes];
}
