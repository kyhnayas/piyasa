/**
 * Detaylı Mesleki Görev Tanımları, Teknolojiler, Günlük Rutinler,
 * Yasal İmza Yetkileri, Meslek Odası Kayıtları ve Özgün Mülakat Soruları Sözlüğü
 */

import { normalizeTurkish } from '@/lib/turkish-normalize';

export interface InterviewQuestion {
  question: string;
  category: 'Teknik / Mesleki' | 'Davranışsal / İK' | 'Vaka & Kriz Çözümü';
  tip: string;
}

export interface LegalRequirement {
  isRegulated: boolean;
  lawName?: string;
  chamber?: string;
  requiredDegree: string;
  licenseOrRegistry?: string;
  summaryText: string;
}

export interface DetailedRoleInfo {
  tasks: string[];
  toolsAndTech: string[];
  dailyRoutine: string;
  education: string[];
  skills: string[];
  certifications: { name: string; issuer: string }[];
  legalRequirement?: LegalRequirement;
  interviewQuestions?: InterviewQuestion[];
}

export type DetailedRoleInfoWithQuestions = DetailedRoleInfo & {
  interviewQuestions: InterviewQuestion[];
};

export const DETAILED_PROFESSION_PROFILES: Record<string, DetailedRoleInfo> = {
  // =========================================================================
  // 1. MAKİNE MÜHENDİSLİĞİ
  // =========================================================================
  'makine-muhendisi': {
    tasks: [
      'Mekanik sistemlerin, parçaların ve makinelerin 3 boyutlu bilgisayar destekli tasarımlarını (CAD) yapmak ve imalat çizimlerini hazırlamak.',
      'Sonlu Elemanlar Analizi (FEA) ve Hesaplamalı Akışkanlar Dinamiği (CFD) ile statik gerilme, yorulma, titreşim ve ısı transferi simülasyonları yürütmek.',
      'Talaşlı imalat, döküm, sac şekillendirme ve kaynak süreçleri için teknik imalat toleranslarını (GD&T) belirlemek.',
      'Üretim hattında prototip testlerini denetlemek, kalite sapmalarını tespit edip tasarım iyileştirmelerini gerçekleştirmek.',
      'Makinelerin montaj talimatlarını, bakım prosedürlerini ve CE/TSE uygunluk teknik dosyalarını hazırlamak.'
    ],
    toolsAndTech: ['SolidWorks / CATIA / Siemens NX', 'ANSYS Mechanical / Fluent', 'AutoCAD', 'SAP Üretim Modülü (PP)', '3D Ölçüm & CMM', 'HyperMesh'],
    dailyRoutine: 'Güne CAD model revizyonları ve ANSYS gerilme/akışkanlar analizlerinin incelenmesiyle başlar; öğleden sonra talaşlı imalat ve prototip montaj hattında ölçüm ve tolerans kontrolleri yapar, tedarikçi teknik şartname toplantılarını koordine eder.',
    education: ['Makine Mühendisliği (Lisans)', 'Mekatronik Mühendisliği', 'İmalat Mühendisliği'],
    skills: ['3D CAD Modelleme', 'Sonlu Elemanlar Analizi (FEA)', 'Mukavemet & Malzeme Bilgisi', 'İmalat Yöntemleri & Kalıpçılık', 'Geometrik Boyutlandırma ve Toleranslandırma (GD&T)'],
    certifications: [
      { name: 'TMMOB MMO Serbest Müşavir Mühendis (SMM) Belgesi', issuer: 'TMMOB Makine Mühendisleri Odası' },
      { name: 'CSWP (Certified SolidWorks Professional)', issuer: 'Dassault Systèmes' },
      { name: 'ANSYS FEA Specialist Akreditasyonu', issuer: 'ANSYS' }
    ],
    legalRequirement: {
      isRegulated: true,
      lawName: '3458 Sayılı Mühendislik ve Mimarlık Hakkında Kanun',
      chamber: 'TMMOB Makine Mühendisleri Odası (MMO)',
      requiredDegree: 'YÖK Onaylı 4 Yıllık Makine Mühendisliği Lisans Diploması',
      licenseOrRegistry: 'MMO Sicil Kaydı & SMM İmza Yetkisi',
      summaryText: 'Türkiye Cumhuriyeti kanunlarına göre makine mühendisi unvanı kullanmak ve mekanik tesisat, şantiye şefliği, asansör periyodik kontrolü veya proje imza yetkisine sahip olmak için Makine Mühendisliği lisans diploması ve TMMOB Makine Mühendisleri Odası (MMO) kaydı zorunludur.'
    },
    interviewQuestions: [
      {
        question: 'Tasarladığınız mekanik bir parçada ANSYS FEA analizinde kritik gerilme yoğunlaşması (stress concentration) çıkarsa nasıl bir optimizasyon yolu izlersiniz?',
        category: 'Teknik / Mesleki',
        tip: 'Radyus büyütme, çentik etkisini giderme, yerel et kalınlığı optimizasyonu, malzeme akma sınırı kontrolü ve mesh yakınsama (convergence) testlerini somut bir örnekle açıklayın.'
      },
      {
        question: 'Talaşlı imalatta veya sac şekillendirmede parçanın tolerans zinciri (GD&T) sapması durumunda üretim operatörü ve kalite birimiyle süreci nasıl çözersiniz?',
        category: 'Vaka & Kriz Çözümü',
        tip: 'CMM 3D koordinat ölçüm raporu analizi, fikstür aşınması, kesici takım aşınması ve ISO 2768/ISO 1101 standartlarına referans vererek tolerans zinciri hesaplamasını anlatın.'
      },
      {
        question: 'Şantiye veya fabrika sahasında acil teslimat baskısı altında iş güvenliği (İSG) standartlarıyla üretim temposu çeliştiğinde tavrınız ne olur?',
        category: 'Davranışsal / İK',
        tip: '6331 sayılı İSG Kanunu ve mühendislik etik sorumluluğunuzu temel alarak, durdurma yetkisi ve önleyici alternatif çözümleri dengeleyin.'
      }
    ]
  },

  // =========================================================================
  // 2. İNŞAAT MÜHENDİSLİĞİ
  // =========================================================================
  'insaat-muhendisi': {
    tasks: [
      'Betonarme, çelik ve prefabrik yapıların Türkiye Bina Deprem Yönetmeliği (TBDY-2018) standartlarına göre statik hesap ve analizlerini yapmak.',
      'Şantiye sahasında demir donatı, kalıp, beton dökümü ve kırım dayanım testlerinin projeye uygunluğunu denetlemek.',
      'Zemin etüt raporlarını inceleyerek geoteknik hesaplamalar (kazık, radye temel, istinat duvarı) gerçekleştirmek.',
      'Hakediş, metraj, pursantaj ve kesin hesap tablolarını hazırlayarak alt yüklenici ve idare süreçlerini yönetmek.',
      'İş güvenliği ve yapı denetim mevzuatına tam uyum sağlayarak resmi şantiye kayıtlarını tutmak.'
    ],
    toolsAndTech: ['ideCAD / Sta4CAD / SAP2000', 'AutoCAD / Revit (BIM)', 'ETABS & SAFE', 'MS Project / Primavera P6', 'Microsoft Excel (Metraj)'],
    dailyRoutine: 'Sabah erken saatlerde şantiye saha turu (demir donatı ve kalıp kontrolleri), beton döküm denetimi ve karot numuneleri takibi; öğleden sonra statik hesap modellerinin (ideCAD/sta4cad) revizyonu ve yapı denetim heyetiyle koordinasyon.',
    education: ['İnşaat Mühendisliği (Lisans)'],
    skills: ['Deprem Dayanıklı Yapı Tasarımı', 'Statik & Dinamik Analiz', 'Şantiye Yönetimi & Metraj', 'Geoteknik & Zemin Mekaniği', 'Hakediş & Sözleşme Yönetimi'],
    certifications: [
      { name: 'TMMOB İMO Serbest İnşaat Mühendisi (SIM) Tescil Belgesi', issuer: 'TMMOB İnşaat Mühendisleri Odası' },
      { name: 'Şantiye Şefliği Yetki Belgesi', issuer: 'Çevre, Şehircilik ve İklim Değişikliği Bakanlığı' },
      { name: 'Yapı Denetim Denetçi Belgesi', issuer: 'Yapı Denetim Komisyonu' }
    ],
    legalRequirement: {
      isRegulated: true,
      lawName: '3458 Sayılı Mühendislik ve Mimarlık Hakkında Kanun & 4708 Sayılı Yapı Denetimi Hakkında Kanun',
      chamber: 'TMMOB İnşaat Mühendisleri Odası (İMO)',
      requiredDegree: 'YÖK Onaylı 4 Yıllık İnşaat Mühendisliği Lisans Diploması',
      licenseOrRegistry: 'İMO Sicil Kaydı & Statik Proje / Şantiye Şefliği İmza Yetkisi',
      summaryText: 'Statik proje hazırlama, ruhsat imza yetkisi, fenni mesuliyet ve şantiye şefliği üstlenebilmek için İnşaat Mühendisliği lisans diploması ve TMMOB İnşaat Mühendisleri Odası (İMO) kaydı yasal şarttır.'
    },
    interviewQuestions: [
      {
        question: 'TBDY-2018 kapsamında zemin etüt raporunda sıvılaşma riski tespit edilen yüksek katlı bir konut projesinde temel sistemini nasıl tasarlarsınız?',
        category: 'Teknik / Mesleki',
        tip: 'Zemin iyileştirme metotları (jet-grouting, derin karıştırma), fore kazık tasarımı, radye temel kalınlığı ve üst yapı-temel ortak rijitlik modellemesini etraflıca aktarın.'
      },
      {
        question: 'Şantiyede dökülen taze betonda 28 günlük kırım basınç dayanımı sonuçları proje sınıfının (örneğin C30/37) altında kalırsa uygulayacağınız resmi prosedür nedir?',
        category: 'Vaka & Kriz Çözümü',
        tip: 'Karot alımı (TS EN 12504-1), tahribatsız testler (Schmidt çekici, ultrasonik), yapı denetim ve idareye resmi bildirim, statik güçlendirme hesabı ve 4708 sayılı Kanun sorumluluklarını belirtin.'
      },
      {
        question: 'Taşeron ekiplerin metraj ve pursantaj hakediş talepleriyle sahadaki fiili ilerleme uyuşmadığında krizi nasıl yönetirsiniz?',
        category: 'Davranışsal / İK',
        tip: 'Ataşman kayıtları, şantiye günlük defteri, sözleşme birim fiyatları ve objektif ölçüm verileriyle adil dengeyi kurduğunuzu örnekleyin.'
      }
    ]
  },

  // =========================================================================
  // 3. ELEKTRİK-ELEKTRONİK MÜHENDİSLİĞİ
  // =========================================================================
  'elektrik-elektronik-muhendisi': {
    tasks: [
      'Alçak Gerilim (AG) ve Yüksek Gerilim (YG) dağıtım panoları, trafo merkezleri ve kompanzasyon sistemlerini projelendirmek.',
      'Fabrika ve tesislerde PLC (Siemens S7-1200/1500), SCADA ve otomasyon panolarının yazılım ve donanım entegrasyonunu sağlamak.',
      'Gömülü sistemler için mikrodenetleyici (ARM, STM32, ESP32) devre kartı (PCB) tasarımı ve C/C++ firmware kodlaması yapmak.',
      'Endüstriyel tesislerin topraklama, paratoner ve aydınlatma hesaplarını EMO standartlarına göre gerçekleştirmek.',
      'Elektriksel güvenlik, harmonik ölçümleri ve periyodik trafo işletme sorumluluğu denetimlerini yürütmek.'
    ],
    toolsAndTech: ['Altium Designer / KiCAD', 'EPLAN Electric P8 / AutoCAD Electrical', 'TIA Portal (Siemens PLC)', 'MATLAB / Simulink', 'Fluke Ölçüm Cihazları'],
    dailyRoutine: 'Sabah trafo ve kompanzasyon pano verilerinin analizi, EPLAN üzerinde tek hat şemalarının güncellenmesi; öğleden sonra otomasyon sahasında PLC kod devreye alma veya PCB tasarım prototip testleri.',
    education: ['Elektrik-Elektronik Mühendisliği (Lisans)', 'Elektrik Mühendisliği'],
    skills: ['AG / YG Tesisatı & Trafo İşletmesi', 'PLC & SCADA Otomasyonu', 'PCB Tasarımı & Donanım Geliştirme', 'Kompanzasyon & Harmonik Filtreleme', 'Gömülü Yazılım (C/C++)'],
    certifications: [
      { name: 'TMMOB EMO SMM (1 kV Altı ve 1 kV Üstü Tesisler) Belgesi', issuer: 'TMMOB Elektrik Mühendisleri Odası' },
      { name: 'YG Tesislerinde İşletme Sorumluluğu Belgesi', issuer: 'TMMOB EMO' },
      { name: 'Siemens Certified PLC Developer', issuer: 'Siemens SITRAIN' }
    ],
    legalRequirement: {
      isRegulated: true,
      lawName: '3458 Sayılı Mühendislik ve Mimarlık Kanunu & Elektrik Kuvvetli Akım Tesisleri Yönetmeliği',
      chamber: 'TMMOB Elektrik Mühendisleri Odası (EMO)',
      requiredDegree: 'YÖK Onaylı 4 Yıllık Elektrik veya Elektrik-Elektronik Mühendisliği Lisans Diploması',
      licenseOrRegistry: 'EMO Sicil Kaydı & 1kV Altı / 1kV Üstü SMM ve Trafo İşletme Sorumluluğu',
      summaryText: 'Elektrik projelerine imza atabilmek, şantiye veya fabrika yüksek gerilim trafo işletme sorumluluğunu üstlenebilmek için Elektrik / Elektrik-Elektronik Mühendisliği lisans diploması ve EMO tescili zorunludur.'
    },
    interviewQuestions: [
      {
        question: 'Büyük ölçekli bir endüstriyel tesiste reaktif güç cezası (indüktif/kapasitif) riski doğduğunda ve hatta yüksek harmonikler varken kompanzasyon panosunu nasıl projelendirirsiniz?',
        category: 'Teknik / Mesleki',
        tip: 'Tristörlü dinamik kompanzasyon, pasif/aktif harmonik filtre seçimi, harmonik analizör ölçümleri ve rezonans riskini önleme adımlarını anlatın.'
      },
      {
        question: 'Endüstriyel bir otomasyon hattında haberleşme (Profinet/Modbus) kopması nedeniyle hat durursa kök nedeni aramak için hangi adımları izlersiniz?',
        category: 'Vaka & Kriz Çözümü',
        tip: 'Topraklama ve kablo ekranlama kontrolleri, ağ switch teşhis logları, IP/çakışma kontrolü ve PLC tampon bellek analizi süreçlerini aktarın.'
      }
    ]
  },

  // =========================================================================
  // 4. ŞİRKET / KURUMSAL AVUKAT
  // =========================================================================
  'kurumsal-avukat': {
    tasks: [
      'Şirketin yerli ve yabancı ticari sözleşmelerini (tedarik, distribütörlük, lisans, ortaklık, gizlilik) hazırlamak ve müzakere etmek.',
      'Türk Ticaret Kanunu çerçevesinde genel kurul, yönetim kurulu kararları ve sermaye artırımı gibi kurumsal işlemleri yürütmek.',
      'İş Kanunu uyarınca personel fesih süreçleri, iş sözleşmeleri ve işçi-işveren uyuşmazlıklarında hukuki riskleri minimize etmek.',
      'KVKK ve sektörel düzenleyici kurumlar (BDDK, SPK, Rekabet Kurumu) nezdinde uyum denetimlerini koordine etmek.',
      'Şirket aleyhine açılan davalarda ve icra takiplerinde savunma stratejilerini belirleyip duruşmalara katılmak.'
    ],
    toolsAndTech: ['UYAP Avukat Portalı', 'Lexpera / Kazancı İçtihat Programları', 'Kurumsal Sözleşme Yönetim Sistemleri (CLM)', 'İcra Takip Programları', 'Microsoft Office & Teams'],
    dailyRoutine: 'Sabah UYAP duruşma ve arabuluculuk takipleri; gün içinde ticari sözleşme maddelerinin müzakeresi, departmanlardan gelen hukuki risk sorularının mütalaalandırılması ve yönetim kurulu kararlarının tescil hazırlığı.',
    education: ['Hukuk Fakültesi (Lisans)', '1 Yıllık Yasal Avukatlık Stajı'],
    skills: ['Ticaret & Şirketler Hukuku', 'Sözleşme Müzakeresi & Taslağı', 'İş Hukuku & Arabuluculuk', 'Hukuki Risk Analizi & Mütalaa', 'KVKK & Regülasyon Uyumu'],
    certifications: [
      { name: 'Avukatlık Ruhsatnamesi', issuer: 'Türkiye Barolar Birliği (TBB)' },
      { name: 'Arabuluculuk Sicil Kaydı', issuer: 'Adalet Bakanlığı Arabuluculuk Daire Başkanlığı' },
      { name: 'TOEFL / ILEC Hukuk İngilizcesi Belgesi', issuer: 'Cambridge / ETS' }
    ],
    legalRequirement: {
      isRegulated: true,
      lawName: '1136 Sayılı Avukatlık Kanunu',
      chamber: 'Türkiye Barolar Birliği & İlgili İl Barosu',
      requiredDegree: 'Hukuk Fakültesi Lisans Diploması',
      licenseOrRegistry: '1 Yıllık Yasal Avukatlık Stajı + Baro Ruhsatnamesi',
      summaryText: 'Mahkemelerde ve resmi mercilerde şirket temsili yapmak, dava ve icra takipleri yürütmek için Hukuk Fakültesi mezuniyeti, 1 yıllık yasal staj ve Baro levhasına kayıtlı olmak kanuni zorunluluktur.'
    },
    interviewQuestions: [
      {
        question: 'Uluslararası bir tedarik sözleşmesinde karşı taraf sorumluluğu tamamen hariç tutan (Limitation of Liability) bir madde dayatırsa şirket menfaatini nasıl korursunuz?',
        category: 'Teknik / Mesleki',
        tip: 'Dolaylı zararların hariç tutulması, sözleşme bedeliyle tavan (cap) koyma, Türk Borçlar Kanunu md. 115 (ağır kusurdan sorumsuzluk yasağı) emredici hükümlerini vurgulayın.'
      },
      {
        question: 'İş Kanunu md. 18 ve 25 kapsamında performans düşüklüğü gerekçesiyle iş akdi feshedilecek üst düzey bir çalışan için dava riskini nasıl minimize edersiniz?',
        category: 'Vaka & Kriz Çözümü',
        tip: 'Yazılı savunma talebi, performans kriterlerinin objektifliği, ikale (anlaşmalı fesih) müzakeresi ve arabuluculuk tutanağı güvencesini detaylandırın.'
      }
    ]
  },

  // =========================================================================
  // 5. SERBEST MUHASEBECİ MALİ MÜŞAVİR (SMMM)
  // =========================================================================
  'mali-musavir': {
    tasks: [
      'Şirketlerin genel muhasebe kayıtlarını Tek Düzen Hesap Planı, VUK ve TMS/TFRS standartlarına uygun olarak tutmak.',
      'KDV, Muhtasar, Geçici Vergi ve Kurumlar Vergisi beyannamelerini hazırlayarak GİB sistemine yasal süresinde onaylamak.',
      'E-Fatura, e-Arşiv, e-İrsaliye ve e-Defter süreçlerini denetlemek ve yasal beratlarını zamanında almak.',
      'Bordro, SGK bildirgeleri, kıdem-ihbar tazminatları ve istihdam teşviklerini hatasız hesaplamak.',
      'Dönem sonu envanter ve bilanço kapanışlarını yaparak gelir tablosu ve finansal analiz raporları sunmak.'
    ],
    toolsAndTech: ['Luca / Zirve / Logo / Mikro Muhasebe', 'GİB İnternet Vergi Dairesi', 'SGK E-Bildirge', 'ERP Finans Modülleri (SAP FI)', 'İleri Düzey Excel'],
    dailyRoutine: 'E-Fatura ve banka ekstrelerinin Luca/Zirve sistemine entegrasyonu, vergi beyanname kontrolleri (KDV/Muhtasar/Geçici Vergi), SGK bildirgeleri ve şirket yöneticilerine nakit akış/mizan danışmanlığı.',
    education: ['İşletme (Lisans)', 'İktisat (Lisans)', 'Maliye', 'Muhasebe ve Finans Yönetimi'],
    skills: ['Vergi Mevzuatı (VUK, KDV, KVK)', 'Tekdüzen Hesap Planı', 'Mali Tablolar Analizi & Mizan', 'SGK Mevzuatı & Teşvikler', 'Denetim & Bilanço Çıkarma'],
    certifications: [
      { name: 'SMMM Ruhsatnamesi', issuer: 'TÜRMOB' },
      { name: 'Bağımsız Denetçi Belgesi', issuer: 'Kamu Gözetimi Kurumu (KGK)' }
    ],
    legalRequirement: {
      isRegulated: true,
      lawName: '3568 Sayılı Serbest Muhasebeci Mali Müşavirlik ve Yeminli Mali Müşavirlik Kanunu',
      chamber: 'TÜRMOB & İlgili SMMM Odası',
      requiredDegree: 'İktisadi ve İdari Bilimler / Hukuk Lisans Diploması',
      licenseOrRegistry: 'TÜRMOB Staja Giriş Sınavı + 3 Yıl Staj + SMMM Yeterlilik Sınavı & Ruhsatı',
      summaryText: 'Mali müşavirlik unvanı kullanmak, resmi vergi beyannamelerini imzalamak ve şirket defterlerini yasal olarak tasdik edebilmek için 3568 sayılı Kanun kapsamında TÜRMOB SMMM Ruhsatı şarttır.'
    },
    interviewQuestions: [
      {
        question: 'Vergi dairesinden mükellefe / şirkete SMİYB (Naylon Fatura / Sahte Belge) kullanım şüphesiyle izahat yazısı geldiğinde hangi adımları atarsınız?',
        category: 'Vaka & Kriz Çözümü',
        tip: 'Özel esaslardan genel esaslara geçiş başvurusu, banka havale dekontları, fiili sevk irsaliyeleri, sözleşme ve kantar fişi gibi ispat belgelerini hazırlama prosedürünü anlatın.'
      },
      {
        question: 'Enflasyon muhasebesi (VUK Mükerrer 298/A) uygulamasında parasal olmayan kıymetlerin düzeltilmesi şirket bilançosunu ve vergi matrahını nasıl etkiler?',
        category: 'Teknik / Mesleki',
        tip: 'Stoklar, duran varlıklar ve özkaynak kalemlerinin düzeltme katsayılarıyla endekslenmesi, geçmiş yıl karları ve finansman gider kısıtlaması etkilerini açıklayın.'
      }
    ]
  },

  // =========================================================================
  // 6. UZMAN HEKİM / CERRAH
  // =========================================================================
  'uzman-hekim': {
    tasks: [
      'Poliklinik hastalarının klinik muayenesini yapmak, radyolojik ve biyokimyasal tetkikleri yorumlamak ve kesin tanı koymak.',
      'Cerrahi branşlarda ameliyatları gerçekleştirmek; dahili branşlarda farmakolojik tedavi protokollerini planlamak ve takip etmek.',
      'Yoğun bakım ve servis hastalarının vizitlerini yaparak kritik parametre değişikliklerine anında müdahale etmek.',
      'Acil servis konsültasyonlarını karşılamak ve kritik hastaların sevk/tedavi kararlarını yönetmek.',
      'Tıbbi literatürü ve kılavuzları takip ederek tedavileri kanıta dayalı tıp ilkeleriyle güncellemek.'
    ],
    toolsAndTech: ['Hastane Bilgi Yönetim Sistemi (HBYS)', 'PACS Radyoloji Görüntüleme', 'E-Reçete & E-Nabız', 'Branşa Özgü Medikal / Cerrahi Ekipmanlar'],
    dailyRoutine: '08:00 servis vizitleri ve yatan hasta değerlendirmeleri, gün boyu poliklinik muayeneleri veya cerrahi ameliyatlar, acil konsültasyon yanıtları ve epikriz raporlaması.',
    education: ['Tıp Fakültesi (6 Yıl Lisans)', 'Tıpta Uzmanlık Sınavı (TUS)', 'Uzmanlık Eğitimi (4-5 Yıl Asistanlık)'],
    skills: ['Klinik Karar Verme', 'Cerrahi / Girişimsel Beceriler', 'Hasta & Aile İletişimi', 'Acil Durum Yönetimi', 'Kanıta Dayalı Tıp'],
    certifications: [
      { name: 'Uzman Hekimlik Belgesi', issuer: 'Sağlık Bakanlığı' },
      { name: 'Branş Derneği Yeterlilik Belgesi (Board)', issuer: 'İlgili Uzmanlık Derneği' }
    ],
    legalRequirement: {
      isRegulated: true,
      lawName: '1219 Sayılı Tababet ve Şuabatı San\'atlarının Tarzı İcrasına Dair Kanun',
      chamber: 'Türk Tabipleri Birliği (TTB)',
      requiredDegree: '6 Yıllık Tıp Fakültesi Diploması + TUS İhtisası',
      licenseOrRegistry: 'Sağlık Bakanlığı Diploma ve Uzmanlık Tescili + TTB Kaydı',
      summaryText: 'Türkiye Cumhuriyeti sınırlarında hekimlik ve uzman hekimlik icra etmek, reçete yazmak ve cerrahi operasyon gerçekleştirmek için 1219 sayılı Kanun uyarınca Sağlık Bakanlığı onaylı Tıp diploması ve uzmanlık tescili zorunludur.'
    },
    interviewQuestions: [
      {
        question: 'Poliklinikte veya acilde tanı koymada zorlandığınız ve birden fazla branşı ilgilendiren atipik bir vaka ile karşılaştığınızda klinik yönetiminiz nasıl olur?',
        category: 'Vaka & Kriz Çözümü',
        tip: 'Konsültasyon protokolleri, kanıta dayalı kılavuzlar (UpToDate), ayırıcı tanı basamakları ve hasta güvenliğini önceleyen yaklaşımı özetleyin.'
      }
    ]
  },

  // =========================================================================
  // 7. DİŞ HEKİMİ
  // =========================================================================
  'dis-hekimi': {
    tasks: [
      'Ağız, diş ve çene dokularının klinik muayenesini ve panoramik/CBCT radyolojik değerlendirmesini yapmak.',
      'Konservatif ve endodontik tedavileri (kompozit dolgu, kanal tedavisi) gerçekleştirmek.',
      'Protez uygulamaları (zirkonyum kuron, porselen lamine, hareketli protez) için ölçü almak ve kapanış uyumlaması yapmak.',
      'Gömülü diş çekimleri ve implant cerrahisi gibi cerrahi operasyonları steril şartlarda uygulamak.',
      'Ağız hijyeni ve koruyucu diş hekimliği uygulamalarını hastalara aktarmak.'
    ],
    toolsAndTech: ['Dental Ünit & Mikromotor', 'Panoramik Röntgen & Dental Tomografi (CBCT)', 'Ağız İçi Tarayıcı (CAD/CAM)', 'Apex Locator & Döner Aletler'],
    dailyRoutine: 'Randevulu hasta seansları (kanal tedavisi, implant cerrahisi, protetik restorasyonlar), panoramik röntgen teşhisleri ve sterilizasyon protokollerinin denetimi.',
    education: ['Diş Hekimliği Fakültesi (5 Yıl Lisans)'],
    skills: ['Endodonti & Restoratif Tedavi', 'Dental Cerrahi & İmplantoloji', 'Protetik Diş Tedavisi', 'Ağız İçi Dijital Modelleme', 'Hasta İletişimi & Anksiyete Yönetimi'],
    certifications: [
      { name: 'Diş Hekimliği Ruhsatı', issuer: 'Sağlık Bakanlığı' },
      { name: 'Oda Sicil Kaydı', issuer: 'Türk Dişhekimleri Birliği (TDB)' }
    ],
    legalRequirement: {
      isRegulated: true,
      lawName: '1219 Sayılı Tababet Kanunu',
      chamber: 'Türk Dişhekimleri Birliği (TDB)',
      requiredDegree: '5 Yıllık Diş Hekimliği Fakültesi Lisans Diploması',
      licenseOrRegistry: 'Sağlık Bakanlığı Diploma Tescili & TDB Oda Kaydı',
      summaryText: 'Diş hekimliği muayenehanesi açmak veya kliniklerde diş tedavisi uygulamak için 5 yıllık Diş Hekimliği diploması, Sağlık Bakanlığı tescili ve TDB oda kaydı yasal zorunluluktur.'
    }
  },

  // =========================================================================
  // 8. ECZACI
  // =========================================================================
  'eczaci': {
    tasks: [
      'Reçeteli ve reçetesiz ilaçların hastaya doğru dozda, kullanım talimatlarıyla ve olası yan etkiler anlatılarak teslimini sağlamak.',
      'Hastaların kullandığı ilaçlar arasındaki etkileşimleri (ilaç-ilaç, ilaç-besin) kontrol ederek güvenli tedaviyi gözetmek.',
      'Eczane stoklarını, soğuk zincir ilaçlarını ve miat kontrollerini İlaç Takip Sistemi (İTS) üzerinden düzenli denetlemek.',
      'Majistral ilaç formüllerini laboratuvar ortamında hazırlamak ve kayıt altına almak.',
      'Kronik hastalıklarda (diyabet, hipertansiyon vb.) hasta danışmanlığı ve sağlık okuryazarlığı desteği vermek.'
    ],
    toolsAndTech: ['İlaç Takip Sistemi (İTS)', 'SGK Medula Eczane Sistemi', 'Eczane Otomasyon Yazılımları (RxMediaPharma / TEB)', 'Hassas Terazi & Laboratuvar Malzemeleri'],
    dailyRoutine: 'Sabah Medula ve İTS sistem kontrolleri, reçete girişleri ve provizyon onayları; gün boyu hasta danışmanlığı, soğuk zincir kontrolleri ve ecza deposu sipariş yönetimi.',
    education: ['Eczacılık Fakültesi (5 Yıl Lisans)'],
    skills: ['Farmakoloji & İlaç Etkileşimleri', 'Majistral İlaç Yapımı', 'İTS & Medula Sistemleri', 'Hasta Danışmanlığı & İletişim', 'Eczane İşletmeciliği'],
    certifications: [
      { name: 'Eczacılık Ruhsatnamesi', issuer: 'Sağlık Bakanlığı TİTCK' },
      { name: 'Oda Kayıt Belgesi', issuer: 'Türk Eczacıları Birliği (TEB)' }
    ],
    legalRequirement: {
      isRegulated: true,
      lawName: '6197 Sayılı Eczacılar ve Eczaneler Hakkında Kanun',
      chamber: 'Türk Eczacıları Birliği (TEB)',
      requiredDegree: '5 Yıllık Eczacılık Fakültesi Lisans Diploması',
      licenseOrRegistry: 'Sağlık Bakanlığı Diploma Tescili & Eczane Açma Ruhsatı',
      summaryText: 'Serbest eczane açabilmek veya hastane/ilaç sanayiinde mesul müdür eczacı olarak çalışabilmek için 6197 sayılı Kanun uyarınca Eczacılık Fakültesi diploması, 1 yıl yardımcı eczacılık ve TEB oda kaydı şarttır.'
    }
  },

  // =========================================================================
  // 9. MİMAR
  // =========================================================================
  'mimar': {
    tasks: [
      'Konut, ticari ve kamu binalarının imar mevzuatına ve işlevsel gereksinimlere uygun mimari konsept ve avan projelerini tasarlamak.',
      'Ruhsat ve uygulama projelerini hazırlamak, statik, mekanik ve elektrik mühendisleriyle koordinasyon sağlayarak çakışmaları (clash detection) gidermek.',
      'Belediye ve ilgili kamu kurumlarında imar durumu, ruhsat onayı ve yapı kullanım izni süreçlerini takip etmek.',
      'Saha şantiyelerinde tasarımın uygulamaya aktarılmasını denetlemek ve malzeme seçimlerini koordine etmek.'
    ],
    toolsAndTech: ['AutoCAD / Revit (BIM)', 'SketchUp / Rhino', 'Lumion / V-Ray / Enscape', 'Adobe Photoshop & InDesign'],
    dailyRoutine: 'Konsept tasarım eskizleri, Revit BIM modelleme ve çakışma analizleri, belediye imar müdürlüğü görüşmeleri ve şantiye malzeme kontrolleri.',
    education: ['Mimarlık (Lisans)'],
    skills: ['Mimari Tasarım & BIM', 'İmar Mevzuatı & Ruhsat Projeleri', '3D Görselleştirme & Render', 'Disiplinlerarası Koordinasyon', 'Malzeme & Detay Bilgisi'],
    certifications: [
      { name: 'TMMOB Mimarlar Odası Büro Tescil Belgesi (BTB)', issuer: 'TMMOB Mimarlar Odası' },
      { name: 'Autodesk Certified Professional: Revit for Architectural Design', issuer: 'Autodesk' }
    ],
    legalRequirement: {
      isRegulated: true,
      lawName: '3458 Sayılı Mühendislik ve Mimarlık Hakkında Kanun',
      chamber: 'TMMOB Mimarlar Odası',
      requiredDegree: '4 Yıllık Mimarlık Fakültesi Lisans Diploması',
      licenseOrRegistry: 'Mimarlar Odası Sicil Kaydı & Mimari Proje Müellifliği',
      summaryText: 'Mimari proje müellifliği yapmak, belediyelerden inşaat ruhsatı almak ve mimari imza yetkisini kullanabilmek için 3458 sayılı Kanun gereğince Mimarlık lisans diploması ve TMMOB Mimarlar Odası kaydı zorunludur.'
    }
  },

  // =========================================================================
  // 10. ENDÜSTRİ MÜHENDİSİ
  // =========================================================================
  'endustri-muhendisi': {
    tasks: [
      'Üretim ve hizmet süreçlerinde iş etüdü, zaman etüdü ve darboğaz (bottleneck) analizleri yaparak verimliliği artırmak.',
      'Yalın Üretim (Lean), 5S, Kaizen ve Altı Sigma metodolojilerini sahada uygulayarak fire ve israf oranlarını düşürmek.',
      'Tedarik zinciri, emniyet stoku ve hammadde ihtiyaç planlamasını (MRP / ERP) optimize etmek.',
      'Tesis yerleşimi, lojistik rotalama ve kapasite planlama simülasyon modellerini kurmak.',
      'Birim maliyet analizleri yaparak üst yönetime fizibilite ve yatırım geri dönüş süresi (ROI) raporları sunmak.'
    ],
    toolsAndTech: ['SAP / Oracle ERP', 'Arena / AnyLogic Simülasyon', 'Microsoft Power BI / Tableau', 'Minitab (İstatistik)', 'Python / SQL', 'JIRA'],
    dailyRoutine: 'Üretim göstergelerinin (OEE) analizi, hat dengeleme ve Kaizen toplantıları, tedarik zinciri stok simülasyonları ve kapasite planlama güncellemeleri.',
    education: ['Endüstri Mühendisliği (Lisans)', 'İşletme Mühendisliği', 'Sistem Mühendisliği'],
    skills: ['Yalın Üretim & Kaizen', 'Süreç Optimizasyonu & İş Etüdü', 'Tedarik Zinciri & Stok Yönetimi', 'Veri Analitiği (SQL/BI)', 'Proje Yönetimi'],
    certifications: [
      { name: 'Lean Six Sigma Green / Black Belt', issuer: 'IASSC / ASQ' },
      { name: 'PMP (Project Management Professional)', issuer: 'PMI' }
    ]
  },

  // =========================================================================
  // 11. BİLİŞİM & YAZILIM ROLLERİ
  // =========================================================================
  'yazilim-muhendisi': {
    tasks: [
      'Büyük ölçekli web ve arka uç (backend) servislerinin mimarisini (mikroservis, REST/GraphQL) tasarlamak ve geliştirmek.',
      'Yüksek eşzamanlılıklı (high-concurrency) veritabanı sorgularını, cache yapılarını (Redis) ve API entegrasyonlarını optimize etmek.',
      'Kod kalitesi, güvenlik açıkları ve performans standartları için düzenli Pull Request incelemeleri (Code Review) yürütmek.',
      'Sistem hatalarını, bellek sızıntılarını ve üretim ortamı çökmelerini izleme araçlarıyla (Sentry, Datadog) analiz edip gidermek.',
      'Birim testleri (Unit Test), entegrasyon testleri ve CI/CD otomasyon süreçlerini uygulayarak kesintisiz dağıtım sağlamak.'
    ],
    toolsAndTech: ['TypeScript / Node.js', 'Go / Java / Python', 'PostgreSQL / MongoDB', 'Docker & Kubernetes', 'Redis / Kafka', 'Git / GitHub CI/CD'],
    dailyRoutine: 'Daily Standup toplantısı, JIRA görevleri doğrultusunda mikroservis mimarisinde kod geliştirme, PR incelemeleri ve CI/CD deployment izleme.',
    education: ['Bilgisayar Mühendisliği', 'Yazılım Mühendisliği', 'Bilişim Sistemleri Mühendisliği', 'Yönetim Bilişim Sistemleri'],
    skills: ['Sistem Mimarisi', 'Algoritmalar & Veri Yapıları', 'Bulut Bilişim', 'Temiz Kod (Clean Code)', 'Dağıtık Sistemler'],
    certifications: [
      { name: 'AWS Certified Developer / Solutions Architect', issuer: 'Amazon Web Services' },
      { name: 'Professional Scrum Developer (PSD)', issuer: 'Scrum.org' }
    ],
    interviewQuestions: [
      {
        question: 'Üretim ortamında (Production) çalışan bir API servisinin p99 yanıt süresi aniden 200ms\'den 4 saniyeye fırladığında kök nedeni nasıl izole eder ve sistemi kurtarırsınız?',
        category: 'Vaka & Kriz Çözümü',
        tip: 'APM araçları (Datadog/Sentry), veritabanı kilitleri (slow query / lock contention), connection pool tükenmesi, bellek sızıntısı ve circuit breaker stratejilerini anlatın.'
      },
      {
        question: 'Monolitik bir mimariyi mikroservislere bölerken veri tutarlılığını (Data Consistency) nasıl sağlarsınız?',
        category: 'Teknik / Mesleki',
        tip: 'İki fazlı onay (2PC) yerine Saga Deseni (Orchestration/Choreography), Event Sourcing, Outbox pattern ve nihai tutarlılık (Eventual Consistency) kavramlarını örnekleyin.'
      }
    ]
  },

  'yapay-zeka-muhendisi': {
    tasks: [
      'Büyük Dil Modelleri (LLM), RAG (Retrieval-Augmented Generation) mimarileri ve fine-tuning süreçlerini tasarlamak.',
      'Doğal Dil İşleme (NLP) veya Bilgisayarlı Görü (Computer Vision) algoritmalarını kurumsal iş akışlarına entegre etmek.',
      'Eğitim veri setlerini temizlemek, vektör veritabanlarını (Pinecone, Chroma, Qdrant) yapılandırmak ve model sapmalarını (bias/hallucination) ölçümlemek.',
      'Yapay zeka modellerini düşük gecikme (low-latency) ile sunucu altyapılarında (TensorRT, ONNX, vLLM) üretim ortamına almak.',
      'A/B testleri ile model doğruluğunu, kullanıcı etkileşimini ve maliyet (token tüketimi) dengesini optimize etmek.'
    ],
    toolsAndTech: ['Python / PyTorch', 'Hugging Face / LangChain / LlamaIndex', 'CUDA / GPU Optimizasyonu', 'Vektör DBs (Pinecone/Qdrant)', 'Docker / FastAPI', 'MLflow / Weights & Biases'],
    dailyRoutine: 'Veri hazırlığı, model eğitim deneylerinin incelenmesi, çıkarım gecikmelerinin izlenmesi ve ürün ekibiyle AI özelliklerinin planlanması.',
    education: ['Bilgisayar Mühendisliği', 'Yapay Zeka ve Veri Mühendisliği', 'Elektrik-Elektronik Mühendisliği', 'Matematik'],
    skills: ['Derin Öğrenme (Deep Learning)', 'LLM & Prompt Mühendisliği', 'Vektör Arama', 'Model Optimizasyonu', 'İstatistiksel Modelleme'],
    certifications: [
      { name: 'TensorFlow Developer Certificate', issuer: 'Google' },
      { name: 'DeepLearning.AI Generative AI for Data & Engineering', issuer: 'DeepLearning.AI' }
    ]
  },

  'devops-muhendisi': {
    tasks: [
      'Bulut altyapısını Kod Olarak Altyapı (IaC - Terraform, CloudFormation) prensipleriyle kurmak, sürdürmek ve güvenliğini sağlamak.',
      'Kubernetes kümelerinin (EKS, GKE) orkestrasyonunu, pod autoscaling ve ağ politikalarını yönetmek.',
      'Yazılım dağıtımları için otomatik test, derleme ve sıfır kesintili (Blue/Green, Canary) CI/CD pipeline hatları kurmak.',
      'Sistem izleme (monitoring), log toplama ve uyarı sistemlerini (Prometheus, Grafana, ELK Stack) 7/24 aktif tutmak.',
      'Afet kurtarma (Disaster Recovery), veri tabanı yedekleme rutinleri ve bulut maliyet optimizasyonunu (FinOps) yürütmek.'
    ],
    toolsAndTech: ['Kubernetes & Docker', 'Terraform / Ansible', 'AWS / Google Cloud / Azure', 'Prometheus & Grafana', 'GitLab CI / GitHub Actions', 'Linux Bash / Shell Scripting'],
    dailyRoutine: 'Sistem altyapı metriklerinin kontrolü, açık pipeline hatalarının çözülmesi, altyapı kodlarının (Terraform) güncellenmesi ve güvenlik yamalarının uygulanması.',
    education: ['Bilgisayar Mühendisliği', 'Yazılım Mühendisliği', 'Elektrik-Elektronik Mühendisliği'],
    skills: ['Konteyner Orkestrasyonu', 'Bulut Mimarisi', 'Sistem Güvenliği', 'FinOps (Maliyet Yönetimi)', 'Yüksek Erişilebilirlik (HA)'],
    certifications: [
      { name: 'Certified Kubernetes Administrator (CKA)', issuer: 'Linux Foundation / CNCF' },
      { name: 'AWS Certified Solutions Architect - Professional', issuer: 'Amazon Web Services' }
    ]
  },

  'siber-guvenlik-uzmani': {
    tasks: [
      'Kurumsal ağlara, sunuculara ve web uygulamalarına düzenli sızma testleri (Penetration Testing) gerçekleştirmek.',
      'Güvenlik Olayları ve Yönetimi (SIEM / SOC) sistemleri üzerinden siber tehdit ve izinsiz giriş denemelerini tespit edip engellemek.',
      'Sıfır Gün (Zero-day) açıklarını ve CVE bültenlerini takip ederek güvenlik yamalarını koordine etmek.',
      'ISO 27001, KVKK ve GDPR teknik güvenlik gereksinimlerine uyumluluk denetimleri yürütmek.',
      'Çalışanlara yönelik sosyal mühendislik ve oltalama (phishing) simülasyonları düzenlemek.'
    ],
    toolsAndTech: ['Burp Suite / OWASP ZAP', 'Wireshark / Nmap / Metasploit', 'SIEM (Splunk / QRadar)', 'EDR Çözümleri', 'Python & Bash', 'Firewall / WAF'],
    dailyRoutine: 'Tehdit loglarının incelenmesi, sızma testi bulgularının raporlanması ve kritik güvenlik açığı bulunan sunucuların izolasyonu.',
    education: ['Siber Güvenlik Mühendisliği', 'Bilgisayar Mühendisliği', 'Adli Bilişim Mühendisliği'],
    skills: ['Ağ Güvenliği', 'Tersine Mühendislik', 'Web Uygulama Güvenliği', 'Kriptografi', 'Olay Müdahalesi (Incident Response)'],
    certifications: [
      { name: 'Certified Ethical Hacker (CEH)', issuer: 'EC-Council' },
      { name: 'Offensive Security Certified Professional (OSCP)', issuer: 'OffSec' },
      { name: 'CompTIA Security+', issuer: 'CompTIA' }
    ]
  },

  'veri-bilimci': {
    tasks: [
      'Büyük veri kümelerini SQL ve Python kullanarak temizlemek, birleştirmek ve keşifsel veri analizi (EDA) yapmak.',
      'Müşteri kaybı (churn), talep tahmini, kredi skoru ve öneri sistemleri için makine öğrenimi modelleri geliştirmek.',
      'A/B testleri tasarlamak ve iş birimlerine istatistiksel hipotez testleri sonuçlarını raporlamak.',
      'Modelleri Docker ve API servisleri ile canlı üretim ortamına taşımak ve veri kaymasını (data drift) izlemek.'
    ],
    toolsAndTech: ['Python (Pandas, Scikit-learn, XGBoost)', 'SQL & PostgreSQL / Snowflake', 'Apache Spark / Databricks', 'Tableau / Power BI', 'Docker / MLflow'],
    dailyRoutine: 'Veri ambarı sorgulamaları, makine öğrenmesi modellerinin hiperparametre optimizasyonu, iş birimleriyle hipotez toplantıları ve dashboard güncellemeleri.',
    education: ['İstatistik', 'Endüstri Mühendisliği', 'Bilgisayar Mühendisliği', 'Matematik'],
    skills: ['Makine Öğrenimi', 'İstatistiksel Analiz & Hipotez Testi', 'İleri Seviye SQL', 'Veri Görselleştirme', 'Tahminsel Modelleme'],
    certifications: [
      { name: 'Google Cloud Professional Data Engineer', issuer: 'Google Cloud' },
      { name: 'Databricks Certified Data Scientist Associate', issuer: 'Databricks' }
    ]
  },

  'ui-ux-tasarimci': {
    tasks: [
      'Kullanıcı araştırmaları, derinlemesine mülakatlar ve persona analizleri yaparak kullanıcı ihtiyaçlarını haritalamak.',
      'Web ve mobil ürünler için bilgi mimarisi, kullanıcı akışları (User Flows) ve tel kafes (wireframe) çizimleri hazırlamak.',
      'Figma üzerinde ölçeklenebilir tasarım sistemleri (Design Systems), UI bileşen kütüphaneleri ve etkileşimli prototipler geliştirmek.',
      'Kullanılabilirlik testleri (Usability Testing) düzenleyerek tasarım kararlarını somut kullanıcı verileriyle doğrulamak.',
      'Yazılımcılarla (Frontend) piksel mükemmelliğinde el sıkışma (Hand-off) süreçlerini yönetmek.'
    ],
    toolsAndTech: ['Figma / FigJam', 'Adobe XD / Illustrator', 'Miro / Notion', 'Maze / UserTesting', 'HTML/CSS Temelleri'],
    dailyRoutine: 'Arayüz tasarımı üretimi, tasarım sistemi güncellemeleri, ürün yöneticileri ve yazılımcılarla tasarım inceleme (design critique) toplantıları.',
    education: ['Grafik Tasarımı', 'Görsel İletişim Tasarımı', 'Endüstriyel Tasarım', 'Bilgisayar Teknolojileri'],
    skills: ['Kullanıcı Deneyimi (UX)', 'Kullanıcı Arayüzü (UI)', 'Prototipleme', 'Tasarım Sistemleri', 'Kullanılabilirlik Testleri'],
    certifications: [
      { name: 'Google UX Design Professional Certificate', issuer: 'Coursera / Google' },
      { name: 'Nielsen Norman Group UX Master Certified', issuer: 'NN/g' }
    ]
  },

  'urun-yoneticisi': {
    tasks: [
      'Ürünün stratejik vizyonunu ve yol haritasını (Product Roadmap) şirket hedefleri ve kullanıcı geri bildirimleriyle belirlemek.',
      'Yazılım, tasarım, pazarlama ve veri ekipleriyle çapraz fonksiyonel çalışarak sprint önceliklerini yönetmek.',
      'Kullanıcı hikayeleri (User Stories), kabul kriterleri (Acceptance Criteria) ve PRD dökümanlarını eksiksiz hazırlamak.',
      'Ürün metriklerini (CAC, LTV, Retention, Churn, NPS) günlük izleyerek A/B testleriyle dönüşüm oranlarını artırmak.'
    ],
    toolsAndTech: ['JIRA / Confluence', 'Mixpanel / Amplitude / GA4', 'Figma (İnceleme)', 'Notion / Miro', 'SQL (Temel Veri Çekme)'],
    dailyRoutine: 'Sabah sprint standup katılımı, ürün metriklerinin (kullanıcı tutunma/dönüşüm) analizi, kullanıcı mülakatları ve geliştirici ekiple backlog rafinmanı.',
    education: ['Endüstri Mühendisliği', 'İşletme', 'Bilgisayar Mühendisliği', 'Yönetim Bilişim Sistemleri'],
    skills: ['Ürün Stratejisi & Yol Haritası', 'Kullanıcı Odaklılık', 'Veri Temelli Karar Alma', 'Çevik (Agile/Scrum) Yönetim', 'Paydaş İletişimi'],
    certifications: [
      { name: 'Professional Scrum Product Owner (PSPO)', issuer: 'Scrum.org' },
      { name: 'Product Management Certified (PMC)', issuer: 'Product School' }
    ]
  }
};

/**
 * Akıllı Alan & Sektör Heuristic Motoru:
 * Özel profili bulunmayan mesleklerde unvan ve kategori köklerini 14 disiplin kümesine ayırarak
 * alana özgü görevler, araçlar, günlük rutin, kanuni oda şartları ve mülakat soruları üretir.
 */
export function getProfessionDetails(
  slug: string,
  title: string = '',
  category: string = ''
): DetailedRoleInfoWithQuestions {
  const roleProfile = DETAILED_PROFESSION_PROFILES[slug];
  if (roleProfile) {
    return {
      ...roleProfile,
      interviewQuestions:
        roleProfile.interviewQuestions || generateSmartInterviewQuestions(title, category),
    };
  }

  const t = normalizeTurkish(title);
  const c = normalizeTurkish(category);
  const combined = `${t} ${c}`;
  const hasAny = (keywords: string[]) => keywords.some((kw) => combined.includes(kw));

  // 1. YAZILIM, VERİ, YAPAY ZEKA & SİBER GÜVENLİK
  if (
    hasAny([
      'yazilim',
      'developer',
      'gelistirici',
      'veri',
      'yapay zeka',
      'devops',
      'bulut',
      'cloud',
      'siber',
      'bilisim',
      'sistem',
      'ag ',
      'network',
      'qa',
      'test',
      'full stack',
      'frontend',
      'backend',
      'mobil',
      'oyun',
      'erp',
      'sap',
    ])
  ) {
    return {
      tasks: [
        `${title} alanında ölçeklenebilir sistem, yazılım veya veri mimarilerinin tasarlanması ve kod/konfigürasyon kalitesinin korunması.`,
        'CI/CD süreçleri, otomatik test senaryoları ve kod gözden geçirme (Code Review) standartlarının uygulanması.',
        'Performans, gecikme (latency), veritabanı sorgu optimizasyonu ve güvenlik açıklarının proaktif olarak giderilmesi.',
        'Ürün yönetimi ve diğer teknik ekiplerle sprint planlamalarında teknik efor ve mimari risk analizlerinin paylaşılması.',
        'Canlı ortam izleme (observability), log analizi ve olay müdahale (incident response) süreçlerinin yürütülmesi.',
      ],
      toolsAndTech: [
        'Git & CI/CD (GitHub Actions / GitLab)',
        'Docker / Kubernetes & Bulut (AWS / Azure / GCP)',
        'SQL & NoSQL Veritabanları',
        'Jira / Linear & Observability (Grafana / Sentry)',
        'Otomasyon & Test Çatıları',
      ],
      dailyRoutine:
        'Sabah günlük stand-up ve canlı sistem metriklerinin kontrolüyle başlar; gün içinde geliştirme/mimari görevler ve pull request incelemeleri yürütülür, öğleden sonra teknik tasarım ve sprint koordinasyonu yapılır.',
      education: [
        'Bilgisayar Mühendisliği (Lisans)',
        'Yazılım Mühendisliği',
        'Yönetim Bilişim Sistemleri / İstatistik / Matematik',
      ],
      skills: [
        'Sistem & Mimari Tasarım',
        'Algoritmik Problem Çözme',
        'Veri Modelleri & SQL',
        'Güvenlik & Performans Optimizasyonu',
        'Çevik (Agile) Ekip İletişimi',
      ],
      certifications: [
        { name: 'AWS / Azure / Google Cloud Associate Sertifikasyonu', issuer: 'Cloud Provider' },
        { name: 'ISTQB / CNCF veya Alana Özgü Teknik Akreditasyon', issuer: 'Uluslararası Kurul' },
      ],
      interviewQuestions: generateSmartInterviewQuestions(title, 'Teknoloji'),
    };
  }

  // 2. MÜHENDİSLİK ALANI
  if (
    hasAny([
      'muhendis',
      'mekanik',
      'otomasyon',
      'plc',
      'kalite',
      'uretim',
      'imalat',
      'enerji',
      'havacilik',
      'kimya',
      'gida',
      'jeoloji',
      'maden',
      'metalurji',
      'biomedikal',
      'biyomedikal',
    ])
  ) {
    const isImzaYetkisi = hasAny([
      'makine',
      'insaat',
      'elektrik',
      'harita',
      'cevre',
      'gida',
      'kimya',
      'maden',
      'jeoloji',
    ]);

    return {
      tasks: [
        `${title} disiplinine özgü teknik projelerin, hesaplamaların ve mühendislik şartnamelerinin hazırlanması.`,
        'Saha, üretim veya laboratuvar ortamında TSE/ISO/CE standartlarına ve 6331 sayılı İSG mevzuatına tam uyumun denetlenmesi.',
        'CAD/CAE, simülasyon ve istatistiksel kalite kontrol (SPC) araçlarıyla maliyet ve verimlilik iyileştirmesi yapılması.',
        'Tedarikçiler, taşeronlar ve teknik denetim heyetleriyle muayene/kabul süreçlerinin koordine edilmesi.',
        'Periyodik teknik hakediş, kapasite raporu ve kök neden (RCA) analizlerinin yönetime sunulması.',
      ],
      toolsAndTech: [
        'Sektörel 3D CAD & CAE / Simülasyon Yazılımları',
        'ERP & Üretim Planlama (SAP PP/MM)',
        'Minitab / İstatistiksel Kalite Kontrol',
        'MS Project & İleri Excel',
      ],
      dailyRoutine:
        'Sabah saha ve üretim hattı kontrolleriyle başlar; teknik hesap ve çizim revizyonlarının ardından öğleden sonra kalite testleri, tedarikçi görüşmeleri ve teknik raporlama gerçekleştirilir.',
      education: [`${title.replace(' Uzmanı', '').replace(' Yöneticisi', '')} Lisans Programı (4 Yıl)`],
      skills: [
        'Mühendislik Hesaplamaları & Analiz',
        'TSE / ISO / CE Kalite Standartları',
        'Proje & Maliyet Yönetimi',
        'Kök Neden Analizi (FMEA / 8D)',
        'İSG & Teknik Risk Yönetimi',
      ],
      certifications: [
        { name: 'TMMOB İlgili Mühendis Odası Sicil & SMM Belgesi', issuer: 'TMMOB' },
        { name: 'ISO 9001 / Yalın Altı Sigma (Six Sigma) Sertifikası', issuer: 'Akredite Kuruluş' },
      ],
      legalRequirement: isImzaYetkisi
        ? {
            isRegulated: true,
            lawName: '3458 Sayılı Mühendislik ve Mimarlık Hakkında Kanun',
            chamber: 'TMMOB İlgili Meslek Odası',
            requiredDegree: 'YÖK Onaylı 4 Yıllık İlgili Mühendislik Lisans Diploması',
            licenseOrRegistry: 'Oda Sicil Kaydı ve Proje / Şantiye İmza Yetkisi',
            summaryText:
              '3458 sayılı Mühendislik Kanunu uyarınca bu unvanı taşımak ve resmi projelerde imza yetkisi kullanabilmek için ilgili mühendislik lisans diploması ve TMMOB meslek odası kaydı zorunludur.',
          }
        : undefined,
      interviewQuestions: generateSmartInterviewQuestions(title, 'Mühendislik'),
    };
  }

  // 3. SAĞLIK VE TIP ALANI
  if (
    hasAny([
      'saglik',
      'tip',
      'hekim',
      'doktor',
      'hemsire',
      'ebe',
      'fizyoterapist',
      'diyetisyen',
      'odyolog',
      'eczaci',
      'dis ',
      'tibbi',
      'anestezi',
      'radyoloji',
      'paramedik',
      'acil',
      'rehabilitasyon',
    ])
  ) {
    return {
      tasks: [
        'Danışan veya hastaların klinik değerlendirmesini yapmak, kanıta dayalı tıbbi protokoller çerçevesinde bakım/tedavi süreçlerini uygulamak.',
        'Sağlık Bakanlığı yönetmeliklerine, enfeksiyon kontrol standartlarına ve hasta mahremiyeti ilkelerine tam riayet etmek.',
        'Klinik tetkik, anamnez ve vaka gözlemlerini Sağlık Bilgi Yönetim Sistemlerine (HBYS / e-Nabız) eksiksiz işlemek.',
        'Multidisipliner hekim ve sağlık personeli ekibiyle vaka değerlendirme toplantılarına katılarak takip planını güncellemek.',
      ],
      toolsAndTech: [
        'Hastane Bilgi Yönetim Sistemi (HBYS)',
        'Medikal Takip, Görüntüleme (PACS) & Dozaj Yazılımları',
        'Branşa Özgü Teşhis ve Klinik Ekipmanlar',
      ],
      dailyRoutine:
        'Sabah poliklinik/servis vizitleri ve randevulu hasta değerlendirmeleriyle başlar; gün içinde klinik uygulamalar, tetkik yorumlama ve vaka epikrizlerinin arşivlenmesi yürütülür.',
      education: ['İlgili 4–6 Yıllık Tıp veya Sağlık Bilimleri Lisans/Ön Lisans Programı'],
      skills: [
        'Klinik Değerlendirme & Triyaj',
        'Hasta İletişimi & Etik',
        'Tıbbi Mevzuat & Hasta Güvenliği',
        'Acil Durum & Kriz Yönetimi',
      ],
      certifications: [
        { name: 'Sağlık Bakanlığı Tescilli Diploma / Uzmanlık Belgesi', issuer: 'T.C. Sağlık Bakanlığı' },
        { name: 'Temel / İleri Yaşam Desteği ve Branş Sertifikası', issuer: 'Yetkili Sağlık Kurulu' },
      ],
      legalRequirement: {
        isRegulated: true,
        lawName: "1219 Sayılı Tababet ve Şuabatı San'atlarının Tarzı İcrasına Dair Kanun",
        chamber: 'T.C. Sağlık Bakanlığı & İlgili Meslek Birliği',
        requiredDegree: 'Sağlık Bakanlığı Tescilli İlgili Sağlık Diploması',
        licenseOrRegistry: 'Bakanlık Diploma Tescili & Mesleki Uygulama Ruhsatı',
        summaryText:
          'Türkiye’de sağlık hizmeti sunabilmek ve hasta kabul edebilmek için Sağlık Bakanlığı onaylı ilgili diploma ve yasal mesleki tescil zorunludur.',
      },
      interviewQuestions: generateSmartInterviewQuestions(title, 'Sağlık'),
    };
  }

  // 4. HUKUK, MEVZUAT & UYUM
  if (hasAny(['hukuk', 'avukat', 'hakim', 'savci', 'noter', 'icra', 'uyum', 'compliance', 'arabulucu'])) {
    return {
      tasks: [
        'Ticari sözleşmelerin, protokollerin ve şirket içi uyum politikalarının Türk mevzuatına göre hazırlanması ve müzakere edilmesi.',
        'Yargı mercileri, arabuluculuk süreçleri ve düzenleyici kurumlar nezdinde hukuki dosya ve savunma stratejilerinin yürütülmesi.',
        'KVKK, iş hukuku ve ticaret hukuku kapsamında şirket içi risk değerlendirmelerinin ve hukuki mütalaaların hazırlanması.',
        'Güncel Yargıtay içtihatları ve Resmi Gazete mevzuat değişikliklerinin operasyon birimlerine raporlanması.',
      ],
      toolsAndTech: ['UYAP Portalı', 'Lexpera / Kazancı İçtihat', 'Sözleşme Yaşam Döngüsü (CLM)', 'KVKK Uyum Araçları'],
      dailyRoutine:
        'Sabah UYAP dosya ve duruşma tebligat kontrolleriyle başlar; gün içinde sözleşme revizyonları, hukuki mütalaa yazımı ve müzakere toplantıları yürütülür.',
      education: ['Hukuk Fakültesi (Lisans)'],
      skills: ['Sözleşme Hukuku & Müzakere', 'Mevzuat & İçtihat Analizi', 'KVKK & Kurumsal Uyum', 'Dilekçe & Mütalaa Yazımı'],
      certifications: [
        { name: 'Avukatlık Ruhsatnamesi / Resmi Adli Sicil', issuer: 'Türkiye Barolar Birliği / Adalet Bakanlığı' },
        { name: 'Arabuluculuk veya KVKK Uyum Sertifikası', issuer: 'Adalet Bakanlığı / Akredite Kurum' },
      ],
      legalRequirement: {
        isRegulated: true,
        lawName: '1136 Sayılı Avukatlık Kanunu',
        chamber: 'Türkiye Barolar Birliği & İlgili İl Barosu',
        requiredDegree: 'Hukuk Fakültesi Lisans Diploması',
        licenseOrRegistry: 'Yasal Staj + Baro Ruhsatnamesi (Dava Temsili İçin)',
        summaryText:
          'Yargı mercilerinde temsil ve resmi avukatlık unvanı için Hukuk Fakültesi diploması, 1 yıllık yasal staj ve Baro levhasına kayıt zorunludur.',
      },
      interviewQuestions: generateSmartInterviewQuestions(title, 'Hukuk'),
    };
  }

  // 5. FİNANS, MUHASEBE, DENETİM & BANKACILIK
  if (
    hasAny([
      'finans',
      'muhasebe',
      'mali',
      'denetim',
      'audit',
      'banka',
      'aktuerya',
      'yatirim',
      'sigorta',
      'vergi',
      'butce',
      'hazine',
      'kredi',
      'ekonomist',
      'iktisat',
    ])
  ) {
    return {
      tasks: [
        'Bilanço, gelir tablosu, nakit akış ve bütçe-gerçekleşen (Budget vs. Actual) finansal raporlarının VUK / UFRS standartlarına göre hazırlanması.',
        'Vergi mevzuatı, KDV/Kurumlar beyanları veya BDDK/SPK uyumlu iç kontrol ve risk denetimlerinin yürütülmesi.',
        'Maliyet muhasebesi, kârlılık analizi, işletme sermayesi ve nakit yönetimi modellerinin kurulması.',
        'Yönetim kurulu, bankalar ve bağımsız denetçiler için periyodik finansal sunumların ve finansman projeksiyonlarının hazırlanması.',
      ],
      toolsAndTech: ['SAP FI/CO / Logo / Netsis / Luca', 'İleri Excel (Power Query / Finansal Modelleme)', 'Power BI / Tableau', 'GİB / e-Defter'],
      dailyRoutine:
        'Sabah banka nakit pozisyonu ve döviz/likidite kontrolleriyle başlar; gün içinde mizan/bütçe analizleri, finansal modelleme ve departman harcama onayları gerçekleştirilir.',
      education: ['İktisat / İşletme / Maliye', 'Ekonometri / Bankacılık ve Finans', 'Endüstri Mühendisliği'],
      skills: ['Finansal Modelleme & Değerleme', 'VUK / UFRS / TFRS Raporlama', 'Bütçe & Nakit Akış Yönetimi', 'Vergi & Risk Analizi'],
      certifications: [
        { name: 'SMMM / YMM Ruhsatı (Mali Müşavirlik Rolleri İçin)', issuer: 'TÜRMOB' },
        { name: 'CFA / SMMM / SPK Düzey 3 veya CIA Sertifikası', issuer: 'CFA Institute / SPL / IIA' },
      ],
      interviewQuestions: generateSmartInterviewQuestions(title, 'Finans'),
    };
  }

  // 6. MİMARLIK, İÇ MİMARLIK & TASARIM
  if (
    hasAny([
      'mimar',
      'tasarim',
      'grafik',
      'ui',
      'ux',
      'animasyon',
      'moda',
      'tekstil tasarim',
      'gorsel iletisim',
      'peyzaj',
      'sehir ve bolge',
    ])
  ) {
    return {
      tasks: [
        'Konsept geliştirme, kullanıcı/mekan ihtiyaç analizi ve ölçekli teknik çizimlerin veya arayüz prototiplerinin hazırlanması.',
        'Malzeme, tipografi, renk sistemleri, ergonomi ve uygulanabilirlik standartlarına göre tasarım kılavuzlarının oluşturulması.',
        'Uygulama ekipleri, şantiye veya yazılım geliştiricilerle tasarım el sıkışma (hand-off) ve revizyon kontrollerinin yapılması.',
        'Müşteri/paydaş sunumları için 3B görselleştirme, maket veya etkileşimli prototiplerin üretilmesi.',
      ],
      toolsAndTech: ['AutoCAD / Revit / Rhino / 3ds Max', 'Figma / Adobe Creative Cloud (Photoshop, Illustrator)', 'Blender / SketchUp / V-Ray'],
      dailyRoutine:
        'Sabah tasarım briefleri ve referans araştırmalarıyla başlar; gün içinde CAD/BIM çizimleri veya Figma/Adobe üretimleri ve akşam saatlerinde revizyon değerlendirmeleri yapılır.',
      education: ['Mimarlık / İç Mimarlık', 'Endüstriyel Tasarım / Grafik Tasarım', 'Görsel İletişim Tasarımı'],
      skills: ['Konsept & Mekansal/Görsel Tasarım', 'BIM / CAD / UI Prototipleme', 'Malzeme & Üretim Bilgisi', 'Portföy & Sunum Becerisi'],
      certifications: [
        { name: 'TMMOB Mimarlar / İç Mimarlar Odası Sicili (Yapı İmza Yetkisi İçin)', issuer: 'TMMOB' },
        { name: 'Autodesk Certified / Google UX / Adobe Akreditasyonu', issuer: 'Autodesk / Google / Adobe' },
      ],
      interviewQuestions: generateSmartInterviewQuestions(title, 'Tasarım'),
    };
  }

  // 7. PAZARLAMA, DİJİTAL MEDYA, İLETİŞİM & SATIŞ
  if (
    hasAny([
      'pazarlama',
      'seo',
      'reklam',
      'medya',
      'iletisim',
      'satis',
      'e-ticaret',
      'eticaret',
      'marka',
      'halkla',
      'gazeteci',
      'icerik',
      'growth',
      'crm',
      'ihracat',
      'musteri',
    ])
  ) {
    return {
      tasks: [
        'Hedef kitle segmentasyonu, marka konumlandırma veya B2B/B2C satış hunisi (funnel) stratejilerinin planlanması ve yürütülmesi.',
        'Dijital kampanyalar (Meta, Google Ads, SEO, CRM) veya saha satış hedeflerinin ROAS, CAC ve dönüşüm metrikleriyle optimize edilmesi.',
        'A/B testleri, rakip fiyat/pazar analizleri ve kampanya performans raporlarının haftalık yönetime sunulması.',
        'Ajans, içerik ekibi ve ürün/kategori birimleriyle lansman ve müşteri tutundurma (retention) projelerinin koordine edilmesi.',
      ],
      toolsAndTech: ['Google Analytics 4 & Tag Manager', 'Google Ads / Meta Business / Search Console', 'HubSpot / Salesforce CRM', 'SEMrush / Ahrefs / Looker Studio'],
      dailyRoutine:
        'Sabah kampanya ROAS/satış pipeline metriklerinin analiziyle başlar; gün içinde bütçe optimizasyonu, müşteri/ajans görüşmeleri ve yeni büyüme deneylerinin kurgulanmasıyla devam eder.',
      education: ['İşletme / Pazarlama / İletişim', 'Halkla İlişkiler ve Reklamcılık', 'Yeni Medya / İktisat'],
      skills: ['Performans Pazarlama & Analitik', 'Satış & Müzakere Stratejisi', 'SEO / İçerik & CRM Yönetimi', 'Dönüşüm Optimizasyonu (CRO)'],
      certifications: [
        { name: 'Google Analytics & Google Ads Sertifikasyonu', issuer: 'Google Skillshop' },
        { name: 'HubSpot Inbound / Meta Blueprint Sertifikası', issuer: 'HubSpot / Meta' },
      ],
      interviewQuestions: generateSmartInterviewQuestions(title, 'Pazarlama'),
    };
  }

  // 8. İNSAN KAYNAKLARI, YÖNETİM & İŞLETME
  if (
    hasAny([
      'insan kaynaklari',
      'ik ',
      'ise alim',
      'talent',
      'bordro',
      'isletme',
      'yonetim',
      'yonetici',
      'proje',
      'urun',
      'strateji',
      'danisman',
      'operasyon',
      'idari',
    ])
  ) {
    return {
      tasks: [
        'Kurumsal hedefler doğrultusunda ekip, süreç, bütçe veya yetenek yönetimi yol haritalarının planlanması ve yürütülmesi.',
        '4857 sayılı İş Kanunu, SGK teşvikleri veya kurumsal KPI/OKR performans değerlendirme sistemlerinin eksiksiz işletilmesi.',
        'Departmanlar arası iş akışlarının darboğazlardan arındırılması, verimlilik ve çalışan bağlılığı projelerinin uygulanması.',
        'Üst yönetim için düzenli operasyonel metrik, maliyet ve risk raporlarının hazırlanması.',
      ],
      toolsAndTech: ['SAP SuccessFactors / Logo Bordro / Kolay İK', 'Jira / Asana / Notion', 'Microsoft 365 & İleri Excel', 'LinkedIn Recruiter / Power BI'],
      dailyRoutine:
        'Sabah ekip öncelikleri ve operasyonel KPI takibiyle başlar; gün içinde paydaş/mülakat toplantıları, süreç iyileştirme çalışmaları ve raporlama ile sürer.',
      education: ['İşletme / Çalışma Ekonomisi ve Endüstri İlişkileri', 'Endüstri Mühendisliği / Psikoloji', 'Kamu Yönetimi'],
      skills: ['Süreç & Paydaş Yönetimi', 'OKR / KPI Analitiği', 'İş Hukuku & İletişim', 'Stratejik Planlama & Liderlik'],
      certifications: [
        { name: 'PMP / PRINCE2 veya SHRM / İK Uzmanlık Sertifikası', issuer: 'PMI / SHRM / Akredite Kurum' },
        { name: 'İş Hukuku & Bordro Uygulamaları Sertifikası', issuer: 'Akredite Eğitim Kurumu' },
      ],
      interviewQuestions: generateSmartInterviewQuestions(title, 'Yönetim'),
    };
  }

  // 9. EĞİTİM, ÖĞRETMENLİK & AKADEMİ
  if (hasAny(['ogretmen', 'egitim', 'egitmen', 'akademi', 'rehberlik', 'pdr', 'okul', 'okutman', 'antrenor'])) {
    return {
      tasks: [
        'MEB müfredatı veya kurumsal/akademik öğrenme hedeflerine uygun yıllık ders planı ve ölçme-değerlendirme materyallerinin hazırlanması.',
        'Öğrenci veya katılımcıların bireysel öğrenme hızlarını takip ederek geri bildirim ve rehberlik desteği sağlanması.',
        'Etkileşimli öğretim teknolojileri, proje tabanlı öğrenme ve vaka çalışmalarıyla ders içi katılımın artırılması.',
        'Veli/yönetim görüşmeleri, akademik gelişim raporları ve zümre koordinasyon toplantılarının yürütülmesi.',
      ],
      toolsAndTech: ['Akıllı Tahta & LMS (Moodle / Canvas / Google Classroom)', 'Ölçme-Değerlendirme ve Sunum Araçları', 'E-Okul / MEBBİS / Kurumsal Portal'],
      dailyRoutine:
        'Sabah ders/oturum hazırlıkları ve materyal kontrolüyle başlar; gün içinde aktif ders anlatımı, öğrenci değerlendirmesi ve veli/zümre görüşmeleri yürütülür.',
      education: ['Eğitim Fakültesi İlgili Öğretmenlik Lisans Programı', 'Fen-Edebiyat Fakültesi + Pedagojik Formasyon'],
      skills: ['Müfredat & Ders Tasarımı', 'Sınıf Yönetimi & İletişim', 'Ölçme ve Değerlendirme', 'Eğitim Teknolojileri'],
      certifications: [
        { name: 'MEB Öğretmenlik / Pedagojik Formasyon Belgesi', issuer: 'T.C. Milli Eğitim Bakanlığı / YÖK' },
        { name: 'Eğitimde Dijital Araçlar / Yabancı Dil Yetkinliği', issuer: 'Akredite Kurum' },
      ],
      interviewQuestions: generateSmartInterviewQuestions(title, 'Eğitim'),
    };
  }

  // 10. LOJİSTİK, TEDARİK ZİNCİRİ, DIŞ TİCARET & DENİZCİLİK
  if (
    hasAny([
      'lojistik',
      'tedarik',
      'dis ticaret',
      'gumruk',
      'deniz',
      'gemi',
      'kaptan',
      'pilot',
      'ucus',
      'depo',
      'satin alma',
      'nakliye',
      'ulastirma',
      'liman',
    ])
  ) {
    return {
      tasks: [
        'Kara, deniz ve hava yolu taşımacılığı ile uluslararası tedarik zinciri operasyonlarının Incoterms standartlarına göre planlanması.',
        'Gümrük beyannameleri, akreditif, menşe şahadetnamesi ve ithalat/ihracat mevzuat süreçlerinin hatasız takip edilmesi.',
        'Stok devir hızı, depo kapasitesi, navlun maliyetleri ve tedarikçi SLA performanslarının optimize edilmesi.',
        'Taşıma sigortası, hasar/gecikme krizleri ve alternatif rota planlamalarının yönetilmesi.',
      ],
      toolsAndTech: ['SAP MM/WM / WMS Depo Sistemleri', 'Evrim / Gümrük Otomasyon Yazılımları', 'ERP Tedarik Modülleri', 'İleri Excel & GPS/Filo Takip'],
      dailyRoutine:
        'Sabah sevkiyat, konşimento ve gümrük çıkış durumlarının kontrolüyle başlar; gün içinde navlun pazarlığı, depo/stok planlama ve tedarikçi koordinasyonu yapılır.',
      education: ['Uluslararası Ticaret ve Lojistik', 'Denizcilik / Ulaştırma Mühendisliği', 'İşletme / İktisat'],
      skills: ['Incoterms & Gümrük Mevzuatı', 'Navlun & Tedarikçi Müzakeresi', 'Stok & Depo Optimizasyonu', 'Kriz & Rota Yönetimi'],
      certifications: [
        { name: 'Gümrük Müşavirliği / Yardımcılığı veya ÜDY/ODY Belgesi', issuer: 'T.C. Ticaret / Ulaştırma Bakanlığı' },
        { name: 'APICS CSCP / CIPS Tedarik Zinciri Sertifikası', issuer: 'ASCM / CIPS' },
      ],
      interviewQuestions: generateSmartInterviewQuestions(title, 'Lojistik'),
    };
  }

  // 11. TURİZM, OTELCİLİK & GASTRONOMİ
  if (hasAny(['turizm', 'otel', 'gastronomi', 'asci', 'sef', 'mutfak', 'konaklama', 'seyahat', 'rehber', 'yiyecek', 'icecek'])) {
    return {
      tasks: [
        'Misafir deneyimi, operasyonel hizmet kalitesi ve HACCP / hijyen standartlarının eksiksiz uygulanması.',
        'Doluluk oranları, menü/reçete maliyeti (food cost) veya sezonluk personel vardiyalarının verimli planlanması.',
        'Tedarikçi stok kontrolü, rezervasyon kanalları (OTA) ve VIP misafir taleplerinin koordine edilmesi.',
        'Misafir geri bildirimlerinin analiz edilerek hizmet standartlarının sürekli iyileştirilmesi.',
      ],
      toolsAndTech: ['Opera PMS / Fidelio Otel Sistemleri', 'POS & Reçete Maliyet Yazılımları', 'OTA Kanal Yöneticileri (Booking/Expedia)', 'HACCP Takip Sistemleri'],
      dailyRoutine:
        'Sabah vardiya devir teslimi, rezervasyon/doluluk veya mutfak hazırlık (mise en place) kontrolleriyle başlar; gün içinde operasyon ve misafir memnuniyeti yönetilir.',
      education: ['Turizm ve Otel İşletmeciliği', 'Gastronomi ve Mutfak Sanatları', 'Turizm Rehberliği'],
      skills: ['Misafir İlişkileri & Hizmet Kalitesi', 'Maliyet & Stok (Cost Control)', 'HACCP & Hijyen Standartları', 'Yabancı Dil & Ekip Koordinasyonu'],
      certifications: [
        { name: 'Hijyen ve HACCP Gıda Güvenliği Sertifikası', issuer: 'Yetkili Eğitim Kurumu' },
        { name: 'TURSAB / Kültür ve Turizm Bakanlığı Kokartı (Rehberlik)', issuer: 'T.C. Kültür ve Turizm Bakanlığı' },
      ],
      interviewQuestions: generateSmartInterviewQuestions(title, 'Turizm'),
    };
  }

  // 12. TARIM, ZİRAAT, ORMAN & VETERİNERLİK
  if (hasAny(['ziraat', 'tarim', 'orman', 'veteriner', 'su urunleri', 'bitki', 'toprak', 'bahce', 'hayvan'])) {
    return {
      tasks: [
        'Saha, sera, çiftlik veya orman sahalarında bitki sağlığı, hayvan refahı ve verimlilik analizlerinin gerçekleştirilmesi.',
        'Sulama, gübreleme, ilaçlama veya aşılama/klinik protokollerinin Tarım ve Orman Bakanlığı mevzuatına göre planlanması.',
        'Toprak/su laboratuvar verilerinin yorumlanması, iklim ve hastalık risklerine karşı önleyici tedbirlerin alınması.',
        'Üretici danışmanlığı, hasat/üretim planlaması ve kalite sertifikasyon (İyi Tarım / Organik) süreçlerinin yürütülmesi.',
      ],
      toolsAndTech: ['CBS / GIS Haritalama', 'Tarım & Sürü Yönetim Yazılımları', 'İklim & Toprak Sensörleri', 'Klinik / Laboratuvar Analiz Araçları'],
      dailyRoutine:
        'Sabah saha/çiftlik veya klinik kontrolleriyle başlar; numune analizleri, reçete/bakım planlaması ve üretici raporlamasıyla devam eder.',
      education: ['Ziraat Fakültesi / Orman Fakültesi', 'Veteriner Fakültesi (5 Yıl)', 'Su Ürünleri Mühendisliği'],
      skills: ['Saha & Üretim Planlama', 'Hastalık/Zararlı Teşhisi', 'Mevzuat & Gıda Güvenliği', 'Veri Analizi & Sürdürülebilirlik'],
      certifications: [
        { name: 'TMMOB ZMO / OMO / TVHB Meslek Odası Sicili', issuer: 'İlgili Meslek Odası / Birliği' },
        { name: 'Bitki Koruma Ürünleri Reçete Yazma / İyi Tarım Yetkisi', issuer: 'T.C. Tarım ve Orman Bakanlığı' },
      ],
      interviewQuestions: generateSmartInterviewQuestions(title, 'Tarım'),
    };
  }

  // 13. PSİKOLOJİ, SOSYAL HİZMET & İNSANİ BİLİMLER
  if (hasAny(['psikolog', 'psikoloji', 'sosyolog', 'sosyal hizmet', 'tercuman', 'cevirmen', 'dilbilim', 'tarih', 'felsefe', 'edebiyat', 'arkeolog'])) {
    return {
      tasks: [
        `${title} uzmanlık alanı kapsamında birey, topluluk veya metin/kültür odaklı araştırma, analiz ve danışmanlık süreçlerinin yürütülmesi.`,
        'Mesleki etik kurallar, gizlilik ilkeleri ve bilimsel yöntemlerle vaka veya proje raporlarının hazırlanması.',
        'Kurumsal projeler, sivil toplum çalışmaları veya çok dilli/çok disiplinli ekip süreçlerinde uzman görüşü sunulması.',
        'Alanla ilgili güncel akademik literatür ve uygulama metodolojilerinin iş akışlarına entegre edilmesi.',
      ],
      toolsAndTech: ['SPSS / Jamovi İstatistik Araçları', 'CAT Çeviri Araçları (Trados/MemoQ) veya Vaka Takip Sistemleri', 'Akademik Literatür Veritabanları'],
      dailyRoutine:
        'Sabah randevu/proje planlaması ve vaka hazırlıklarıyla başlar; gün içinde görüşmeler, saha/literatür analizi ve gizlilik esaslı raporlama gerçekleştirilir.',
      education: ['İlgili 4 Yıllık Fen-Edebiyat / İnsani ve Sosyal Bilimler Lisans Programı'],
      skills: ['Bilimsel Araştırma & Analiz', 'Etik & İletişim Yetkinliği', 'Raporlama & Dokümantasyon', 'Problem Çözme & Empati'],
      certifications: [
        { name: 'Alana Özgü Akredite Uygulayıcı / Test Sertifikası', issuer: 'Türk Psikologlar Derneği / İlgili Kurum' },
        { name: 'Yeminli Tercümanlık / Proje Yönetimi Belgesi', issuer: 'Noterlik / Akredite Kuruluş' },
      ],
      interviewQuestions: generateSmartInterviewQuestions(title, 'Sosyal Bilimler'),
    };
  }

  // 14. GENEL AKILLI FALLBACK
  return {
    tasks: [
      `${title} operasyonel süreçlerinin ${category || 'sektörel'} kalite standartlarına ve kurumsal hedeflere uygun biçimde yürütülmesi.`,
      'İlgili iç birimler ve dış paydaşlarla koordinasyon sağlanarak haftalık/aylık performans raporlarının hazırlanması.',
      'Maliyet, zaman ve kaynak verimliliğini artıracak standart operasyon prosedürlerinin (SOP) uygulanması.',
      `${category || 'İlgili'} alanındaki güncel mevzuat, araç ve piyasa pratiklerinin iş süreçlerine entegre edilmesi.`,
    ],
    toolsAndTech: [
      'Sektörel ERP & Operasyon Sistemleri',
      'Microsoft 365 / İleri Excel Raporlama',
      'Proje Takip ve İş Birliği Araçları',
    ],
    dailyRoutine: `Günlük operasyon planlaması, ${title} sorumluluk alanındaki süreç kontrolleri, paydaş taleplerinin çözümlenmesi ve performans raporlaması.`,
    education: [`${category || 'İlgili Alan'} Kapsamında 4 Yıllık Lisans veya 2 Yıllık Meslek Yüksekokulu Programları`],
    skills: [
      'Analitik Planlama',
      'Süreç & Zaman Yönetimi',
      'Kurumsal İletişim',
      'Raporlama & Kalite Takibi',
    ],
    certifications: [
      { name: 'Mesleki Yeterlilik Kurumu (MYK) Ulusal Yeterlilik Belgesi', issuer: 'MYK Yetkili Kuruluş' },
      { name: `${category || 'Sektörel'} Uzmanlık Sertifikası`, issuer: 'İlgili Meslek Enstitüsü' },
    ],
    interviewQuestions: generateSmartInterviewQuestions(title, category),
  };
}

function generateSmartInterviewQuestions(title: string, category: string): InterviewQuestion[] {
  const cat = normalizeTurkish(category);

  if (cat.includes('teknoloji') || cat.includes('bilisim') || cat.includes('yazilim')) {
    return [
      {
        question: `${title} olarak üretim ortamında (production) yüksek trafik altında performans darboğazı veya hata artışı gözlemlediğinizde teşhis ve müdahale sıranız nedir?`,
        category: 'Vaka & Kriz Çözümü',
        tip: 'Log/APM metrikleriyle kök nedeni izole etme, geri alma (rollback) veya önbellek/sorgu iyileştirmesi ve post-mortem dokümantasyon adımlarını anlatın.',
      },
      {
        question: 'Teknik borç (technical debt) ile yeni özellik teslim hızı arasındaki dengeyi ürün ekibiyle nasıl müzakere edersiniz?',
        category: 'Davranışsal / İK',
        tip: 'Riskin iş etkisini (bakım maliyeti, hata oranı) somutlaştırarak kademeli refactor planı sunduğunuz bir örneği paylaşın.',
      },
      {
        question: `${title} rolünde veri güvenliği, kod kalitesi ve sürdürülebilir mimari adına uyguladığınız temel pratikler nelerdir?`,
        category: 'Teknik / Mesleki',
        tip: 'Otomatik testler, Code Review kriterleri, yetkilendirme ve girdi doğrulama standartlarına somut örnekler verin.',
      },
    ];
  }

  if (cat.includes('muhendis')) {
    return [
      {
        question: `${title} görevinde tasarım veya üretim aşamasında beklenmeyen bir tolerans/kalite sapması ortaya çıktığında kök neden analizini nasıl yürütürsünüz?`,
        category: 'Vaka & Kriz Çözümü',
        tip: '5-Why, Balık Kılçığı (Ishikawa) veya 8D metodolojisiyle ölçüm doğrulaması ve kalıcı düzeltici faaliyet (CAPA) adımlarını açıklayın.',
      },
      {
        question: 'Maliyet düşürme hedefiyle ürün güvenliği veya yasal standartlar çeliştiğinde nasıl bir teknik alternatif geliştirirsiniz?',
        category: 'Davranışsal / İK',
        tip: 'TSE/ISO/İSG kırmızı çizgilerinden taviz vermeden malzeme/proses optimizasyonu ile nasıl denge kurduğunuzu aktarın.',
      },
      {
        question: `${title} alanında kullandığınız simülasyon, CAD veya saha ölçüm yöntemlerinin doğrulamasını gerçek test sonuçlarıyla nasıl kıyaslarsınız?`,
        category: 'Teknik / Mesleki',
        tip: 'Prototip/numune testleriyle model kalibrasyonu ve güvenlik katsayısı yaklaşımınızı özetleyin.',
      },
    ];
  }

  if (cat.includes('saglik')) {
    return [
      {
        question: `${title} olarak yoğun poliklinik veya servis akışı sırasında yüksek riskli bir vaka ile karşılaştığınızda önceliklendirmeyi nasıl yaparsınız?`,
        category: 'Vaka & Kriz Çözümü',
        tip: 'Triyaj ilkeleri, acil müdahale protokolleri ve multidisipliner ekip içi net iletişim adımlarını vurgulayın.',
      },
      {
        question: 'Tedavi veya bakım sürecine direnç gösteren ya da kaygısı yüksek bir hasta/hasta yakını ile güven ilişkisini nasıl kurarsınız?',
        category: 'Davranışsal / İK',
        tip: 'Empatik dinleme, anlaşılır bilgilendirme ve hasta hakları/etik çerçevesinde yaklaşımınızı örnekleyin.',
      },
      {
        question: 'Klinik uygulamalarınızda hasta güvenliği, enfeksiyon kontrolü ve kayıt doğruluğunu sağlamak için hangi kontrol rutinlerini uygularsınız?',
        category: 'Teknik / Mesleki',
        tip: 'Sağlık Bakanlığı kalite standartları ve HBYS kayıt disiplinine referans verin.',
      },
    ];
  }

  if (cat.includes('finans') || cat.includes('hukuk')) {
    return [
      {
        question: `${title} pozisyonunda mevzuat değişikliği veya denetim bulgusu nedeniyle acil uyarlama gerektiğinde risk değerlendirmesini nasıl yaparsınız?`,
        category: 'Vaka & Kriz Çözümü',
        tip: 'Yasal süreler, finansal/hukuki etki skoru ve üst yönetim için aksiyon matrisi hazırlama adımlarını detaylandırın.',
      },
      {
        question: 'Ticari hız beklentisi olan satış/operasyon birimleriyle uyum/risk kısıtları arasında kaldığınızda nasıl uzlaşı sağlarsınız?',
        category: 'Davranışsal / İK',
        tip: 'Sadece "hayır" demek yerine riski azaltan güvenli alternatif yapı önerdiğiniz bir deneyimi anlatın.',
      },
      {
        question: `${title} rolünde raporlama veya sözleşme/dosya doğruluğunu hata sıfıra yakın tutacak şekilde nasıl denetlersiniz?`,
        category: 'Teknik / Mesleki',
        tip: 'Çapraz kontrol (reconciliation), kontrol listeleri ve standart şablon mekanizmalarını paylaşın.',
      },
    ];
  }

  if (cat.includes('pazarlama') || cat.includes('tasarim') || cat.includes('yonetim')) {
    return [
      {
        question: `${title} olarak hedef metriklerin (dönüşüm, kullanıcı memnuniyeti veya teslimat hızı) beklentinin altında kaldığı bir dönemde ilk hangi veriye bakarsınız?`,
        category: 'Vaka & Kriz Çözümü',
        tip: 'Huni/süreç analizi, A/B testi hipotezi ve kaynakları en yüksek etkili kanala kaydırma stratejinizi açıklayın.',
      },
      {
        question: 'Farklı departmanların çelişen öncelikleri olduğunda yol haritasını ve beklentileri nasıl hizalarsınız?',
        category: 'Davranışsal / İK',
        tip: 'Ortak şirket KPI’ları ve etki-efor matrisi üzerinden şeffaf karar alma sürecinizi anlatın.',
      },
      {
        question: `${title} alanında son 1 yılda iş çıktınızın kalitesini belirgin şekilde artıran bir araç veya iş akışı iyileştirmesi paylaşır mısınız?`,
        category: 'Teknik / Mesleki',
        tip: 'Ölçülebilir öncesi-sonrası sonuç (zaman tasarrufu, dönüşüm artışı vb.) sunmaya odaklanın.',
      },
    ];
  }

  return [
    {
      question: `${title} olarak teslimat veya operasyon baskısının yüksek olduğu bir anda beklenmeyen bir aksaklık yaşandığında süreci nasıl yönetirsiniz?`,
      category: 'Vaka & Kriz Çözümü',
      tip: 'Kök neden analizi, önceliklendirme ve paydaşları zamanında bilgilendirme adımlarını somut verilerle açıklayın.',
    },
    {
      question: 'Ekip içinde veya farklı birimlerle görüş ayrılığı yaşandığında ortak hedefe nasıl ulaşırsınız?',
      category: 'Davranışsal / İK',
      tip: 'Veriye dayalı iletişim, aktif dinleme ve yapıcı uzlaşı örneği verin.',
    },
    {
      question: `${title} mesleğinde güncel standartları, yeni dijital araçları ve ${category || 'sektörel'} gelişmeleri günlük işinize nasıl uyarlıyorsunuz?`,
      category: 'Teknik / Mesleki',
      tip: 'Uyguladığınız somut bir iyileştirme veya yeni metodoloji örneği paylaşın.',
    },
  ];
}

export const getDetailedRoleInfo = getProfessionDetails;
