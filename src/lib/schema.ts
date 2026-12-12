import type { ProfessionData } from '@/data/mock-data';
import { slugifyTurkish } from '@/lib/turkish-normalize';

export function buildRootSchema() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://piyasa.work/#organization',
        name: 'Piyasa',
        alternateName: 'Piyasa.work',
        url: 'https://piyasa.work',
        logo: {
          '@type': 'ImageObject',
          url: 'https://piyasa.work/favicon.svg',
        },
        description:
          'Türkiye iş piyasasının güvenilir, Tukey IQR ile doğrulanmış ve kaynaklandırılmış açık dijital maaş ve kariyer veri platformu.',
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'customer support',
          email: 'iletisim@piyasa.work',
          availableLanguage: ['Turkish'],
        },
      },
      {
        '@type': 'WebSite',
        '@id': 'https://piyasa.work/#website',
        url: 'https://piyasa.work',
        name: 'Piyasa',
        inLanguage: 'tr-TR',
        publisher: {
          '@id': 'https://piyasa.work/#organization',
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: 'https://piyasa.work/meslekler?q={search_term_string}',
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}

export function buildProfessionSchema(profession: ProfessionData) {
  const { salaryStats, faq } = profession;
  const categorySlug = slugifyTurkish(profession.category);
  const canonicalUrl = `https://piyasa.work/meslekler/${profession.slug}`;
  const salaryYear = salaryStats.salaryYear || 2026;
  const isoDateModified = /^\d{4}-\d{2}-\d{2}/.test(salaryStats.lastUpdated || '')
    ? salaryStats.lastUpdated.slice(0, 10)
    : '2026-09-30';

  const graph: Record<string, any>[] = [
    {
      '@type': 'WebPage',
      '@id': canonicalUrl,
      url: canonicalUrl,
      name: `${profession.title} Maaşları ve Kariyer Rehberi (${salaryYear})`,
      inLanguage: 'tr-TR',
      dateModified: isoDateModified,
      isPartOf: {
        '@id': 'https://piyasa.work/#website',
      },
      mainEntity: {
        '@id': `${canonicalUrl}#occupation`,
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Ana Sayfa',
          item: 'https://piyasa.work',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Meslekler',
          item: 'https://piyasa.work/meslekler',
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: profession.category,
          item: `https://piyasa.work/meslekler?sektor=${encodeURIComponent(categorySlug)}`,
        },
        {
          '@type': 'ListItem',
          position: 4,
          name: profession.title,
          item: canonicalUrl,
        },
      ],
    },
    {
      '@type': 'Occupation',
      '@id': `${canonicalUrl}#occupation`,
      name: profession.title,
      description: profession.description,
      occupationalCategory: profession.category,
      occupationLocation: {
        '@type': 'Country',
        name: 'Türkiye',
      },
      educationRequirements: profession.education.join(', '),
      skills: profession.skills.join(', '),
      estimatedSalary: [
        {
          '@type': 'MonetaryAmountDistribution',
          name: 'baseSalary',
          currency: 'TRY',
          duration: 'P1M',
          minValue: salaryStats.min,
          percentile10: salaryStats.min,
          percentile25: salaryStats.p25,
          median: salaryStats.median,
          percentile75: salaryStats.p75,
          percentile90: salaryStats.max,
          maxValue: salaryStats.max,
        },
      ],
    },
  ];

  if (faq && faq.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: faq.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function buildDatasetSchema(totalProfessions: number = 486, dateModified?: string) {
  const resolvedDateModified = dateModified || new Date().toISOString().slice(0, 10);
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    '@id': 'https://piyasa.work/#dataset',
    name: '2026 Türkiye Meslek ve Net Maaş Veri Seti (Piyasa.work)',
    description: `Türkiye iş piyasasındaki ${totalProfessions}+ meslek ve 81 il için 2026 yılı P25, Medyan, P75 net aylık maaş dağılımları, Tukey IQR istatistik filtrelemesi ve TÜİK bölgesel ücret endeksi verileri.`,
    url: 'https://piyasa.work/veri-metodolojisi',
    inLanguage: 'tr-TR',
    isAccessibleForFree: true,
    dateModified: resolvedDateModified,
    temporalCoverage: '2026-01-01/2026-12-31',
    spatialCoverage: {
      '@type': 'Country',
      name: 'Türkiye',
    },
    keywords: [
      'Türkiye maaşları 2026',
      'meslek maaş dağılımı',
      'net maaş medyan',
      'TÜİK bölgesel ücret endeksi',
      'Tukey IQR',
      'ISCO-08',
    ],
    creator: {
      '@id': 'https://piyasa.work/#organization',
    },
    publisher: {
      '@id': 'https://piyasa.work/#organization',
    },
    distribution: [
      {
        '@type': 'DataDownload',
        encodingFormat: 'application/json',
        contentUrl: 'https://piyasa.work/api/professions',
      },
      {
        '@type': 'DataDownload',
        encodingFormat: 'text/plain',
        contentUrl: 'https://piyasa.work/llms-full.txt',
      },
    ],
  };
}

export interface GuideSchemaInput {
  slug: string;
  title: string;
  metaDescription: string;
  category: string;
  publishedAt: string;
  updatedAt: string;
  faq?: Array<{ q: string; a: string }>;
}

export function buildGuideArticleSchema(guide: GuideSchemaInput) {
  const canonicalUrl = `https://piyasa.work/rehber/${guide.slug}`;
  const graph: Record<string, any>[] = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Ana Sayfa',
          item: 'https://piyasa.work',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Kariyer ve Maaş Rehberleri',
          item: 'https://piyasa.work/rehber',
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: guide.title,
          item: canonicalUrl,
        },
      ],
    },
    {
      '@type': 'Article',
      '@id': `${canonicalUrl}#article`,
      headline: guide.title,
      description: guide.metaDescription,
      articleSection: guide.category,
      inLanguage: 'tr-TR',
      datePublished: guide.publishedAt,
      dateModified: guide.updatedAt,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
      author: {
        '@id': 'https://piyasa.work/#organization',
      },
      publisher: {
        '@id': 'https://piyasa.work/#organization',
      },
      isPartOf: {
        '@id': 'https://piyasa.work/#website',
      },
    },
  ];

  if (guide.faq && guide.faq.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: guide.faq.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
