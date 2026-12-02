/**
 * Türkçe karakter duyarlı / esnek metin normalizasyon yardımcıları.
 * Örn: "Yazılım Mühendisi" -> "yazilim muhendisi"
 *      "İstanbul" -> "istanbul", "Iğdır" -> "igdir", "Şanlıurfa" -> "sanliurfa"
 */
export function normalizeTurkish(input: string = ''): string {
  return String(input || '')
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .replace(/ı/g, 'i')
    .replace(/Ğ/g, 'g')
    .replace(/ğ/g, 'g')
    .replace(/Ü/g, 'u')
    .replace(/ü/g, 'u')
    .replace(/Ş/g, 's')
    .replace(/ş/g, 's')
    .replace(/Ö/g, 'o')
    .replace(/ö/g, 'o')
    .replace(/Ç/g, 'c')
    .replace(/ç/g, 'c')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Türkçe uyumlu URL slug üretici.
 */
export function slugifyTurkish(input: string = ''): string {
  return normalizeTurkish(input)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
