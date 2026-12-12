export interface EditorialGuideSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: {
    headers: string[];
    rows: string[][];
  };
  callout?: {
    title: string;
    text: string;
  };
}

export interface EditorialGuide {
  slug: string;
  title: string;
  metaDescription: string;
  category: string;
  readingTimeMinutes: number;
  publishedAt: string;
  updatedAt: string;
  excerpt: string;
  keyTakeaways: string[];
  sections: EditorialGuideSection[];
  relatedProfessionSlugs: Array<{ slug: string; title: string }>;
  faq: Array<{ q: string; a: string }>;
}

export const GUIDE_CATEGORIES = [
  'Maaş ve Vergi',
  'Sektör Raporları',
  'Kariyer ve Pazarlık',
  'İş Hukuku',
] as const;

export const EDITORIAL_GUIDES: EditorialGuide[] = [
  {
    slug: '2026-brut-net-maas-hesaplama-vergi-dilimleri-rehberi',
    title: '2026 Brüt–Net Maaş Hesaplama ve Gelir Vergisi Dilimleri Rehberi',
    metaDescription:
      'Türkiye’de brüt maaştan net ele geçen ücret nasıl hesaplanır? SGK işçi payı, işsizlik primi, kümülatif gelir vergisi dilimleri ve yıl içi maaş erimesini anlama rehberi.',
    category: 'Maaş ve Vergi',
    readingTimeMinutes: 7,
    publishedAt: '2026-11-18',
    updatedAt: '2026-12-12',
    excerpt:
      'Brüt ücret sözleşmesiyle çalışanların Ocak–Aralık döneminde neden farklı net maaş aldığını, SGK kesintilerini ve kümülatif vergi dilimi geçişlerini somut örneklerle inceliyoruz.',
    keyTakeaways: [
      'Brüt maaştan öncelikle %14 SGK işçi primi ve %1 işsizlik sigortası primi olmak üzere toplam %15 sosyal güvenlik kesintisi yapılır.',
      'Gelir vergisi matrahı her ay toplanarak (kümülatif) ilerler; üst dilime geçildiğinde net ele geçen tutar yılın ikinci yarısında azalabilir.',
      'Net anlaşmalı iş sözleşmelerinde artan vergi yükünü işveren üstlenirken, brüt anlaşmalarda vergi artışı çalışanın bordrosuna yansır.',
      'Asgari ücret vergi istisnası her çalışanın bordrosundan asgari ücrete isabet eden gelir ve damga vergisini otomatik düşer.',
    ],
    sections: [
      {
        id: 'kesinti-kalemleri',
        heading: '1. Brüt Maaştan Yapılan Yasal Kesintiler Nelerdir?',
        paragraphs: [
          'Türkiye’de işverenler ile imzalanan iş sözleşmelerinin büyük bir kısmı brüt aylık ücret veya yıllık toplam paket üzerinden kurulur. İş ilanında veya teklif mektubunda yazan brüt tutar, çalışanın banka hesabına yatan net tutar değildir; işveren bu tutar üzerinden yasal prim ve vergileri kaynağında (stopaj yoluyla) keserek devlete öder.',
          'Bordro hesabında ilk adım sosyal güvenlik kesintileridir. SGK tavanını aşmayan brüt ücretlerde %14 SGK işçi payı ve %1 işsizlik sigortası işçi payı düşülür. Kalan tutar "Gelir Vergisi Matrahı" olarak adlandırılır ve yıl boyunca her ay bir önceki ayın matrahının üzerine eklenerek kümülatif matrahı oluşturur.',
        ],
        table: {
          headers: ['Kesinti Kalemi', 'Oran', 'Matrah Tabanı', 'Not'],
          rows: [
            ['SGK İşçi Payı', '%14', 'Brüt Ücret (SGK Tavanına kadar)', 'Emeklilik ve genel sağlık sigortası'],
            ['İşsizlik Sigortası İşçi Payı', '%1', 'Brüt Ücret (SGK Tavanına kadar)', 'İşsizlik ödeneği hakkı için kesilir'],
            ['Gelir Vergisi', '%15 – %40', 'Kümülatif Gelir Vergisi Matrahı', 'Yıl içi artan oranlı tarife'],
            ['Damga Vergisi', '%0,759', 'Brüt Ücret', 'Asgari ücret istisnası sonrası uygulanır'],
          ],
        },
      },
      {
        id: 'kumulatif-vergi',
        heading: '2. Kümülatif Gelir Vergisi Dilimi ve Yıl İçi Net Erimesi',
        paragraphs: [
          'Çalışanların en sık şaşırdığı konu, aynı brüt maaşı almalarına rağmen Nisan veya Temmuz aylarında net maaşlarının düşmesidir. Bunun nedeni ücret kesintisi değil, Gelir Vergisi Kanunu’ndaki artan oranlı (%15, %20, %27, %35 ve %40) dilim sistemidir.',
          'Ocak ayında %15 vergi diliminden başlayan bir çalışan, yıl içindeki kazancı ilk vergi dilimi eşiğini aştığı ay %20 dilimine, yılın ikinci yarısında ise ücret düzeyine bağlı olarak %27 veya %35 dilimine girer. Özellikle prim, ikramiye veya mesai ödemesinin yapıldığı aylarda kümülatif matrah hızla yükseldiği için takip eden aylarda net maaş bir miktar geriler.',
        ],
        callout: {
          title: 'Pratik Pazarlık Kuralı: "12 Aylık Ortalama Net" Hesabı',
          text: 'Brüt teklif aldığınızda yalnızca Ocak ayı netine bakmayın. Yıl sonuna doğru %27 veya %35 dilimine girecekseniz yıllık toplam net kazancınızı 12’ye bölerek gerçek aylık ortalama net gelirinizi kıyaslayın.',
        },
      },
      {
        id: 'sgk-tavan-ve-istisna',
        heading: '3. SGK Tavanı ve Asgari Ücret Vergi İstisnası Nasıl Çalışır?',
        paragraphs: [
          'Yüksek gelir grubundaki mühendisler, yöneticiler ve uzman hekimler için kritik bir eşik "SGK Primine Esas Kazanç Üst Sınırı"dır (brüt asgari ücretin 7,5 katı). Brüt maaşınız bu tavanı aştığında, tavanın üzerinde kalan kısım için %15 SGK ve işsizlik primi kesilmez; ancak gelir vergisi matrahı yüksek kaldığı için o dilimde daha yüksek oranda gelir vergisi işler.',
          'Buna ek olarak tüm ücretli çalışanlar her ay brüt asgari ücrete denk gelen tutar kadar gelir vergisi ve damga vergisi istisnasından faydalanır. Yüksek maaşlarda bu istisna bordronun altında ayrı bir kalem olarak net tutara eklenir; bu yüzden yıl içinde dilim artışı yaşansa bile net maaştaki düşüş eski yıllara kıyasla kısmen yumuşatılmış olur.',
        ],
      },
      {
        id: 'net-vs-brut-sozlesme',
        heading: '4. Net Anlaşma mı, Brüt Anlaşma mı Avantajlı?',
        paragraphs: [
          'Kurumsal teknoloji şirketleri, bankalar ve çok uluslu firmalar çoğunlukla brüt ücret üzerinden sözleşme yapar. KOBİ’ler ve bazı ajanslar ise aylık sabit net ödeme taahhüdü verebilir. İki model arasında vergi yükü ve kıdem tazminatı hesabı açısından önemli farklar vardır.',
        ],
        bullets: [
          'Net anlaşmada yılın son çeyreğinde artan vergi dilimini işveren karşılar; her ay hesabınıza yatan tutar sabit kalır.',
          'Brüt anlaşmada Ocak–Mart döneminde net geliriniz yıllık ortalamanın üzerindedir; yıl sonunda ise düşer, ancak kıdem tazminatı ve SGK emeklilik priminiz her zaman yüksek brüt üzerinden işler.',
          'İki teklifi kıyaslarken mutlaka Piyasa.work Maaş Hesaplama Motoru ile yıllık toplam net ele geçen tutarı ve yan hakları birlikte değerlendirin.',
        ],
      },
    ],
    relatedProfessionSlugs: [
      { slug: 'mali-musavir', title: 'Mali Müşavir (SMMM)' },
      { slug: 'yazilim-muhendisi', title: 'Yazılım Mühendisi' },
      { slug: 'makine-muhendisi', title: 'Makine Mühendisi' },
    ],
    faq: [
      {
        q: 'Brüt maaşımın yaklaşık yüzde kaçı net olarak elime geçer?',
        a: 'Gelir düzeyine ve bulunulan aya göre değişmekle birlikte, yıl genelinde ortalama net/brüt oranı orta gelir grubunda %68–%74, üst vergi dilimlerine giren yüksek brüt maaşlarda ise %60–%66 bandındadır.',
      },
      {
        q: 'Prim ve ikramiye aldığım ay maaşım sonraki aylarda neden düşüyor?',
        a: 'Prim ödemeleri gelir vergisi matrahına eklendiği için kümülatif matrahınızı hızla bir üst vergi dilimine (%20 veya %27) taşır. Bu nedenle takip eden aylarda kesilen gelir vergisi oranı artar.',
      },
      {
        q: 'Özel sağlık sigortası ve yemek kartı brüt maaşa dahil midir?',
        a: 'Genellikle yan hak olarak ayrıca tanımlanır; ancak "toplam paket" (Total Compensation) görüşmelerinde şirketler yemek, yol ve sigorta maliyetini yıllık teklife dahil ederek sunabilir.',
      },
      {
        q: 'İş değiştirirken aynı yıl içinde vergi dilimim sıfırlanır mı?',
        a: 'Yeni işveren eski işyerinizdeki kümülatif matrahı otomatik görmez ve başlangıçta %15 diliminden hesaplayabilir; ancak aynı yıl içinde iki işverenden belirli eşiği aşan gelir elde ederseniz ertesi yıl Mart ayında yıllık gelir vergisi beyannamesi vermeniz gerekebilir.',
      },
    ],
  },
  {
    slug: '2026-turkiye-yazilim-ve-teknoloji-maas-raporu',
    title: '2026 Türkiye Yazılım ve Teknoloji Sektörü Maaş Raporu',
    metaDescription:
      'Yazılım Mühendisi, Veri Bilimci, DevOps, Siber Güvenlik ve Ürün Yöneticisi rollerinde 2026 net maaş bantları, kıdem farkları ve şirket tipi karşılaştırması.',
    category: 'Sektör Raporları',
    readingTimeMinutes: 8,
    publishedAt: '2026-11-22',
    updatedAt: '2026-12-12',
    excerpt:
      'Türkiye teknoloji ekosisteminde Junior’dan Principal/Lead seviyesine ücret merdiveni, finans-fintech vs. SaaS şirket farkları ve yapay zeka uzmanlığı primi.',
    keyTakeaways: [
      '2026 yılında teknoloji rollerinde ilk 2 yıldan 5+ yıl kıdeme geçişte net ücret artışı ortalama %85 ile %110 arasında gerçekleşmektedir.',
      'Fintech, savunma sanayii ve global ihracat yapan SaaS şirketleri yerli ajans/KOBİ’lere kıyasla %25–%40 daha yüksek medyan paket sunar.',
      'Yapay zeka entegrasyonu (LLM/MLOps), bulut güvenliği ve yüksek ölçekli backend mimarisi bilen mühendisler ortalamanın üst çeyreğinde (P75+) konumlanmaktadır.',
    ],
    sections: [
      {
        id: 'teknoloji-ozet',
        heading: '1. 2026 Teknoloji Piyasasında Ücret Dağılımı',
        paragraphs: [
          'Türkiye’de yazılım ve teknoloji sektörü, döviz bazlı küresel rekabet ve uzaktan çalışma imkânları nedeniyle diğer birçok sektöre kıyasla daha geniş bir ücret makasına sahiptir. Aynı "Yazılım Mühendisi" unvanıyla çalışan iki kişiden biri P25 bandında yer alırken, ürün geliri döviz olan bir şirkette çalışan benzer kıdemli mühendis P75 veya üzerinde ücret alabilmektedir.',
          'Bu nedenle sektörde tek bir "ortalama maaş" rakamına bakmak yanıltıcıdır. Sağlıklı kıyaslama için P25 (alt çeyrek), P50 (medyan) ve P75 (üst çeyrek) dağılımlarını şirketin iş modeli ve teknoloji yığınıyla birlikte okumak gerekir.',
        ],
        table: {
          headers: ['Rol', 'Junior (0–2 Yıl)', 'Mid (3–5 Yıl)', 'Senior (5–8 Yıl)', 'Lead / Principal'],
          rows: [
            ['Yazılım Mühendisi', '60.000 – 82.000 ₺', '95.000 – 130.000 ₺', '135.000 – 185.000 ₺', '190.000 ₺+'],
            ['Yapay Zeka / ML Mühendisi', '68.000 – 90.000 ₺', '105.000 – 145.000 ₺', '150.000 – 210.000 ₺', '215.000 ₺+'],
            ['DevOps / Cloud Mühendisi', '62.000 – 85.000 ₺', '100.000 – 135.000 ₺', '145.000 – 195.000 ₺', '200.000 ₺+'],
            ['Veri Bilimci', '58.000 – 80.000 ₺', '90.000 – 125.000 ₺', '130.000 – 175.000 ₺', '180.000 ₺+'],
            ['UI/UX Tasarımcı', '48.000 – 68.000 ₺', '75.000 – 105.000 ₺', '110.000 – 150.000 ₺', '155.000 ₺+'],
          ],
        },
      },
      {
        id: 'sirket-segmentleri',
        heading: '2. Şirket Tipine Göre Maaş Makası Neden Açılıyor?',
        paragraphs: [
          'Teknoloji maaşlarını belirleyen en güçlü değişkenlerden biri şirketin gelir modelidir. Bankacılık, e-ticaret devleri, savunma sanayii (ASELSAN/HAVELSAN/ROKETSAN ekosistemi) ve yurt dışına B2B SaaS satan teknoloji firmaları, personel başına ürettikleri katma değer yüksek olduğu için daha rekabetçi nakit maaş ve yan hak bütçelerine sahiptir.',
          'Buna karşılık proje bazlı çalışan küçük yazılım ajanslarında ve teknoloji dışındaki geleneksel şirketlerin iç BT birimlerinde ücretler daha muhafazakâr seyreder. Ancak ajanslarda hızlı çoklu proje deneyimi kazanmak, yeni mezunlar için 2 yıl sonra üst segmente sıçrama basamağı işlevi görür.',
        ],
      },
      {
        id: 'prim-hisse-yan-haklar',
        heading: '3. Baz Maaş Dışındaki Paket Bileşenleri',
        paragraphs: [
          'Kıdemli teknoloji rollerinde yıllık toplam gelirin %15 ila %30’unu baz maaş dışındaki kalemler oluşturabilmektedir. Özellikle Türkiye’deki büyük teknoloji şirketleri ve yabancı merkezli firmalar performans primini ve tamamlayıcı/özel sağlık sigortasını standart sunmaktadır.',
        ],
        bullets: [
          'Yılda 1 ila 3 maaş tutarında performans veya hedef primi (özellikle fintech ve e-ticaret firmalarında).',
          'Eş ve çocukları da kapsayan yatarak + ayakta özel sağlık sigortası.',
          'Teknopark içi şirketlerde gelir vergisi muafiyetinin şirket politikasına göre brüt/net maaşa kısmen veya tamamen yansıtılması.',
          'Ekipman, ev-ofis internet desteği, eğitim/konferans bütçesi ve yemek kartı.',
        ],
      },
      {
        id: '2026-beceri-primi',
        heading: '4. 2026’da En Yüksek Ücret Primi Getiren Yetkinlikler',
        paragraphs: [
          'Sadece tek bir framework veya dil bilmek yerine uçtan uca üretim ortamı sorumluluğu alabilen mühendisler işe alım süreçlerinde öne çıkmaktadır. AI destekli geliştirme süreçlerini güvenli mimariyle birleştiren, yüksek trafikli veritabanı sorgu maliyetini düşüren ve gözlemlenebilirlik (observability) kuran adaylar teklif aşamasında %20’ye varan ek pazarlık gücüne sahiptir.',
        ],
      },
    ],
    relatedProfessionSlugs: [
      { slug: 'yazilim-muhendisi', title: 'Yazılım Mühendisi' },
      { slug: 'yapay-zeka-muhendisi', title: 'Yapay Zeka Mühendisi' },
      { slug: 'devops-muhendisi', title: 'DevOps Mühendisi' },
      { slug: 'siber-guvenlik-uzmani', title: 'Siber Güvenlik Uzmanı' },
    ],
    faq: [
      {
        q: 'Teknopark şirketlerinde çalışmak net maaşı artırır mı?',
        a: '4691 sayılı Kanun kapsamında Ar-Ge/yazılım personeline gelir vergisi teşviki uygulanır. Şirketle "net" anlaştıysanız vergi avantajı işverende kalır; "brüt" veya teşvik yansıtmalı anlaştıysanız net ele geçen tutarınız %10–%18 daha yüksek olabilir.',
      },
      {
        q: 'Junior yazılımcılar için 2026 yılında rekabet nasıl?',
        a: 'Giriş seviyesinde aday sayısı yüksek olduğu için staj, yayında canlı ürün/GitHub portföyü ve temel SQL + test disiplini olmayan başvurular elenmektedir. İlk 1 yıl deneyim eşiği aşıldıktan sonra teklif sayısı hızla artar.',
      },
      {
        q: 'İngilizce bilmek yazılım maaşını ne kadar etkiler?',
        a: 'Teknik dokümantasyon okumanın ötesinde akıcı konuşma (B2+/C1) seviyesindeki mühendisler, yurt dışı merkezli veya global müşteriye çalışan şirketlere erişebildiği için medyan ücretin %30–%60 üzerine çıkabilmektedir.',
      },
    ],
  },
  {
    slug: 'is-gorusmesinde-maas-pazarligi-nasil-yapilir',
    title: 'İş Görüşmesinde Maaş Pazarlığı Nasıl Yapılır? Adım Adım Strateji',
    metaDescription:
      'İK ve teknik mülakatlarda maaş beklentisi sorusuna nasıl yanıt verilir? Piyasa verisiyle teklif yükseltme, çapa atma ve yan hak pazarlığı teknikleri.',
    category: 'Kariyer ve Pazarlık',
    readingTimeMinutes: 6,
    publishedAt: '2026-11-25',
    updatedAt: '2026-12-12',
    excerpt:
      'Mülakatta ilk rakamı söylemekten teklif mektubunu iyileştirmeye kadar, Türkiye iş piyasası dinamiklerine uygun gerçekçi ücret müzakere rehberi.',
    keyTakeaways: [
      'İlk görüşmede tek bir kesin rakam vermek yerine piyasa verisine dayalı bir aralık (P50–P75 bandı) paylaşmak elinizi güçlendirir.',
      'Mevcut maaşınızı paylaşmak zorunda değilseniz odak noktasını "bu pozisyonun piyasa değeri ve sorumluluk kapsamına" çevirin.',
      'Nakit maaş bütçesi tavanına ulaşıldığında imza bonusu, erken zam gözden geçirmesi, prim oranı veya uzaktan çalışma günü üzerinden değer kazanın.',
    ],
    sections: [
      {
        id: 'hazirlik-asamasi',
        heading: '1. Görüşme Öncesi Veri Hazırlığı: Piyasa Bandınızı Bilin',
        paragraphs: [
          'Başarılı bir maaş pazarlığı mülakat masasında değil, görüşmeden önce başlar. Pozisyonunuzun Türkiye genelindeki P25, medyan (P50) ve P75 net ücret aralıklarını; ayrıca yaşadığınız şehrin (İstanbul, Ankara, İzmir vb.) bölgesel katsayısını bilmeden verdiğiniz her rakam ya sizi masada ucuza kapatır ya da bütçe dışı bırakır.',
          'Piyasa.work üzerinden hedeflediğiniz unvanın kariyer basamaklarını ve şehir farkını kontrol ederek gerçekçi üç sayı belirleyin: Asla altına inmeyeceğiniz taban rakam, hedeflediğiniz medyan-üstü aralık ve ideal teklif seviyesi.',
        ],
      },
      {
        id: 'beklenti-sorusu',
        heading: '2. "Maaş Beklentiniz Nedir?" Sorusuna Profesyonel Yanıt',
        paragraphs: [
          'İK görüşmesinin ilk 10 dakikasında rolün kapsamı, ekip büyüklüğü ve yan haklar netleşmeden beklenti sorulduğunda erken bağlayıcı rakam söylemek yaygın bir hatadır. Önce rolün sorumluluklarını ve şirketin yan hak yapısını (yıllık kaç maaş ikramiye, brüt/net düzeni, prim) öğrenmeye çalışın.',
          'Rakam paylaşmanız istendiğinde ise kişisel harcamalarınızdan değil piyasa değerinizden bahsedin: "Benzer sorumluluk ve kıdem seviyesindeki roller için Türkiye piyasasındaki güncel aralığın 95.000 – 115.000 ₺ net bandında olduğunu görüyorum; toplam paket ve yan haklarla birlikte bu aralıkta değerlendirebiliriz" şeklinde net ve veriye dayalı bir çerçeve çizin.',
        ],
        callout: {
          title: 'Kaçınılması Gereken 3 İfade',
          text: '"Siz ne verirseniz olur", "Kiram arttığı için bu kadar istiyorum" ve "Sektörde ne veriliyorsa fark etmez" cümleleri pazarlık gücünüzü sıfırlar. Her zaman ürettiğiniz değer ve piyasa verisi üzerinden konuşun.',
        },
      },
      {
        id: 'teklif-revizyonu',
        heading: '3. Yazılı Teklif Geldikten Sonra Revizyon İsteme',
        paragraphs: [
          'Şirket size yazılı teklif gönderdiğinde artık sizi seçmiş ve mülakat maliyetini üstlenmiş demektir; bu an pazarlık gücünüzün en yüksek olduğu noktadır. Teklif beklediğinizin %10–%15 altındaysa kibar ama net bir gerekçeyle revizyon talep edin.',
          'Eğer İK "pozisyonun maaş skalası en fazla buraya çıkıyor" yanıtını verirse müzakereyi bırakmayın; nakit dışı veya dönem içi iyileştirme seçeneklerini masaya getirin:',
        ],
        bullets: [
          '6. ayda performans bazlı ara maaş güncellemesi maddesi talep etmek.',
          'Tek seferlik işe başlangıç primi (Sign-on Bonus) istemek.',
          'Yıllık izin gün sayısında veya haftalık hibrit/uzaktan çalışma günlerinde esneklik sağlamak.',
          'Eğitim, sertifikasyon veya konferans bütçesi tanımlatmak.',
        ],
      },
    ],
    relatedProfessionSlugs: [
      { slug: 'urun-yoneticisi', title: 'Ürün Yöneticisi' },
      { slug: 'kurumsal-avukat', title: 'Kurumsal Avukat' },
      { slug: 'endustri-muhendisi', title: 'Endüstri Mühendisi' },
    ],
    faq: [
      {
        q: 'Teklifte pazarlık yaparsam iş teklifini geri çekerler mi?',
        a: 'Saygılı, veriye dayalı ve makul (%10–%20 aralığında) yapılan karşı tekliflerde kurumsal şirketler teklifi geri çekmez; en kötü ihtimalle bütçe sınırlarının son olduğunu nazikçe iletirler.',
      },
      {
        q: 'Mevcut maaşımı sorduklarında söylemek zorunda mıyım?',
        a: 'Yasal bir zorunluluğunuz yoktur. "Mevcut şirketimdeki paketim geçmiş koşullara göre şekillenmişti; bu görüşmede yeni rolün kapsamı ve piyasa standartları üzerinden konuşmayı tercih ederim" diyebilirsiniz.',
      },
      {
        q: 'Teklifi değerlendirmek için kaç gün süre isteyebilirim?',
        a: 'Kurumsal süreçlerde 2 ila 4 iş günü düşünme ve karşılaştırma süresi istemek son derece doğaldır.',
      },
    ],
  },
  {
    slug: '2026-turkiye-muhendislik-maaslari-karsilastirma-rehberi',
    title: '2026 Türkiye Mühendislik Maaşları: Makine, İnşaat, Elektrik ve Endüstri Kıyaslaması',
    metaDescription:
      'Türkiye’de geleneksel mühendislik dallarının 2026 net maaş dağılımları, TMMOB oda & imza yetkisi farkları, savunma sanayii ve şantiye primleri.',
    category: 'Sektör Raporları',
    readingTimeMinutes: 7,
    publishedAt: '2026-11-28',
    updatedAt: '2026-12-12',
    excerpt:
      'Makine, İnşaat, Elektrik-Elektronik ve Endüstri mühendislerinin 2026 yılı piyasa medyanları, savunma sanayii ile üretim/şantiye sektörleri arasındaki ücret farkları.',
    keyTakeaways: [
      'Aynı mühendislik diplomasına sahip çalışanlar arasında sektöre (Savunma/Enerji vs. KOBİ/Taşeron) göre %45’e varan ücret farkı oluşmaktadır.',
      '3458 sayılı Kanun kapsamındaki TMMOB oda kaydı ve SMM imza yetkisi proje/şantiye rollerinde ek sorumluluk ve gelir getirir.',
      'Gömülü sistem, FEA/CFD simülasyon, SAP/ERP ve yüksek gerilim trafo işletme sorumluluğu gibi niş yetkinlikler maaşı üst çeyreğe taşır.',
    ],
    sections: [
      {
        id: 'muhendislik-kiyas',
        heading: '1. Mühendislik Dalları Arasında 2026 Ücret Dengesi',
        paragraphs: [
          'Türkiye’de mühendislik maaşları uzun yıllar birbirine yakın seyretse de son dönemde savunma sanayii yatırımları, yenilenebilir enerji projeleri ve endüstriyel otomasyon ihtiyacı nedeniyle branşlar ve alt uzmanlıklar arasında belirgin ayrışmalar oluşmuştur.',
          'Özellikle Elektrik-Elektronik Mühendisliği içinde gömülü yazılım ve PLC/SCADA otomasyonu bilenler yazılım sektörüne yakın ücretlere erişirken; Makine Mühendisliği tarafında ileri ANSYS/CFD analiz uzmanları ve Endüstri Mühendisliği tarafında veri/tedarik zinciri analistleri medyanın üzerinde kazanmaktadır.',
        ],
        table: {
          headers: ['Branş', 'P25 Alt Dilim', 'Türkiye Medyan (P50)', 'P75 Üst Dilim', 'Öne Çıkan Yüksek Ücretli Alan'],
          rows: [
            ['Makine Mühendisi', '62.000 ₺', '85.000 ₺', '118.000 ₺', 'Savunma, FEA/CFD, Ar-Ge Tasarım'],
            ['Elektrik-Elektronik Müh.', '64.000 ₺', '88.000 ₺', '125.000 ₺', 'Gömülü Sistem, YG Trafo, SCADA'],
            ['Endüstri Mühendisi', '60.000 ₺', '82.000 ₺', '115.000 ₺', 'Tedarik Zinciri, SAP, İş Analitiği'],
            ['İnşaat Mühendisi', '56.000 ₺', '78.000 ₺', '112.000 ₺', 'Büyük Altyapı, BIM, Yurt Dışı Şantiye'],
          ],
        },
      },
      {
        id: 'imza-yetkisi-ve-odalar',
        heading: '2. Yasal İmza Yetkisi, SMM Belgesi ve Şantiye Şefliği',
        paragraphs: [
          'Yazılım dışındaki klasik mühendislik alanlarını diğer mesleklerden ayıran en temel özellik 3458 sayılı Mühendislik ve Mimarlık Hakkında Kanun ve ilgili yapı/tesisat yönetmelikleridir. Statik proje, mekanik tesisat, elektrik kuvvetli akım veya şantiye şefliği imza yetkisi yalnızca ilgili lisans diploması ve TMMOB oda tesciline sahip mühendislere aittir.',
          'Özellikle Yüksek Gerilim (YG) Tesislerinde İşletme Sorumluluğu belgesine sahip Elektrik Mühendisleri veya aktif şantiye şefliği sorumluluğu alan İnşaat Mühendisleri, yasal sorumluluk karşılığında ek ücret veya danışmanlık geliri elde edebilmektedir.',
        ],
      },
      {
        id: 'saha-vs-ofis',
        heading: '3. Üretim/Şantiye Sahası vs. Kurumsal Ofis/Ar-Ge Dengesi',
        paragraphs: [
          'Kariyerin ilk 2–3 yılında sahada (fabrika üretim hattı veya şantiye) çalışmak pratik mühendislik reflekslerini geliştirir; ancak uzun vadede çalışma saatleri ve lokasyon koşulları nedeniyle birçok mühendis Ar-Ge merkezlerine, teknik satışa veya proje yönetimi rollerine geçiş yapmaktadır. Yurt dışı müteahhitlik şantiyelerinde çalışan mühendisler ise döviz cinsinden harcırah ve konaklama desteği sayesinde net birikim açısından en yüksek seviyeye ulaşır.',
        ],
      },
    ],
    relatedProfessionSlugs: [
      { slug: 'makine-muhendisi', title: 'Makine Mühendisi' },
      { slug: 'elektrik-elektronik-muhendisi', title: 'Elektrik-Elektronik Mühendisi' },
      { slug: 'insaat-muhendisi', title: 'İnşaat Mühendisi' },
      { slug: 'endustri-muhendisi', title: 'Endüstri Mühendisi' },
    ],
    faq: [
      {
        q: 'Yeni mezun bir mühendis 2026’da hangi ücret bandından başlar?',
        a: 'Anadolu’daki KOBİ’lerde başlangıç maaşları 42.000–52.000 ₺ bandında seyrederken, büyük sanayi kuruluşları, enerji firmaları ve savunma sanayii şirketlerinde yeni mezun başlangıç ücretleri 58.000–75.000 ₺ seviyesine ulaşmaktadır.',
      },
      {
        q: 'Yüksek lisans yapmak mühendis maaşını doğrudan artırır mı?',
        a: 'Ar-Ge merkezleri ve savunma sanayiinde yüksek lisans derecesi terfi ve ek katsayı avantajı sağlar; ancak özel sektörde maaş artışını asıl belirleyen şey somut proje deneyimi ve kullanılan mühendislik yazılımlarıdır.',
      },
    ],
  },
  {
    slug: 'yeni-mezunlar-icin-ilk-is-ve-maas-rehberi-2026',
    title: 'Yeni Mezunlar İçin İlk İş ve Maaş Rehberi (2026)',
    metaDescription:
      'Üniversiteden yeni mezun olan adaylar için 2026 başlangıç maaş beklentileri, uzun dönem stajın etkisi, ilk CV stratejisi ve bölüm dışı kariyer geçişleri.',
    category: 'Kariyer ve Pazarlık',
    readingTimeMinutes: 6,
    publishedAt: '2026-12-01',
    updatedAt: '2026-12-12',
    excerpt:
      'Mezuniyet sonrası ilk teklifi değerlendirirken asgari–P25 aralığını doğru okumak, uzun dönem staj dönüşümleri ve ilk 2 yılda hızlı ücret artışı stratejileri.',
    keyTakeaways: [
      'Yeni mezunların ilk 6–12 ayındaki temel amacı en yüksek başlangıç maaşından ziyade güçlü öğrenme eğrisi ve kurumsal referans kazanmaktır.',
      'Uzun dönem (6+ ay) staj yapan mezunlar, hiç stajı olmayan adaylara kıyasla %15–%25 daha yüksek ilk teklif ve 3 kat daha hızlı dönüş almaktadır.',
      'Türkiye’de özellikle yazılım, ürün, dijital pazarlama ve satış rollerinin %60’a yakını farklı fakülte mezunlarından beslenmektedir.',
    ],
    sections: [
      {
        id: 'baslangic-beklentisi',
        heading: '1. Yeni Mezun Maaşları Nasıl Oluşur?',
        paragraphs: [
          'Yeni mezun (0–1 yıl) adayların en sık düştüğü tuzak, mesleğin Türkiye medyan maaşını (genellikle 3–5 yıl deneyimli Mid-Level çalışanları temsil eder) kendi ilk iş beklentisi sanmaktır. Piyasa.work verilerinde de görüleceği üzere Junior / Başlangıç seviyesi maaşları genellikle mesleğin medyan ücretinin %65–%75’i civarından başlar.',
          'Ancak ilk 18–24 ay doğru projelerde deneyim kazanıldığında, ilk iş değişikliğinde %40 ile %60 arasında bir ücret sıçraması yakalamak oldukça yaygındır.',
        ],
      },
      {
        id: 'staj-ve-portfolyo',
        heading: '2. "Deneyimsiz Yeni Mezun" Paradoksu Nasıl Aşılır?',
        paragraphs: [
          'İşverenlerin "1–2 yıl deneyimli yeni mezun" ilanları öğrencilerin motivasyonunu düşürse de şirketlerin bu ifadeyle aradığı şey genellikle okul dışı somut üretimdir. Mezun olmadan veya mezuniyetin hemen ardından tamamladığınız uzun dönem stajlar, bitirme projeleri ve sektörel araç sertifikaları bu açığı kapatır.',
        ],
        bullets: [
          'Mühendislik ve tasarımda mutlaka görsel/teknik bir portföy (GitHub, Behance, CAD render arşivi) hazırlayın.',
          'İktisat, işletme ve sosyal bilimlerde ileri Excel (Pivot, Power Query, XLOOKUP), temel SQL ve bir BI aracını (Power BI) CV’ye somut çıktıyla ekleyin.',
          'Başvurularda genel CV yerine, ilandaki anahtar kelimelere uyarlanmış 1 sayfalık net özgeçmiş kullanın.',
        ],
      },
      {
        id: 'bolum-disi-kariyer',
        heading: '3. Kendi Bölümüm Dışında Bir Alanda Çalışabilir miyim?',
        paragraphs: [
          'Tıp, Hukuk, Eczacılık, Mimarlık ve imza yetkili Mühendislik dalları kanuni diploma şartına tabidir. Bunun dışındaki çok geniş bir alanda — özellikle dijital pazarlama, veri analitiği, ürün yönetimi, iş geliştirme, insan kaynakları ve yazılım geliştirme rollerinde — şirketler diploma adından çok analitik düşünme, İngilizce seviyesi ve somut becerilere bakar.',
          'Hangi bölüm mezunlarının hangi mesleklere yöneldiğini incelemek için Piyasa.work Bölüm Rehberi (/hangi-bolum-ne-is-yapar) atlasından faydalanabilirsiniz.',
        ],
      },
    ],
    relatedProfessionSlugs: [
      { slug: 'yazilim-muhendisi', title: 'Yazılım Mühendisi' },
      { slug: 'endustri-muhendisi', title: 'Endüstri Mühendisi' },
      { slug: 'urun-yoneticisi', title: 'Ürün Yöneticisi' },
    ],
    faq: [
      {
        q: 'İlk işimde maaş beklentim düşük kalırsa ileride hep düşük mü kalır?',
        a: 'Hayır. İlk 1–2 yıl sonunda edindiğiniz becerilerle yeni bir şirkete geçtiğinizde ücretiniz yeni şirketin piyasa skalasına göre yeniden belirlenir.',
      },
      {
        q: 'MT (Management Trainee) programlarına başvurmak mantıklı mı?',
        a: 'Evet. Büyük holdinglerin ve bankaların MT programları yapılandırılmış rotasyon, mentorluk ve hızlı terfi imkânı sunduğu için yeni mezunlar adına en verimli başlangıç kanallarından biridir.',
      },
    ],
  },
  {
    slug: 'kidem-ve-ihbar-tazminati-hesaplama-rehberi-2026',
    title: 'Kıdem ve İhbar Tazminatı Hesaplama Rehberi (2026 İş Hukuku)',
    metaDescription:
      'Kıdem tazminatı nasıl hesaplanır? Giydirilmiş brüt ücret nedir, hangi durumlarda kıdem ve ihbar tazminatı hak edilir, istifa halinde tazminat alınabilir mi?',
    category: 'İş Hukuku',
    readingTimeMinutes: 7,
    publishedAt: '2026-12-03',
    updatedAt: '2026-12-12',
    excerpt:
      'Çalışanların en temel yasal güvencesi olan kıdem ve ihbar tazminatının giydirilmiş brüt ücret üzerinden hesabı, tavan uygulaması ve istisnalar.',
    keyTakeaways: [
      'Kıdem tazminatı aynı işverene bağlı en az 1 yıl çalışma şartıyla, her tam yıl için 30 günlük "giydirilmiş brüt ücret" üzerinden hesaplanır.',
      'Giydirilmiş brüt ücrete düzenli ödenen yemek, yol, ikramiye ve yakacak gibi süreklilik arz eden menfaatler de eklenir.',
      'İhbar süreleri kıdeme göre 2, 4, 6 ve 8 haftadır; bu süreye uymadan işten çıkaran veya çıkartan taraf ihbar tazminatı ödemekle yükümlüdür.',
    ],
    sections: [
      {
        id: 'kidem-sartlari',
        heading: '1. Kıdem Tazminatına Hak Kazanma Şartları',
        paragraphs: [
          '1475 sayılı İş Kanunu’nun yürürlükteki 14. maddesi uyarınca kıdem tazminatı alabilmenin ilk şartı aynı işverenin bir veya değişik işyerlerinde en az 1 tam yıl çalışmış olmaktır. İşverenin haklı bir neden olmaksızın iş sözleşmesini feshetmesi veya çalışanın İş Kanunu md. 24 kapsamında haklı nedenle (örneğin maaşın ödenmemesi, SGK priminin eksik yatırılması, sağlık veya ahlak-iyi niyet kurallarına aykırılık) fesih yapması halinde kıdem tazminatı doğar.',
          'Bunun dışında askerlik, emeklilik, yaş dışındaki emeklilik şartlarının (prim günü ve sigortalılık süresi) tamamlanması veya kadın çalışanın evlilik tarihinden itibaren 1 yıl içinde işten ayrılması gibi özel yasal hallerde de istifa edilmesine rağmen kıdem tazminatı hakkı saklıdır.',
        ],
      },
      {
        id: 'giydirilmis-brut',
        heading: '2. Giydirilmiş Brüt Ücret ve Kıdem Tazminatı Tavanı',
        paragraphs: [
          'Kıdem tazminatı çıplak maaş üzerinden değil, "giydirilmiş brüt ücret" üzerinden hesaplanır. Düzenli olarak her ay ödenen yemek yardımı, servis/yol ücreti, sabit ikramiye (örneğin yılda 2 maaş ikramiyenin aylık brüt ortalaması) ve düzenli primlerin brüt karşılığı aylık brüt maaşa eklenir.',
          'Ancak devlet her yıl Ocak ve Temmuz aylarında bir "Kıdem Tazminatı Tavanı" belirler. Giydirilmiş brüt ücretiniz bu tavanın üzerinde olsa dahi, her çalışma yılı için ödenecek tutar yasal tavanla sınırlandırılır (işveren isterse sözleşmeyle tavan üstü ödeme yapabilir). Kıdem tazminatından yalnızca binde 7,59 damga vergisi kesilir; gelir vergisi ve SGK kesilmez.',
        ],
      },
      {
        id: 'ihbar-sureleri',
        heading: '3. İhbar Süreleri ve İhbar Tazminatı Tablosu',
        paragraphs: [
          'Belirsiz süreli iş sözleşmesini fesheden tarafın (hem işçi hem işveren) karşı tarafa önceden yazılı bildirimde bulunması gerekir. İhbar süresine uyulmaması halinde, bildirim süresine ait giydirilmiş brüt ücret tutarında ihbar tazminatı doğar. Haklı nedenle derhal fesihte ise ihbar tazminatı ödenmez.',
        ],
        table: {
          headers: ['İşyerindeki Çalışma Süresi', 'Yasal İhbar Süresi', 'İhbar Tazminatı (Giydirilmiş Brüt)'],
          rows: [
            ['6 aydan az sürmüşse', '2 hafta', '14 günlük ücret'],
            ['6 ay – 1,5 yıl arası', '4 hafta', '28 günlük ücret'],
            ['1,5 yıl – 3 yıl arası', '6 hafta', '42 günlük ücret'],
            ['3 yıldan fazla sürmüşse', '8 hafta', '56 günlük ücret'],
          ],
        },
      },
    ],
    relatedProfessionSlugs: [
      { slug: 'kurumsal-avukat', title: 'Kurumsal Avukat' },
      { slug: 'mali-musavir', title: 'Mali Müşavir (SMMM)' },
    ],
    faq: [
      {
        q: 'Kendi isteğimle istifa edersem kıdem tazminatı alabilir miyim?',
        a: 'Standart istifada kıdem tazminatı alınamaz. Ancak haklı nedenle fesih, askerlik, evlilik (kadın çalışan için 1 yıl içinde) veya emeklilik/prim günü tamamlama şartları oluşmuşsa alınabilir.',
      },
      {
        q: 'Kullanmadığım yıllık izinlerin ücreti işten ayrılırken ödenir mi?',
        a: 'Evet. İşten ayrılma şekliniz (istifa dahil) ne olursa olsun, hak edip kullanmadığınız yıllık izin günlerinin karşılığı son çıplak brüt ücretiniz üzerinden ödenmek zorundadır.',
      },
    ],
  },
  {
    slug: 'turkiyede-yan-haklar-ve-toplam-ucret-paketi-rehberi',
    title: 'Türkiye’de Yan Haklar ve Gerçek Toplam Ücret Paketi (Total Compensation)',
    metaDescription:
      'Özel sağlık sigortası, yemek kartı, yakıt/ulaşım, bireysel emeklilik (BES) ve ikramiyeler aylık net maaşınıza gerçekte ne kadar değer katar?',
    category: 'Maaş ve Vergi',
    readingTimeMinutes: 6,
    publishedAt: '2026-12-05',
    updatedAt: '2026-12-12',
    excerpt:
      'İki iş teklifini sadece aylık nakit maaş üzerinden kıyaslamak neden hatalıdır? Yan hakların gerçek nakit karşılığını hesaplama rehberi.',
    keyTakeaways: [
      'Aynı nakit maaşı veren iki şirketten yan hakları güçlü olanı yıllık toplam refahta %15–%25 daha avantajlı olabilir.',
      'Aile kapsamlı Özel Sağlık Sigortası, tam günlük yemek kartı ve işveren katkılı BES, vergi avantajı nedeniyle doğrudan nakit zammından daha verimli değer üretebilir.',
      'Piyasa.work meslek sayfalarındaki Toplam Ücret Paketi aracını kullanarak yan haklarınızın yıllık gerçek karşılığını ölçebilirsiniz.',
    ],
    sections: [
      {
        id: 'yan-hak-ekonomisi',
        heading: '1. Yan Haklar Neden Nakit Maaş Kadar Önemlidir?',
        paragraphs: [
          'Türkiye’de özellikle yüksek enflasyon ve artan sağlık/ulaşım giderleri ortamında yan haklar bir lüks değil, doğrudan hane bütçesini koruyan finansal kalkan haline gelmiştir. İki şirket de size 80.000 ₺ net maaş teklif ettiğinde; biri yemek, servis ve özel sağlık sigortası sunuyorsa diğeri ise sunmuyorsa aylık gerçek alım gücünüz arasında 15.000–25.000 ₺ fark oluşabilir.',
          'Şirketler açısından da yemek kartı ve özel sağlık sigortası gibi belirli limitlere kadar SGK/vergi istisnasına tabi kalemler, çalışana aynı net değeri brüt maaş artışına kıyasla daha düşük maliyetle ulaştırma imkânı verir.',
        ],
      },
      {
        id: 'baslica-kalemler',
        heading: '2. En Değerli 5 Yan Hak ve 2026 Piyasa Karşılıkları',
        paragraphs: [
          'Teklif karşılaştırırken yalnızca "var / yok" diye bakmak yerine her yan hakkın kapsama alanını ve piyasa değerini mutlaka sorgulayın:',
        ],
        table: {
          headers: ['Yan Hak Kalemi', 'Dikkat Edilecek Detay', 'Değer Etkisi'],
          rows: [
            ['Özel Sağlık Sigortası (ÖSS)', 'Ayakta + yatarak mı, eş/çocuk dahil mi?', 'Çok Yüksek (ailede yıllık büyük tasarruf)'],
            ['Yemek Kartı / Kurumsal Yemek', 'Günlük tutar ve izinli/uzaktan günlerde yatıyor mu?', 'Yüksek (doğrudan nakit ikamesi)'],
            ['Performans Primi / 13–14. Maaş', 'Garanti ikramiye mi, KPI’a bağlı prim mi?', 'Yüksek (%8 – %25 ek yıllık gelir)'],
            ['İşveren Katkılı BES', 'İşveren eşleşme oranı (%3–%5 vb.) ve hak ediş süresi', 'Orta-Yüksek (uzun vadeli birikim)'],
            ['Hibrit / Uzaktan Çalışma', 'Haftada kaç gün ofis, yol/ev internet desteği var mı?', 'Yüksek (zaman + ulaşım tasarrufu)'],
          ],
        },
      },
      {
        id: 'teklif-kiyas-formulu',
        heading: '3. Teklifleri Elma-Elma Kıyaslama Formülü',
        paragraphs: [
          'Bir iş teklifini değerlendirirken "12 Aylık Toplam Net Nakit + Garanti İkramiyeler + Zorunlu Harcamalarınızı Karşılayan Yan Hakların Piyasa Bedeli" toplamını çıkarıp 12’ye bölün. Örneğin ofise her gün kendi aracınızla veya toplu taşımayla gitmek zorunda kalacağınız bir iş ile haftada 3 gün evden çalışılan bir işin aylık ulaşım ve zaman maliyeti ciddi biçimde farklıdır.',
        ],
      },
    ],
    relatedProfessionSlugs: [
      { slug: 'insan-kaynaklari-uzmani', title: 'İnsan Kaynakları Uzmanı' },
      { slug: 'urun-yoneticisi', title: 'Ürün Yöneticisi' },
      { slug: 'yazilim-muhendisi', title: 'Yazılım Mühendisi' },
    ],
    faq: [
      {
        q: 'Tamamlayıcı Sağlık Sigortası (TSS) ile Özel Sağlık Sigortası (ÖSS) arasındaki fark nedir?',
        a: 'TSS yalnızca SGK anlaşmalı özel hastanelerde geçerlidir ve fark ücretini karşılar; ÖSS ise SGK şartı olmadan tüm anlaşmalı özel hastanelerde ve daha geniş networkte geçerlidir, prim bedeli de daha yüksektir.',
      },
      {
        q: 'Garanti ikramiye ile performans primi aynı şey midir?',
        a: 'Hayır. 13. veya 14. maaş gibi "garanti ikramiyeler" sözleşmeye bağlı düzenli ödemedir ve kıdem hesabına da girer; performans primi ise şirket ve bireysel hedeflere bağlı olup garanti edilmeyebilir.',
      },
    ],
  },
  {
    slug: 'sehirler-arasi-maas-ve-alim-gucu-istanbul-ankara-izmir-2026',
    title: 'Şehirler Arası Maaş ve Alım Gücü: İstanbul, Ankara, İzmir ve Anadolu (2026)',
    metaDescription:
      'İstanbul’da daha yüksek maaş almak gerçekten daha iyi bir yaşam standardı sağlar mı? TÜİK bölgesel katsayıları, konut kira dengesi ve alım gücü analizi.',
    category: 'Maaş ve Vergi',
    readingTimeMinutes: 6,
    publishedAt: '2026-12-07',
    updatedAt: '2026-12-12',
    excerpt:
      'Büyükşehirlerdeki +%18’lik maaş primi konut kirası ve ulaşım giderleri düşüldüğünde ne kadar gerçek tasarrufa dönüşüyor? 81 il perspektifi.',
    keyTakeaways: [
      'İstanbul ortalama maaşlarda Türkiye genelinin +%18 üzerinde olsa da, konut kirası ve ulaşım giderleri bu farkın önemli bir kısmını eritmektedir.',
      'Ankara (savunma/kamu/teknokent) ve Kocaeli/Bursa (sanayi üssü) görece daha dengeli kira–maaş oranıyla net birikim açısından öne çıkmaktadır.',
      'İstanbul merkezli bir şirkette uzaktan çalışarak Anadolu’nun yaşam maliyeti düşük bir şehrinde yaşamak 2026’da en yüksek alım gücü modelidir.',
    ],
    sections: [
      {
        id: 'nominal-vs-reel',
        heading: '1. Nominal Maaş mı, Kira Sonrası Net Tasarruf mu?',
        paragraphs: [
          'Kariyer kararlarında sık yapılan hata, iki farklı şehirdeki teklifi yalnızca nominal net maaşa bakarak değerlendirmektir. Oysa TÜİK İBBS Düzey-2 bölgesel satın alma gücü paritesi verileri, Türkiye’deki en büyük maliyet kaleminin konut kirası ve ulaşım olduğunu açıkça göstermektedir.',
          'İstanbul’da Türkiye ortalamasının %18 üzerinde ücret alan bir uzman, aynı standartta bir 2+1 konut için Anadolu’daki bir ile kıyasla %80 ile %140 daha fazla kira ödeyebilmektedir. Dolayısıyla taşınma kararında "Maaş Farkı – (Kira Farkı + Ulaşım Farkı)" hesabı yapılmalıdır.',
        ],
        table: {
          headers: ['Şehir', 'TÜİK Maaş Katsayısı', 'Güçlü Olduğu Sektörler', 'Alım Gücü / Kira Dengesi'],
          rows: [
            ['İstanbul', '1.18x (+%18)', 'Finans, Teknoloji, Medya, Genel Merkezler', 'En yüksek maaş, en yüksek kira baskısı'],
            ['Kocaeli', '1.08x (+%8)', 'Otomotiv, Kimya, Ağır Sanayi, Lojistik', 'Yüksek sanayi maaşı + dengeli yaşam maliyeti'],
            ['Ankara', '1.06x (+%6)', 'Savunma Sanayii, Teknokentler, Kamu/Hukuk', 'Güçlü ücret istikrarı + orta-yüksek kira'],
            ['İzmir', '1.04x (+%4)', 'Yazılım, Liman/Dış Ticaret, Enerji, Hizmet', 'Yüksek yaşam kalitesi + artan kira maliyeti'],
            ['Bursa', '1.02x (+%2)', 'Otomotiv, Tekstil, Makine İmalat', 'Güçlü üretim istihdamı + dengeli gider'],
            ['Eskişehir / Antalya', '0.96x – 0.98x', 'Havacılık/Üretim (Eskişehir), Turizm/Hizmet', 'Uygun ulaşım ve görece dengeli giderler'],
          ],
        },
      },
      {
        id: 'tasinma-karari',
        heading: '2. Ne Zaman Metropole Taşınmak Mantıklıdır?',
        paragraphs: [
          'Kariyerin ilk 3–4 yılında İstanbul, Ankara veya İzmir’de bulunmak sadece anlık maaş için değil; kurumsal ağ (network), büyük ölçekli projelere erişim ve gelecekteki terfi hızı açısından ciddi bir kaldıraç sağlar. Ancak kıdemli seviyeye ulaştıktan sonra hibrit/uzaktan çalışma seçenekleriyle yaşam maliyeti daha düşük illerde yaşamak veya Anadolu’daki organize sanayi bölgelerinde yönetici rollerine geçmek net birikimi hızla artırır.',
        ],
      },
    ],
    relatedProfessionSlugs: [
      { slug: 'yazilim-muhendisi', title: 'Yazılım Mühendisi' },
      { slug: 'makine-muhendisi', title: 'Makine Mühendisi' },
      { slug: 'insaat-muhendisi', title: 'İnşaat Mühendisi' },
    ],
    faq: [
      {
        q: 'Anadolu’daki fabrikalarda mühendis maaşları neden bazen İstanbul’a yakın oluyor?',
        a: 'Nitelikli teknik personeli büyükşehirden sanayi bölgesine çekebilmek için Anadolu’daki büyük fabrikalar rekabetçi maaşın yanında lojman, servis veya kira desteği sunabilmektedir.',
      },
      {
        q: 'Piyasa.work şehir çarpanları nasıl hesaplanıyor?',
        a: 'Her meslek sayfasında bulunan 81 İl Maaş Analizi aracı, TÜİK bölgesel kazanç endeksleri ve yerel piyasa verilerini temel alarak her il için uyarlanmış tahmin üretir.',
      },
    ],
  },
  {
    slug: 'uzaktan-calisma-ve-yurt-disina-dovizle-calisma-rehberi',
    title: 'Uzaktan Çalışma ve Yurt Dışına Dövizle Çalışma Rehberi (B2B & Şahıs Şirketi)',
    metaDescription:
      'Türkiye’den yurt dışındaki şirketlere uzaktan (remote) çalışanlar için dövizli maaş beklentileri, %80 yurtdışı yazılım/tasarım kazanç istisnası ve faturalama.',
    category: 'Kariyer ve Pazarlık',
    readingTimeMinutes: 7,
    publishedAt: '2026-12-09',
    updatedAt: '2026-12-12',
    excerpt:
      'Yabancı şirketlere Türkiye’den B2B sözleşmeyle çalışırken şahıs şirketi maliyetleri, %80 gelir vergisi istisnası ve net gelir hesabı.',
    keyTakeaways: [
      'Yurt dışına Türkiye’den uzaktan çalışan profesyoneller yerli medyanın %50–%100 üzerinde brüt gelire ulaşabilir; ancak SGK, vergi, izin ve ekipman maliyetini kendileri yönetir.',
      'Yazılım, mühendislik, mimarlık, tasarım ve veri analizi gibi yurt dışına sunulan hizmetlerde şartlar sağlandığında %80 gelir vergisi kazanç istisnası uygulanabilmektedir.',
      'Dövizli B2B sözleşme teklifini yerli bordrolu (SGK’lı) bir teklifle kıyaslarken kıdem tazminatı, yıllık ücretli izin ve özel sigorta eksikliğini mutlaka hesaba katın.',
    ],
    sections: [
      {
        id: 'bordrolu-vs-b2b',
        heading: '1. Yerli Bordrolu İş vs. Yurt Dışına B2B Kontrat',
        paragraphs: [
          'Avrupa ve ABD merkezli şirketler Türkiye’de tüzel kişiliği (şubesi) olmadığında çalışanları doğrudan SSK/4A bordrosuna alamaz; bunun yerine B2B "Independent Contractor" sözleşmesiyle fatura kesmenizi isterler (veya Deel/Remote.com gibi EOR platformları kullanırlar).',
          'B2B modelinde fatura kesebilmek için Türkiye’de bir şahıs şirketi (veya limited şirket) kurmanız, aylık Bağ-Kur primi, mali müşavir ücreti, damga vergisi ve geçici/gelir vergisi ödemeniz gerekir. Ayrıca yasal olarak İş Kanunu kapsamındaki kıdem/ihbar tazminatınız yoktur; ücretli izin ve resmi tatil günleri sözleşmenize ayrıca yazılmalıdır.',
        ],
      },
      {
        id: 'yuzde-80-istisnasi',
        heading: '2. Yurt Dışına Hizmet İhracatında %80 Gelir Vergisi İstisnası ve KDV',
        paragraphs: [
          'Türkiye’den yurt dışındaki müşterilere verilen ve yurt dışında yararlanılan yazılım, tasarım, mühendislik, mimarlık, veri analizi ve tıbbi raporlama gibi hizmetler "Hizmet İhracatı" kapsamına girebilir. Yasal şartlar (faturanın yurt dışı mukimi firmaya kesilmesi, hizmetten yurt dışında faydalanılması, bedelin döviz olarak Türkiye’ye getirilmesi ve ilgili NACE koduna sahip olunması) sağlandığında:',
        ],
        bullets: [
          'Kesilen fatura KDV’den istisna tutulur (%0 KDV).',
          'Elde edilen safi kazancın %80’i gelir vergisinden istisna edilebilir; vergi yalnızca kalan %20’lik kısım üzerinden hesaplanır.',
          'Bu teşvikten yararlanmadan önce mutlaka faaliyet kodunuzu (NACE) ve sözleşme metninizi bir Serbest Muhasebeci Mali Müşavir (SMMM) ile teyit edin.',
        ],
      },
      {
        id: 'teklif-hesabi',
        heading: '3. B2B Döviz Teklifi Kabul Etmeden Önce Sorulacak 4 Soru',
        paragraphs: [
          'Aylık 4.000 USD brüt B2B teklif, ilk bakışta cazip görünse de kendi verginiz, Bağ-Kur’unuz, özel sağlık sigortanız, bilgisayar yenileme gideriniz ve izin dönemleriniz hesaba katıldığında net ele geçen tutar farklılaşır. İmza öncesi şu 4 maddeyi sözleşmeye ekletin: yıllık ücretli izin gün sayısı (ör. 20 gün), Türkiye resmi tatilleri, fesih bildirim süresi (en az 30 gün) ve ödeme vadesi.',
        ],
      },
    ],
    relatedProfessionSlugs: [
      { slug: 'yazilim-muhendisi', title: 'Yazılım Mühendisi' },
      { slug: 'ui-ux-tasarimci', title: 'UI/UX Tasarımcı' },
      { slug: 'mali-musavir', title: 'Mali Müşavir (SMMM)' },
    ],
    faq: [
      {
        q: 'Yurt dışına çalışırken 29 yaş altı Genç Girişimci desteğinden yararlanabilir miyim?',
        a: 'Mevzuat güncellemelerine göre değişen teşvik şartlarını (vergi istisnası veya Bağ-Kur desteği durumunu) şirket kuruluşu öncesinde güncel Mali Müşavirinizle teyit etmeniz önemlidir.',
      },
      {
        q: 'Yurt dışı firması EOR (Deel / Remote.com) üzerinden Türk Lirası bordro teklif ederse hangisi daha iyi?',
        a: 'EOR üzerinden 4A SGK’lı çalışmak kıdem, ihbar ve yıllık izin güvencesi verir; ancak brüt maaş üzerinden normal gelir vergisi dilimlerine tabi olursunuz. Net ele geçen açısından %80 istisnalı şahıs şirketi genelde daha yüksek net bırakır, bordro ise iş güvencesi sunar.',
      },
    ],
  },
  {
    slug: 'saglik-hukuk-ve-finans-sektorlerinde-kariyer-ve-ucret-dinamikleri-2026',
    title: 'Sağlık, Hukuk ve Finans Sektörlerinde Kariyer ve Ücret Dinamikleri (2026)',
    metaDescription:
      'Regülasyona tabi mesleklerde (Hekim, Diş Hekimi, Eczacı, Avukat, Mali Müşavir) ücret yapısı: sabit maaş + ciro/performans primi ve kendi ofisini açma eşiği.',
    category: 'Sektör Raporları',
    readingTimeMinutes: 7,
    publishedAt: '2026-12-10',
    updatedAt: '2026-12-12',
    excerpt:
      'Diploma ve ruhsat gerektiren regüle mesleklerde sabit maaşlı kurumsal çalışma ile serbest/hak edişli model arasındaki kazanç farkları.',
    keyTakeaways: [
      'Sağlık, Hukuk ve Mali Müşavirlik alanlarında yalnızca lisans diploması yeterli değildir; TUS/DUS, baro stajı veya SMMM ruhsatı gibi yasal aşamalar ücret sıçramasını belirler.',
      'Özel hastanelerde çalışan hekim ve diş hekimlerinde gelirin büyük kısmı sabit maaştan çok "işlem/ciro hak edişi" (yüzde payı) üzerinden oluşur.',
      'Kurumsal şirket içi avukatlar (In-house) düzenli maaş ve yan hak istikrarı sunarken, serbest hukuk/mali müşavirlik bürolarında ölçek büyüdükçe tavan gelir sınırsızlaşır.',
    ],
    sections: [
      {
        id: 'regule-meslek-farki',
        heading: '1. Yasal Ruhsatlı Mesleklerde Kariyer Bariyeri ve Gelir Güvencesi',
        paragraphs: [
          'Türkiye iş piyasasında Hekimlik (1219 sayılı Kanun), Avukatlık (1136 sayılı Kanun) ve Serbest Muhasebeci Mali Müşavirlik (3568 sayılı Kanun) gibi meslekler "regüle meslekler" sınıfındadır. Bu alanlarda arz, yasal diploma, staj ve yeterlilik sınavlarıyla kontrol edildiği için mesleki yetkinliği kanıtlanmış uzmanlarda istihdam sürekliliği oldukça yüksektir.',
          'Ancak ilk yıllarda staj, asistanlık veya ruhsat bekleme dönemleri nedeniyle başlangıç gelirleri daha mütevazı olabilir; asıl sıçrama uzmanlık/ruhsat alımından sonraki 3–5 yıl içinde gerçekleşir.',
        ],
      },
      {
        id: 'saglik-hak-edis',
        heading: '2. Sağlık Sektöründe Sabit Maaş vs. Hak Ediş (Ciro Payı) Modeli',
        paragraphs: [
          'Özel hastane ve polikliniklerde çalışan Uzman Hekim ve Diş Hekimlerinin ücretleri genellikle iki bileşenden oluşur: aylık sabit garanti taban ücret + yapılan işlem/muayene cirosundan alınan %20–%45 arası hak ediş payı. Bu nedenle aynı branştaki iki hekimin aylık geliri hasta portföyüne ve hastanenin segmentine göre iki katından fazla farklılaşabilir.',
        ],
      },
      {
        id: 'hukuk-ve-finans',
        heading: '3. Kurumsal Şirket İçi (In-House) mi, Serbest Büro mu?',
        paragraphs: [
          'Hukuk ve finans uzmanları için kariyerin ilk yıllarında büyük denetim şirketleri (Big4), bankalar veya kurumsal hukuk departmanlarında çalışmak metodoloji ve büyük dosya tecrübesi kazandırır. Kurumsal tarafta hafta sonu dengesi, özel sağlık sigortası ve öngörülebilir net maaş öne çıkarken; kendi SMMM ofisini veya hukuk bürosunu kuranlarda ilk 2 yıl müşteri edinme maliyeti yüksek olsa da 5. yıldan sonra sabit maaş tavanı tamamen ortadan kalkar.',
        ],
      },
    ],
    relatedProfessionSlugs: [
      { slug: 'uzman-hekim', title: 'Uzman Hekim' },
      { slug: 'dis-hekimi', title: 'Diş Hekimi' },
      { slug: 'kurumsal-avukat', title: 'Kurumsal Avukat' },
      { slug: 'mali-musavir', title: 'Mali Müşavir (SMMM)' },
    ],
    faq: [
      {
        q: 'SMMM stajı ve ruhsat süreci ne kadar sürer?',
        a: 'TÜRMOB Staja Giriş Sınavı (SGS) sonrası yüksek lisans hariç yasal 3 yıl staj yapılır; ardından SMMM Yeterlilik sınavlarının tamamlanmasıyla ruhsat alınır.',
      },
      {
        q: 'Yeni mezun avukatlar için kurumsal şirketler mi yoksa hukuk büroları mı daha yüksek maaş verir?',
        a: 'Uluslararası/kurumsal şirketlerin hukuk departmanları ve büyük ticari hukuk büroları başlangıçta daha yüksek maaş ve yan hak sunarken, küçük bürolarda daha geniş dava pratiği edinilir.',
      },
    ],
  },
];

export function getEditorialGuideBySlug(slug: string): EditorialGuide | undefined {
  return EDITORIAL_GUIDES.find((g) => g.slug === slug);
}
