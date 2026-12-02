import { cleanTitleForDeduplication } from '@/lib/spark-automation';
import { slugifyTurkish } from '@/lib/turkish-normalize';

export interface FallbackJobDefinition {
  title: string;
  iscoCode: string;
  minSalary: number;
  medianSalary: number;
  maxSalary: number;
}

export interface FallbackDepartment {
  slug: string;
  name: string;
  faculty: string;
  priorityScore: number;
  jobs: FallbackJobDefinition[];
}

export const YOK_FALLBACK_DEPARTMENTS: FallbackDepartment[] = [
  {
    slug: 'ic-mimarlik-ve-cevre-tasarimi',
    name: 'İç Mimarlık ve Çevre Tasarımı',
    faculty: 'Mimarlık ve Tasarım',
    priorityScore: 100,
    jobs: [
      { title: 'İç Mimar ve Çevre Tasarımcısı', iscoCode: '2161', minSalary: 46000, medianSalary: 68000, maxSalary: 112000 },
      { title: 'Kurumsal Ofis ve Ticari Mekan Tasarımcısı', iscoCode: '2161', minSalary: 52000, medianSalary: 78000, maxSalary: 128000 },
      { title: 'Perakende Mağaza Konsept Mimarı', iscoCode: '2161', minSalary: 50000, medianSalary: 74000, maxSalary: 120000 },
      { title: 'Aydınlatma Tasarım Uzmanı (Lighting Designer)', iscoCode: '2163', minSalary: 48000, medianSalary: 72000, maxSalary: 118000 },
      { title: '3D Mimari Görselleştirme Uzmanı', iscoCode: '2166', minSalary: 44000, medianSalary: 66000, maxSalary: 108000 },
      { title: 'Fuar ve Sergi Stand Tasarımcısı', iscoCode: '2163', minSalary: 42000, medianSalary: 62000, maxSalary: 98000 },
      { title: 'Otel ve Konaklama Mekanları İç Mimarı', iscoCode: '2161', minSalary: 56000, medianSalary: 84000, maxSalary: 140000 },
      { title: 'BIM İç Mekan Koordinatörü', iscoCode: '2161', minSalary: 58000, medianSalary: 86000, maxSalary: 135000 },
      { title: 'Mobilya ve Ahşap Detay Uygulama Mimarı', iscoCode: '2163', minSalary: 45000, medianSalary: 67000, maxSalary: 105000 },
      { title: 'Yat ve Deniz Araçları İç Mekan Tasarımcısı', iscoCode: '2163', minSalary: 62000, medianSalary: 95000, maxSalary: 158000 },
      { title: 'Sürdürülebilir Mekan ve Yeşil Bina Danışmanı', iscoCode: '2161', minSalary: 54000, medianSalary: 80000, maxSalary: 130000 },
      { title: 'İnce İşler Şantiye Şefi (Fit-Out)', iscoCode: '2142', minSalary: 60000, medianSalary: 88000, maxSalary: 145000 },
    ],
  },
  {
    slug: 'siber-guvenlik-muhendisligi',
    name: 'Siber Güvenlik Mühendisliği',
    faculty: 'Bilgi ve İletişim Teknolojileri',
    priorityScore: 98,
    jobs: [
      { title: 'SOC Analisti (Güvenlik Operasyon Merkezi)', iscoCode: '2529', minSalary: 62000, medianSalary: 92000, maxSalary: 148000 },
      { title: 'Sızma Testi Uzmanı (Penetration Tester)', iscoCode: '2529', minSalary: 74000, medianSalary: 112000, maxSalary: 185000 },
      { title: 'Bulut Güvenliği Mimarı (Cloud Security Architect)', iscoCode: '2529', minSalary: 98000, medianSalary: 148000, maxSalary: 240000 },
      { title: 'Uygulama Güvenliği Mühendisi (AppSec)', iscoCode: '2512', minSalary: 82000, medianSalary: 122000, maxSalary: 198000 },
      { title: 'Adli Bilişim ve Olay Müdahale Uzmanı (DFIR)', iscoCode: '2529', minSalary: 72000, medianSalary: 108000, maxSalary: 175000 },
      { title: 'Bilgi Güvenliği Uyumluluk ve GRC Uzmanı', iscoCode: '2529', minSalary: 64000, medianSalary: 95000, maxSalary: 152000 },
      { title: 'DevSecOps Güvenlik Mühendisi', iscoCode: '2522', minSalary: 88000, medianSalary: 132000, maxSalary: 215000 },
      { title: 'Ağ Güvenliği ve Firewall Uzmanı', iscoCode: '2523', minSalary: 65000, medianSalary: 96000, maxSalary: 155000 },
      { title: 'Tehdit İstihbaratı Analisti (Threat Intelligence)', iscoCode: '2529', minSalary: 70000, medianSalary: 105000, maxSalary: 168000 },
      { title: 'Kimlik ve Erişim Yönetimi Uzmanı (IAM)', iscoCode: '2529', minSalary: 68000, medianSalary: 102000, maxSalary: 162000 },
      { title: 'Zararlı Yazılım Analisti (Malware Analyst)', iscoCode: '2529', minSalary: 78000, medianSalary: 118000, maxSalary: 190000 },
      { title: 'Endüstriyel Kontrol Sistemleri (OT/ICS) Güvenlik Mühendisi', iscoCode: '2529', minSalary: 85000, medianSalary: 126000, maxSalary: 205000 },
    ],
  },
  {
    slug: 'yenilenebilir-enerji-muhendisligi',
    name: 'Yenilenebilir Enerji Mühendisliği',
    faculty: 'Mühendislik ve Doğa Bilimleri',
    priorityScore: 95,
    jobs: [
      { title: 'Güneş Enerjisi Santrali (GES) Tasarım Mühendisi', iscoCode: '2151', minSalary: 56000, medianSalary: 84000, maxSalary: 138000 },
      { title: 'Rüzgar Enerjisi Santrali (RES) Saha Mühendisi', iscoCode: '2144', minSalary: 58000, medianSalary: 88000, maxSalary: 145000 },
      { title: 'Enerji Depolama Sistemleri (BESS) Mühendisi', iscoCode: '2151', minSalary: 66000, medianSalary: 98000, maxSalary: 162000 },
      { title: 'Yeşil Hidrojen Proses Mühendisi', iscoCode: '2145', minSalary: 68000, medianSalary: 102000, maxSalary: 168000 },
      { title: 'Enerji Verimliliği ve Etüt Uzmanı (EVD)', iscoCode: '2149', minSalary: 52000, medianSalary: 78000, maxSalary: 126000 },
      { title: 'Elektrik Şebekesi ve SCADA Entegrasyon Mühendisi', iscoCode: '2151', minSalary: 62000, medianSalary: 92000, maxSalary: 150000 },
      { title: 'Karbon Ayak İzi ve ESG Raporlama Uzmanı', iscoCode: '2133', minSalary: 54000, medianSalary: 82000, maxSalary: 132000 },
      { title: 'Enerji Ticareti ve Portföy Analisti', iscoCode: '2412', minSalary: 64000, medianSalary: 96000, maxSalary: 158000 },
      { title: 'Jeotermal Santral İşletme Mühendisi', iscoCode: '2144', minSalary: 60000, medianSalary: 90000, maxSalary: 146000 },
      { title: 'Biyokütle ve Biyogaz Tesisi Mühendisi', iscoCode: '2145', minSalary: 50000, medianSalary: 75000, maxSalary: 120000 },
      { title: 'Elektrikli Araç Şarj Altyapısı Proje Mühendisi', iscoCode: '2151', minSalary: 58000, medianSalary: 86000, maxSalary: 140000 },
      { title: 'EPDK Lisans ve Enerji Mevzuat Danışmanı', iscoCode: '2422', minSalary: 60000, medianSalary: 89000, maxSalary: 148000 },
    ],
  },
  {
    slug: 'e-ticaret-ve-teknoloji-yonetimi',
    name: 'E-Ticaret ve Teknoloji Yönetimi',
    faculty: 'İktisadi ve İdari Bilimler / İşletme',
    priorityScore: 93,
    jobs: [
      { title: 'E-Ticaret Operasyon ve Kategori Yöneticisi', iscoCode: '2431', minSalary: 50000, medianSalary: 76000, maxSalary: 125000 },
      { title: 'Pazar Yeri (Marketplace) Büyüme Uzmanı', iscoCode: '2431', minSalary: 45000, medianSalary: 68000, maxSalary: 112000 },
      { title: 'CRM ve Müşteri Sadakat Stratejisti', iscoCode: '2431', minSalary: 52000, medianSalary: 78000, maxSalary: 128000 },
      { title: 'Dönüşüm Oranı Optimizasyonu (CRO) Uzmanı', iscoCode: '2431', minSalary: 54000, medianSalary: 82000, maxSalary: 135000 },
      { title: 'Perakende Fiyatlandırma ve Talep Analisti', iscoCode: '2412', minSalary: 55000, medianSalary: 84000, maxSalary: 136000 },
      { title: 'E-İhracat ve Sınır Ötesi Ticaret Uzmanı', iscoCode: '2431', minSalary: 56000, medianSalary: 85000, maxSalary: 142000 },
      { title: 'Dijital Ürün Büyüme Yöneticisi (Growth PM)', iscoCode: '2421', minSalary: 72000, medianSalary: 108000, maxSalary: 178000 },
      { title: 'Omnichannel Perakende Sistem Uzmanı', iscoCode: '2511', minSalary: 58000, medianSalary: 86000, maxSalary: 140000 },
      { title: 'Performans Pazarlama ve ROAS Analisti', iscoCode: '2431', minSalary: 48000, medianSalary: 72000, maxSalary: 118000 },
      { title: 'Fulfillment ve Son Kilometre Lojistik Planlamacısı', iscoCode: '2141', minSalary: 48000, medianSalary: 71000, maxSalary: 115000 },
      { title: 'ERP ve E-Ticaret Entegrasyon Danışmanı', iscoCode: '2511', minSalary: 65000, medianSalary: 98000, maxSalary: 160000 },
      { title: 'Müşteri Deneyimi (CX) Analitiği Uzmanı', iscoCode: '2421', minSalary: 50000, medianSalary: 75000, maxSalary: 122000 },
    ],
  },
  {
    slug: 'dijital-oyun-tasarimi',
    name: 'Dijital Oyun Tasarımı',
    faculty: 'Tasarım ve İletişim',
    priorityScore: 90,
    jobs: [
      { title: 'Oyun Tasarımcısı (Game Designer)', iscoCode: '2166', minSalary: 52000, medianSalary: 80000, maxSalary: 135000 },
      { title: 'Unity Oyun Geliştiricisi', iscoCode: '2512', minSalary: 58000, medianSalary: 88000, maxSalary: 148000 },
      { title: 'Unreal Engine Geliştiricisi', iscoCode: '2512', minSalary: 64000, medianSalary: 96000, maxSalary: 162000 },
      { title: 'Bölüm ve Seviye Tasarımcısı (Level Designer)', iscoCode: '2166', minSalary: 48000, medianSalary: 74000, maxSalary: 122000 },
      { title: 'Oyun Ekonomisi ve Monetizasyon Tasarımcısı', iscoCode: '2412', minSalary: 62000, medianSalary: 94000, maxSalary: 158000 },
      { title: '3D Karakter ve Çevre Sanatçısı (Game Artist)', iscoCode: '2166', minSalary: 50000, medianSalary: 76000, maxSalary: 128000 },
      { title: 'Teknik Sanatçı (Technical Artist)', iscoCode: '2166', minSalary: 65000, medianSalary: 98000, maxSalary: 165000 },
      { title: 'Oyun Ses ve Müzik Tasarımcısı (Game Audio)', iscoCode: '2652', minSalary: 45000, medianSalary: 68000, maxSalary: 112000 },
      { title: 'Oyun Kalite Güvence ve Test Uzmanı (Game QA)', iscoCode: '2519', minSalary: 38000, medianSalary: 56000, maxSalary: 92000 },
      { title: 'LiveOps ve Mobil Oyun Ürün Yöneticisi', iscoCode: '2421', minSalary: 68000, medianSalary: 104000, maxSalary: 175000 },
      { title: 'Anlatı ve Senaryo Tasarımcısı (Narrative Designer)', iscoCode: '2641', minSalary: 46000, medianSalary: 70000, maxSalary: 116000 },
      { title: 'Oyun Animatörü ve Rigging Uzmanı', iscoCode: '2166', minSalary: 52000, medianSalary: 78000, maxSalary: 130000 },
    ],
  },
  {
    slug: 'lojistik-yonetimi',
    name: 'Lojistik Yönetimi',
    faculty: 'Lojistik ve Ulaştırma',
    priorityScore: 88,
    jobs: [
      { title: 'Uluslararası Taşımacılık ve Freight Forwarder Uzmanı', iscoCode: '2421', minSalary: 46000, medianSalary: 68000, maxSalary: 110000 },
      { title: 'Denizyolu ve Konteyner Operasyon Sorumlusu', iscoCode: '2421', minSalary: 48000, medianSalary: 72000, maxSalary: 118000 },
      { title: 'Gümrük Mevzuatı ve Dış Ticaret Uzmanı', iscoCode: '2422', minSalary: 50000, medianSalary: 74000, maxSalary: 122000 },
      { title: 'Soğuk Zincir Lojistik Yöneticisi', iscoCode: '1324', minSalary: 58000, medianSalary: 88000, maxSalary: 145000 },
      { title: 'Depo Yönetim Sistemi (WMS) ve Stok Analisti', iscoCode: '2141', minSalary: 46000, medianSalary: 69000, maxSalary: 112000 },
      { title: 'Filo ve Rota Optimizasyon Uzmanı', iscoCode: '2141', minSalary: 48000, medianSalary: 72000, maxSalary: 118000 },
      { title: 'Liman İşletme ve Terminal Planlama Uzmanı', iscoCode: '1324', minSalary: 56000, medianSalary: 84000, maxSalary: 138000 },
      { title: 'Havayolu Kargo Operasyon Uzmanı', iscoCode: '2421', minSalary: 52000, medianSalary: 78000, maxSalary: 126000 },
      { title: 'Tedarik Zinciri Risk ve Sürdürülebilirlik Uzmanı', iscoCode: '2421', minSalary: 55000, medianSalary: 82000, maxSalary: 134000 },
      { title: 'Satın Alma ve Tedarikçi Geliştirme Mühendisi', iscoCode: '2141', minSalary: 54000, medianSalary: 80000, maxSalary: 130000 },
      { title: 'Intermodal Taşımacılık Planlama Uzmanı', iscoCode: '2421', minSalary: 50000, medianSalary: 74000, maxSalary: 120000 },
      { title: 'Lojistik Maliyet Kontrol ve Faturalama Uzmanı', iscoCode: '2411', minSalary: 44000, medianSalary: 65000, maxSalary: 105000 },
    ],
  },
  {
    slug: 'biyomedikal-muhendisligi',
    name: 'Biyomedikal Mühendisliği',
    faculty: 'Mühendislik ve Sağlık Bilimleri',
    priorityScore: 86,
    jobs: [
      { title: 'Tıbbi Cihaz Ar-Ge ve Tasarım Mühendisi', iscoCode: '2149', minSalary: 56000, medianSalary: 84000, maxSalary: 138000 },
      { title: 'Klinik Mühendislik ve Hastane Cihaz Sorumlusu', iscoCode: '2149', minSalary: 48000, medianSalary: 72000, maxSalary: 118000 },
      { title: 'Medikal Cihaz Regülasyon ve MDR Uzmanı', iscoCode: '2149', minSalary: 58000, medianSalary: 88000, maxSalary: 145000 },
      { title: 'Tıbbi Görüntüleme Sistemleri Servis Mühendisi', iscoCode: '2151', minSalary: 54000, medianSalary: 82000, maxSalary: 136000 },
      { title: 'Biyomalzeme ve İmplant Geliştirme Mühendisi', iscoCode: '2145', minSalary: 55000, medianSalary: 83000, maxSalary: 134000 },
      { title: 'Sağlık Teknolojileri Kalite Güvence (ISO 13485) Uzmanı', iscoCode: '2141', minSalary: 52000, medianSalary: 78000, maxSalary: 128000 },
      { title: 'Biyoinformatik ve Genomik Veri Mühendisi', iscoCode: '2511', minSalary: 64000, medianSalary: 96000, maxSalary: 158000 },
      { title: 'Medikal Cihaz Klinik Uygulama Uzmanı', iscoCode: '2269', minSalary: 50000, medianSalary: 75000, maxSalary: 122000 },
      { title: 'Protez ve Biyonik Sistemler Mühendisi', iscoCode: '2149', minSalary: 54000, medianSalary: 81000, maxSalary: 132000 },
      { title: 'Laboratuvar Otomasyon ve Kalibrasyon Mühendisi', iscoCode: '2151', minSalary: 48000, medianSalary: 72000, maxSalary: 116000 },
    ],
  },
  {
    slug: 'saglik-yonetimi',
    name: 'Sağlık Yönetimi',
    faculty: 'Sağlık Bilimleri',
    priorityScore: 84,
    jobs: [
      { title: 'Özel Hastane Operasyon ve İdari İşler Müdürü', iscoCode: '1342', minSalary: 58000, medianSalary: 88000, maxSalary: 146000 },
      { title: 'Sağlık Turizmi Koordinatörü', iscoCode: '2432', minSalary: 48000, medianSalary: 74000, maxSalary: 124000 },
      { title: 'Hastane Kalite, Akreditasyon (JCI) ve Hasta Güvenliği Uzmanı', iscoCode: '2421', minSalary: 46000, medianSalary: 69000, maxSalary: 112000 },
      { title: 'SGK Faturalama ve SUT Mevzuat Uzmanı', iscoCode: '2411', minSalary: 42000, medianSalary: 62000, maxSalary: 98000 },
      { title: 'Sağlık Sigortaları Provizyon ve Hasar Analisti', iscoCode: '2412', minSalary: 44000, medianSalary: 66000, maxSalary: 106000 },
      { title: 'Klinik Araştırmalar Proje Koordinatörü (CRA)', iscoCode: '2269', minSalary: 54000, medianSalary: 82000, maxSalary: 134000 },
      { title: 'İlaç Pazara Erişim (Market Access) Uzmanı', iscoCode: '2433', minSalary: 64000, medianSalary: 96000, maxSalary: 158000 },
      { title: 'Hasta Deneyimi ve Çağrı Merkezi Yöneticisi', iscoCode: '1342', minSalary: 45000, medianSalary: 68000, maxSalary: 110000 },
      { title: 'HBYS (Hastane Bilgi Yönetim Sistemi) Uygulama Uzmanı', iscoCode: '2511', minSalary: 50000, medianSalary: 75000, maxSalary: 120000 },
      { title: 'Tıbbi Tedarik ve Eczane Stok Planlama Uzmanı', iscoCode: '2421', minSalary: 44000, medianSalary: 66000, maxSalary: 108000 },
    ],
  },
];

export interface SelectedFallbackResult {
  departments: Array<{
    name: string;
    slug: string;
    faculty: string;
    votes: number;
    subscribersCount: number;
    professions: string[];
  }>;
  jobs: Array<{
    jobTitle: string;
    jobSlug: string;
    iscoCode: string;
    estimatedMinSalary: number;
    estimatedMedianSalary: number;
    estimatedMaxSalary: number;
    departmentName: string;
    departmentSlug: string;
    faculty: string;
  }>;
}

export function selectFallbackDepartmentTargets(
  existingSlugs: Set<string>,
  existingCleanTitles: Set<string>,
  votesMap: Map<string, number>,
  subsMap: Map<string, number>,
  options?: { forceMajorSlug?: string; minTarget?: number; maxTarget?: number }
): SelectedFallbackResult {
  const minTarget = options?.minTarget ?? 10;
  const maxTarget = options?.maxTarget ?? 20;

  const sortedPool = [...YOK_FALLBACK_DEPARTMENTS].sort((a, b) => {
    const votesDiff = (votesMap.get(b.slug) || 0) - (votesMap.get(a.slug) || 0);
    if (votesDiff !== 0) return votesDiff;
    const subsDiff = (subsMap.get(b.slug) || 0) - (subsMap.get(a.slug) || 0);
    if (subsDiff !== 0) return subsDiff;
    return b.priorityScore - a.priorityScore;
  });

  const departments: SelectedFallbackResult['departments'] = [];
  const jobs: SelectedFallbackResult['jobs'] = [];

  const collectDept = (dept: FallbackDepartment) => {
    const deptJobs: string[] = [];
    for (const j of dept.jobs) {
      if (jobs.length >= maxTarget) break;
      const slug = slugifyTurkish(j.title);
      const clean = cleanTitleForDeduplication(j.title);
      if (existingSlugs.has(slug) || existingCleanTitles.has(clean)) continue;
      if (jobs.some((existing) => existing.jobSlug === slug)) continue;

      jobs.push({
        jobTitle: j.title,
        jobSlug: slug,
        iscoCode: j.iscoCode,
        estimatedMinSalary: j.minSalary,
        estimatedMedianSalary: j.medianSalary,
        estimatedMaxSalary: j.maxSalary,
        departmentName: dept.name,
        departmentSlug: dept.slug,
        faculty: dept.faculty,
      });
      deptJobs.push(j.title);
    }

    if (deptJobs.length > 0) {
      departments.push({
        name: dept.name,
        slug: dept.slug,
        faculty: dept.faculty,
        votes: votesMap.get(dept.slug) || 0,
        subscribersCount: subsMap.get(dept.slug) || 0,
        professions: deptJobs,
      });
    }
  };

  if (options?.forceMajorSlug) {
    const forced = sortedPool.find((d) => d.slug === options.forceMajorSlug);
    if (forced) collectDept(forced);
  }

  for (const dept of sortedPool) {
    if (jobs.length >= minTarget) break;
    if (departments.some((d) => d.slug === dept.slug)) continue;
    collectDept(dept);
  }

  return { departments, jobs };
}
