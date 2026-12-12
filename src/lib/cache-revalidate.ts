import { revalidatePath, revalidateTag } from 'next/cache';

/**
 * Safely invalidates ISR and Data Cache entries for professions after DB writes.
 * No-ops safely if invoked outside a Next.js request/runtime context (e.g. CLI scripts).
 */
export function revalidateProfessionsCache(slug?: string): void {
  try {
    revalidateTag('professions');
    revalidatePath('/');
    revalidatePath('/meslekler');
    revalidatePath('/maas-hesapla');
    revalidatePath('/maas-karsilastir');
    revalidatePath('/maas-bildir');
    revalidatePath('/hakkimizda');
    revalidatePath('/veri-metodolojisi');
    revalidatePath('/sitemap.xml');
    revalidatePath('/llms.txt');
    revalidatePath('/llms-full.txt');
    revalidatePath('/api/professions');

    if (slug) {
      revalidatePath(`/meslekler/${slug}`);
    }
  } catch {
    // Ignore when called outside Next.js server/request context
  }
}
