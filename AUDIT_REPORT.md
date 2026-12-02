# Piyasa.work — Derin Kodsal İnceleme ve Teknik SEO/UX Denetim Raporu (AUDIT_REPORT)

**Tarih:** 2026-12-02  
**Proje Kökü:** `C:\00_CALISMA_ALANI\02_Kendi_Projelerim\piyasa`  
**Stack:** Next.js `15.2.1` (App Router), React 19, TypeScript 5.8, Tailwind CSS 3.4, Cloudflare D1 (`piyasa-db`), Vercel  
**Canlı D1 Veritabanı Durumu (Salt Okunur Doğrulama):**
- `ec_professions`: **486 yayınlanmış meslek** (`status = 'published'`), 0 adet null/sıfır maaş kaydı (`min_med: 48.000 ₺`, `max_med: 245.000 ₺`, `avg_med: ~100.484 ₺`).
- **54 benzersiz `category` değeri** (örn. `Mühendislik ve Doğa Bilimleri`: 119, `Sağlık Bilimleri`: 75, `Hukuk`: 35, `İktisadi ve İdari Bilimler / İşletme`: 29, `Mimarlık ve Tasarım`: 22, `Eğitim`: 16, `Fen ve Edebiyat (İnsani Bilimler)`: 16, `Turizm ve Gastronomi`: 10, `Ziraat`: 10, `Spor Bilimleri`: 9 vb.).
- `ec_posts` tablosu D1'de mevcut değil (`no such table: ec_posts`).
- `salary_submissions` tablosunda şu an 1 kayıt bulunuyor.

---

## 1. Tüm Formlar, Filtreler ve Sabit (Hardcoded) Listelerin Envanteri

### 1.1. `<select>`, Form ve Filtre Bileşenleri Envanteri

| Dosya & Satır | Sayfa / Bileşen | Mevcut Durum & Kritik Sorun |
|---|---|---|
| `src/app/maas-hesapla/page.tsx:14-103` | Maaş Hesaplama Motoru (`/maas-hesapla`) | Tamamen `'use client'`. Meslek listesi 4 adet sabit `PROFESSIONS_DATA` ile sınırlı (D1'deki 486+ mesleğin 482'si seçilemiyor!). Şehir listesi 9 elemanlı sabit `CITIES`, sektör listesi 7 elemanlı sabit `SECTORS`. 3 adet standart `<select>` kutusu var, arama/yazarak filtreleme yok. `?meslek=` query parametresini okumuyor (`/meslekler/[slug]` içindeki "Hesaplama Motorunu Başlat" linki kırık deneyim üretiyor). |
| `src/app/maas-karsilastir/page.tsx:5-94` | Maaş & Meslek Karşılaştırma (`/maas-karsilastir`) | Tamamen `'use client'`. 4 adet standart `<select>` kutusu. Yalnızca 4 sabit meslek (`PROFESSIONS_DATA`) ve 9 sabit şehir (`CITIES`) var. **Kritik Mantık Hatası:** `city1Slug` ve `city2Slug` state'leri seçilmesine rağmen hesaplamada (`p1.salaryStats.median`, `p2.salaryStats.median`, `careerLadder`) hiçbir şehir çarpanı uygulanmıyor! |
| `src/app/maas-bildir/page.tsx:6-223` | Maaşını Paylaş (`/maas-bildir`) | Başlangıçta `PROFESSIONS_DATA` (4 meslek) ile render edip client-side `/api/professions` çekiyor (SSR veri yok, ilk açılışta 4 meslek flash'ı). Meslek (`486+`), Şehir (9 sabit `CITIES`) ve Sektör (7 sabit `SECTORS`) alanları aranabilir olmayan ham `<select>` kutuları. Form gönderilirken (`loading = true`) submit butonu `disabled` yapılmamış (çift tıklama riski). |
| `src/components/ProfessionsDirectoryView.tsx:36-166` | Meslekler Dizini (`/meslekler`) | Sektör `<select id="sector-select">` 8 adet sabit anahtar kelime grubuna (`MAIN_SECTORS`) kilitli; D1'deki 54 aktif kategoriden `Ziraat`, `Turizm ve Gastronomi`, `Spor Bilimleri`, `Havacılık`, `Veteriner`, `İlahiyat` gibi pek çok alan dışarıda kalıyor. URL'deki `?q=` (WebSite `SearchAction`) ve `?sektor=` (Ana sayfa sektör kartları) parametrelerini okumuyor. Arama `toLocaleLowerCase('tr-TR')` kullanıyor ancak Türkçe ASCII katlama (`yazilim` -> `Yazılım`) yapmıyor. Metinde güncel olmayan `"40'tan fazla meslek"` ifadesi var. |
| `src/app/hangi-bolum-ne-is-yapar/page.tsx:78-84, 263-275` | Bölüm Rehberi (`/hangi-bolum-ne-is-yapar`) | Tamamen `'use client'` (Next.js `Metadata` ve `canonical` eksik). Fakülte filtresi standart `<select>` kutusu ve yazarak aranabilir değil. Arama filtresi `toLowerCase()` kullanıyor (`İstanbul`/`İstatistik` gibi `İ` harfli aramalarda Türkçe karakter bozulması yaşanıyor). |
| `src/components/CitySalaryCalculator.tsx:55-66` | Meslek Detay — 81 İl Hesaplayıcı | 81 ili standart `<select id="city-select">` içinde gösteriyor; yazarak arama veya popüler şehir gruplaması yok. Ayrıca botların ve kullanıcıların doğrudan okuyabileceği toplu şehir karşılaştırma `<table>` tablosu yok. |
| `src/components/CitySelector.tsx:23-26` | Şehir Seçici Dropdown | Arama `toLocaleLowerCase('tr-TR')` kullanıyor; `"istanbul"` yazıldığında `"İstanbul"`, `"sanliurfa"` yazıldığında `"Şanlıurfa"` eşleşmiyor (ASCII-katlama eksik). |
| `src/app/page.tsx:19-24, 105, 203, 365` | Ana Sayfa (`/`) | Tamamen `'use client'` ve D1 yerine yalnızca 4 elemanlı `PROFESSIONS_DATA` ve 7 elemanlı `SECTORS` dizilerini basıyor. |
| `src/components/Navbar.tsx:66` | Üst Menü Arama Tetikleyicisi | UI'da `⌘K` kısayol rozeti gösteriliyor ancak global `keydown` (`Cmd+K` / `Ctrl+K`) dinleyicisi bağlanmamış. |

### 1.2. Slug'dan Ham Metin Basılması & Hesaplama Motoru Hataları

- **`src/lib/salary-engine.ts:139`**:
  ```ts
  professionTitle: input.professionSlug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
  ```
  D1'deki gerçek Türkçe başlık (`Yazılım Mühendisi`) yerine slug'dan türetilen **`"Yazilim Muhendisi"`** başlığı döndürülüyor.
- **`src/lib/salary-engine.ts:37-63, 123-131`**:
  - `CITY_COEFFICIENTS` sadece 10 anahtar içeriyor (`TURKEY_81_CITIES` ile bağlantısız).
  - `SECTOR_COEFFICIENTS` sadece 9 sabit anahtar içeriyor (D1'deki 54 kategori için katsayı eşlemesi yok).
  - `careerLevelSlug` verildiğinde `experienceYears` slider değeri tamamen yok sayılıyor (`input.careerLevelSlug ? CAREER_LEVEL_COEFFICIENTS[...] : expMult`).
- **`src/lib/salary-engine.ts:147`**: `sampleSize: Math.floor(80 + Math.random() * 120)` her render'da rastgele sayı üretiyor (SSR/Client tutarsızlığı ve yanıltıcı örneklem gösterimi).
- **`src/app/api/salary/calculate/route.ts:37-46`**: `prof` objesini D1'den çekmesine rağmen `prof.title`, `prof.salaryStats.sampleSize` veya `prof.category` bilgilerini `calculateMarketSalary`'ye aktarmıyor.

### 1.3. API Doğrulama, Veri Bütünlüğü ve Güvenlik Bulguları

- **`src/app/api/salary-submit/route.ts:158-184` (Kritik Veri Bozulma Riski):** İlk maaş bildirimi geldiğinde `salary_submissions` tablosundaki mevcut 1–2 satır üzerinden `ec_professions.min_salary`, `median_salary`, `max_salary` sütunlarını doğrudan üzerine yazıyor. Henüz <5 bildirim olan mesleklerde bu durum yıllara/araştırmalara dayalı temel D1 dağılımını tek bir bildirimle ezebilir.
- **`src/app/api/salary-submit/route.ts:27, 222`**: `optionalComment` için HTML/kontrol karakteri sanitizasyonu yok; `submit-salary/route.ts` içindeki PII regex kontrolü (`phoneRegex`, `emailRegex`, `tcknRegex`) bu canlı uçta uygulanmamış. 500 hata yanıtında ham `error.message` sızdırılıyor.
- **`src/app/api/newsletter/route.ts:51`**: IP bazlı rate-limit yok ve 500 yanıtında ham `error.message` dışarı sızdırılıyor.

---

## 2. İl Bazlı Sayfaların (`/meslekler/[slug]/[sehir]`) Analizi

- **`src/app/sitemap.ts:83, 139-147`**:
  - `topMetroSlugs` (`['istanbul', 'ankara', 'izmir', 'bursa', 'antalya', 'kocaeli', 'adana', 'eskisehir']`) üzerinden her meslek için **8 adet** il sayfası üretiliyor.
  - 486 meslek × (1 ana sayfa + 8 il sayfası) + statik/yazı rotaları nedeniyle Sitemap **~4.385 URL** (ve önceki içerik setiyle **2.675+ URL**) boyutuna şişiyor.
  - Ayrıca `src/app/sitemap.ts:97` var olmayan `ec_posts` tablosunu sorguluyor ve `EMDASH_URL` tanımlı değilken `/rehber` URL'sini sitemap'e ekliyor.
- **`src/app/meslekler/[slug]/[sehir]/page.tsx:43-45`**:
  - `canonical` etiketi kendi kendine (`https://piyasa.work/meslekler/${profession.slug}/${city.slug}`) verilmiş ve `robots` direktifi tanımlanmamış (`index, follow` açık).
  - Sonuç: Google, şablon tabanlı binlerce il sayfasını **Scaled Content / Doorway** sinyali olarak görüp Search Console'da **"Keşfedildi - şu anda dizine eklenmiş değil"** ve **"Tarandı - şu anda dizine eklenmiş değil"** kuyruğuna atıyor; bu da tarama bütçesini ve AdSense onayını doğrudan baltalıyor.
- **`src/app/meslekler/[slug]/page.tsx:316-331`**:
  - Ana meslek sayfasının içinde 12 adet `/meslekler/[slug]/[sehir]` iç link bloğu yer alıyor; ana meslek sayfasının PageRank/otoritesini `noindex` olması gereken alt il sayfalarına bölüyor. Buna karşın ana sayfada il verilerini özetleyen temiz bir HTML `<table>` bulunmuyor.

---

## 3. Mevcut JSON-LD (Schema.org), Meta, Domain ve Robots/SSR/GEO Yapısı

### 3.1. JSON-LD (Schema.org) Eksikleri
- **`src/app/layout.tsx:57-83`**: `Organization` ve `WebSite` (`SearchAction`) mevcut ancak `inLanguage: 'tr-TR'`, `ImageObject` logo yapısı ve `contactPoint` eksik.
- **`src/app/meslekler/[slug]/page.tsx:61-108`**:
  - `BreadcrumbList` sadece 3 seviye (`Ana Sayfa > Meslekler > [Meslek]`), `[Sektör/Kategori]` seviyesi yok.
  - `Occupation` şemasında `occupationLocation` (`Türkiye`) alanı yok.
  - `MonetaryAmountDistribution` içinde `duration: "P1M"` (aylık ücret periyodu) eksik.
  - **`FAQPage` şeması tamamen eksik** (sayfada SSS bölümü olmasına rağmen yapısal veri yok ve yalnızca 3 statik soru var).
- **`src/app/meslekler/[slug]/[sehir]/page.tsx:82-131`**: Canonical olmayan alt sayfada yinelenen `Occupation` şeması basılıyor.
- **`src/app/veri-metodolojisi/page.tsx` & `src/app/meslekler/page.tsx`**: **`Dataset` şeması tamamen eksik.**

### 3.2. Domain, Preview, Robots & GEO Eksikleri
- **Domain & Preview Sızıntısı:** Projede `src/middleware.ts` dosyası **yok**. `www.piyasa.work` ve `*.vercel.app` (ör. `piyasa-beta.vercel.app`) istekleri `https://piyasa.work` adresine 301 yönlendirilmiyor; Vercel preview ortamlarına `X-Robots-Tag: noindex, nofollow` eklenmiyor.
- **`src/app/robots.ts`:** Yalnızca `userAgent: '*'` tanımlı; `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `Google-Extended` gibi AI arama botları için açık izin kuralları bulunmuyor.
- **GEO (`llms.txt`):** Projede `/llms.txt` ve `/llms-full.txt` uçları **yok**. Meslek detay sayfalarının üst kısmında LLM'lerin doğrudan alıntılayabileceği **"2026 Hızlı Özet"** bloğu bulunmuyor.
- **Canonical Eksikleri:** `/veri-metodolojisi`, `/gizlilik-politikasi`, `/kullanim-sartlari`, `/kvkk`, `/maas-hesapla`, `/maas-karsilastir`, `/maas-bildir`, `/hangi-bolum-ne-is-yapar`, `/` sayfalarında açık `alternates.canonical` tanımları eksik.

---

## 4. AdSense & E-E-A-T Uyumluluk Denetimi

- **Eksik Güven Sayfaları:**
  - `/hakkimizda` (`src/app/hakkimizda/page.tsx`) **mevcut değil** (404).
  - `/iletisim` (`src/app/iletisim/page.tsx`) **mevcut değil** (404).
- **Footer Bağlantı Eksikleri (`src/components/Footer.tsx:66-74`):** "Tukey IQR Algoritması", "A-F Güvenlik Skalası", "Piyasa Açık Veri Masası" öğeleri tıklanamaz düz `<span>` olarak bırakılmış; `/hakkimizda` ve `/iletisim` linkleri yok.
- **Mevcut Hukuki Sayfalar:**
  - `/veri-metodolojisi`, `/gizlilik-politikasi`, `/kullanim-sartlari`, `/kvkk` sayfaları mevcut ve içerik kalitesi iyi; ancak `/gizlilik-politikasi` içinde **Google AdSense üçüncü taraf çerezleri ve kişiselleştirilmiş reklam tercihinden çıkış (Ads Settings)** açıklaması eksik.
- **`public/ads.txt`:** `google.com, pub-0088844737786444, DIRECT, f08c47fec0942fa0` olarak mevcut ve korunmalıdır.
- **Metin Tutarsızlığı:** `ProfessionsDirectoryView.tsx:282` ve `meslekler/page.tsx:8` içinde veritabanındaki **486+** mesleğe rağmen `"40'tan fazla meslek"` yazıyor (AdSense kalite değerlendirmesinde çelişkili/düşük hacim izlenimi yaratır).
