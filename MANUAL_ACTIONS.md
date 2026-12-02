# Piyasa.work — Deploy Sonrası Manuel Müdahale ve Doğrulama Rehberi (`MANUAL_ACTIONS`)

Bu doküman, Faz 2 kodsal düzenlemeleri canlıya (`https://piyasa.work`) alındıktan sonra geliştirici / site sahibi tarafından **Google Search Console, Rich Results, Bing/IndexNow, Cloudflare ve Google AdSense** panellerinde yapılması gereken manuel kontrolleri içerir.

---

## 0. Deploy Öncesi / Hemen Sonrası İlk Kontroller

- [ ] Değişiklikleri `main` dalına gönderip Vercel production deploy'un hatasız tamamlandığını doğrulayın.
- [ ] Domain yönlendirmelerini terminalden veya tarayıcıdan test edin:
  - `curl -I https://www.piyasa.work` → `HTTP/1.1 301` ve `Location: https://piyasa.work/` dönmeli.
  - `curl -I https://<proje-adi>.vercel.app` (production/alias) → `301` ile `https://piyasa.work`'e yönlendirmeli.
  - Preview deployment URL'sinde yanıt başlıklarında `X-Robots-Tag: noindex, nofollow, noarchive` olduğunu doğrulayın.
- [ ] GEO & SEO uçlarının canlıda `200 OK` döndüğünü kontrol edin:
  - `https://piyasa.work/sitemap.xml` (~498 URL, 0 adet `/meslekler/[slug]/[sehir]` URL'si)
  - `https://piyasa.work/robots.txt`
  - `https://piyasa.work/llms.txt`
  - `https://piyasa.work/llms-full.txt`
  - `https://piyasa.work/ads.txt` (`google.com, pub-0088844737786444, DIRECT, f08c47fec0942fa0`)

---

## 1. Google Search Console (GSC) — Sitemap & İl Sayfası Temizliği

- [ ] **Yeni Sitemap Gönderimi:**
  - Google Search Console → **Dizin Oluşturma → Site Haritaları** bölümüne gidin.
  - Eski site haritaları varsa kaldırıp `https://piyasa.work/sitemap.xml` adresini yeniden gönderin.
  - Okunan URL sayısının ~2.675'ten **~498** civarına düştüğünü doğrulayın.
- [ ] **2.365+ İl Sayfasının Temizlenme Takibi:**
  - **Sayfalar → Neden sayfalar dizine eklenmedi** raporunu 1–4 hafta boyunca takip edin.
  - `/meslekler/[slug]/[sehir]` sayfalarının artık **"Keşfedildi - şu anda dizine eklenmiş değil"** ve **"Tarandı - şu anda dizine eklenmiş değil"** listelerinden çıkıp, kasıtlı olarak **"noindex etiketi tarafından hariç tutuldu"** ve **"Alternatif sayfa (uygun standart etiketli)"** altına taşındığını doğrulayın.
  - *Not:* `noindex` sayfaları kaldırmak için URL Kaldırma Aracı'nı kullanmayın; Googlebot'un sayfaları tekrar tarayıp `noindex` + `canonical` sinyallerini doğal olarak işlemesine izin verin.
- [ ] **İlk Tetiklenecek Öncelikli URL'ler (URL Denetimi → "Dizine Eklenmesini İste"):**
  - [ ] `https://piyasa.work/`
  - [ ] `https://piyasa.work/meslekler`
  - [ ] `https://piyasa.work/maas-hesapla`
  - [ ] `https://piyasa.work/maas-karsilastir`
  - [ ] `https://piyasa.work/hangi-bolum-ne-is-yapar`
  - [ ] `https://piyasa.work/veri-metodolojisi`
  - [ ] `https://piyasa.work/hakkimizda`
  - [ ] `https://piyasa.work/iletisim`
  - [ ] En yüksek trafikli 5–10 ana meslek sayfası (ör. `https://piyasa.work/meslekler/yazilim-muhendisi`, `.../makine-muhendisi`, `.../veri-bilimci`, `.../avukat`, `.../hekim`).

---

## 2. Google Rich Results Test & Schema Markup Validator Doğrulaması

- [ ] **Google Rich Results Test** (`https://search.google.com/test/rich-results`) üzerinden aşağıdaki URL'leri test edin:
  - [ ] `https://piyasa.work/meslekler/yazilim-muhendisi`
    - `BreadcrumbList` (4 seviye), `Occupation` (`occupationLocation: Türkiye`, `MonetaryAmountDistribution` `currency: "TRY"`, `duration: "P1M"`), ve `FAQPage` (5 dinamik soru-cevap) hatasız algılanmalı.
  - [ ] `https://piyasa.work/`
    - `WebSite` (`SearchAction`) ve `Organization` şemaları doğrulanmalı.
  - [ ] `https://piyasa.work/veri-metodolojisi` ve `https://piyasa.work/meslekler`
    - `Dataset` şeması hatasız algılanmalı.
- [ ] **Schema Markup Validator** (`https://validator.schema.org/`) ile yukarıdaki URL'lerde sıfır hata (0 errors) olduğunu teyit edin.
- [ ] Bir örnek il sayfasını (`https://piyasa.work/meslekler/yazilim-muhendisi/istanbul`) inceleyip `<meta name="robots" content="noindex, follow">` ve `<link rel="canonical" href="https://piyasa.work/meslekler/yazilim-muhendisi">` etiketlerinin HTML çıktısında yer aldığını doğrulayın.

---

## 3. Bing Webmaster Tools & IndexNow Kurulumu (ChatGPT / Perplexity Görünürlüğü)

> ChatGPT Search (`OAI-SearchBot`) ve pek çok yapay zeka arama motoru Bing dizininden ve IndexNow sinyallerinden doğrudan beslenir.

- [ ] `https://www.bing.com/webmasters` adresine giriş yapın ve **Google Search Console'dan İçe Aktar (Import from GSC)** seçeneği ile `https://piyasa.work` mülkünü doğrulayın.
- [ ] Bing Webmaster Tools → **Sitemaps** bölümüne `https://piyasa.work/sitemap.xml` adresini gönderin.
- [x] **IndexNow Kurulumu:**
  - [x] Bing Webmaster Tools → **IndexNow** API anahtarı oluşturuldu (`f7f979602f454678b16a06a8a591b8bb`).
  - [x] Anahtar `public/f7f979602f454678b16a06a8a591b8bb.txt` dosyası olarak projeye eklendi (`https://piyasa.work/f7f979602f454678b16a06a8a591b8bb.txt` → `200 OK`).
  - [x] `sitemap.xml` içindeki **498 kanonik URL** `https://api.indexnow.org/indexnow` üzerinden gönderildi (`200 OK`). (İleride yeni meslek/güncelleme eklendiğinde tekrar tetikleyebilirsiniz.)

---

## 4. Cloudflare Bot Fight Mode & WAF Ayarları Kontrolü

- [ ] Cloudflare Dashboard → `piyasa.work` → **Security → Bots** bölümüne gidin:
  - **Bot Fight Mode** veya **Super Bot Fight Mode** aktifse, AI arama botlarını ve Googlebot'u engellemediğinden emin olun. Gerekirse **Verified Bots** için `Allow` kuralı tanımlayın.
  - **AI Labyrinth / Block AI Bots / Scrapers** gibi ayarların **kapalı** olduğundan emin olun; aksi halde `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot` ve `Google-Extended` sitenizi tarayamaz.
- [ ] Cloudflare **Security → WAF → Custom Rules** içinde aşağıdaki User-Agent'lara izin verildiğini veya engellenmediğini test edin:
  - `curl -A "GPTBot" -I https://piyasa.work/llms.txt` → `200 OK`
  - `curl -A "PerplexityBot" -I https://piyasa.work/llms-full.txt` → `200 OK`
  - `curl -A "Googlebot" -I https://piyasa.work/meslekler/yazilim-muhendisi` → `200 OK`

---

## 5. Google AdSense (`ads.txt` & Yeniden Onay Başvurusu Zamanlaması)

- [ ] `https://piyasa.work/ads.txt` dosyasının yayında olduğunu ve AdSense yayıncı kimliğinizle (`pub-0088844737786444`) birebir eşleştiğini doğrulayın:
  - `google.com, pub-0088844737786444, DIRECT, f08c47fec0942fa0`
- [ ] **Zorunlu E-E-A-T ve Yasal Sayfaların Erişilebilirliğini Kontrol Edin:**
  - [ ] `https://piyasa.work/hakkimizda` (200 OK & Footer'dan erişilebilir)
  - [ ] `https://piyasa.work/iletisim` (200 OK & gerçek e-posta adresi `iletisim@piyasa.work` görünüyor)
  - [ ] `https://piyasa.work/veri-metodolojisi` (200 OK)
  - [ ] `https://piyasa.work/gizlilik-politikasi` (Google AdSense çerez açıklaması ve çıkış bağlantıları içeriyor)
  - [ ] `https://piyasa.work/kullanim-sartlari` (200 OK)
  - [ ] `https://piyasa.work/kvkk` (200 OK)
- [ ] **AdSense Yeniden İnceleme (Re-review) İdeal Zamanlama Kriterleri:**
  - Hemen deploy günü tekrar başvurmayın; Google'ın yeni sitemap ve `noindex` temizliğini algılaması için **2 ila 4 hafta** bekleyin.
  - Başvurmadan önce aşağıdaki 3 eşik sağlanmış olmalıdır:
    1. GSC'de **"Keşfedildi - şu anda dizine eklenmiş değil"** sayısının 2.365'ten belirgin şekilde düşmüş olması (il sayfalarının hariç tutulanlara kayması).
    2. Dizine eklenmiş kaliteli ana meslek sayfası sayısının (75'ten) **300+ seviyelerine** yükselmiş olması.
    3. `www` ve `*.vercel.app` domainlerinin GSC'de artık indeks kopyası üretmemesi.
  - Bu kriterler sağlandığında AdSense panelinden **Siteler → piyasa.work → İnceleme İste** adımını tetikleyin.
