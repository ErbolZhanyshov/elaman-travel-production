/* =========================================================
   ELAMAN TRAVEL — SENIOR-GRADE MULTILINGUAL ENGINE (i18n)
   Supports: EN (English), RU (Russian), KY (Kyrgyz), TR (Turkish)
   Features:
   - 1,100+ Normalized Phrases, Inline HTML Blocks & Placeholders
   - Bidirectional Translation (EN <-> RU <-> KY <-> TR, including hardcoded RU/KY strings)
   - Safe Inline HTML Block Replacement (zero container clobbering)
   - Regex-based Dynamic Pattern Translator (durations, discounts, savings, bookings, dates, road stats)
   - Debounced MutationObserver for Async API Content (Settings, Tours, Reviews, Team, Modals)
   ========================================================= */

(function () {
  'use strict';

  const SUPPORTED_LANGS = ['en', 'ru', 'ky', 'tr'];
  const STORAGE_KEY = 'elaman_lang';

  const LANG_CONFIG = {
    en: { code: 'EN', flag: '🇬🇧', name: 'English' },
    ru: { code: 'RU', flag: '🇷🇺', name: 'Русский' },
    ky: { code: 'KG', flag: '🇰🇬', name: 'Кыргызча' },
    tr: { code: 'TR', flag: '🇹🇷', name: 'Türkçe' }
  };

  const ELAMAN_TRANSLATIONS = {
    PHRASES: {
    "Мейманкана": {
        "en": "Hotel",
        "ru": "Гостиница",
        "ky": "Мейманкана",
        "tr": "Otel"
    },
    "Боз үй": {
        "en": "Yurt",
        "ru": "Юрта",
        "ky": "Боз үй",
        "tr": "Yurt"
    },
    "Жайлоо": {
        "en": "Jailoo",
        "ru": "Джайлоо",
        "ky": "Жайлоо",
        "tr": "Yayla"
    },
    "Бишкек шаары": {
        "en": "Bishkek city",
        "ru": "город Бишкек",
        "ky": "Бишкек шаары",
        "tr": "Bişkek şehri"
    },
    "Таңкы тамак": {
        "en": "Breakfast",
        "ru": "Завтрак",
        "ky": "Таңкы тамак",
        "tr": "Kahvaltı"
    },
    "Түшкү тамак": {
        "en": "Lunch",
        "ru": "Обед",
        "ky": "Түшкү тамак",
        "tr": "Öğle yemeği"
    },
    "Кечки тамак": {
        "en": "Dinner",
        "ru": "Ужин",
        "ky": "Кечки тамак",
        "tr": "Akşam yemeği"
    },
    "Ат минүү": {
        "en": "Horseback riding",
        "ru": "Верховая езда",
        "ky": "Ат минүү",
        "tr": "At binme"
    },
    "Ысык-Көл": {
        "en": "Issyk-Kul",
        "ru": "Иссык-Куль",
        "ky": "Ысык-Көл",
        "tr": "Issık Göl"
    },
    "Соң-Көл": {
        "en": "Song-Kul",
        "ru": "Сон-Куль",
        "ky": "Соң-Көл",
        "tr": "Son-Göl"
    },
    "Таш-Рабат": {
        "en": "Tash-Rabat",
        "ru": "Таш-Рабат",
        "ky": "Таш-Рабат",
        "tr": "Taş-Rabat"
    },
    "Ала-Арча": {
        "en": "Ala-Archa",
        "ru": "Ала-Арча",
        "ky": "Ала-Арча",
        "tr": "Ala-Arça"
    },
    "Home": {
        "ru": "Главная",
        "ky": "Башкы бет",
        "tr": "Ana Sayfa"
    },
    "Tours": {
        "ru": "Туры",
        "ky": "Турлар",
        "tr": "Turlar"
    },
    "Group Tours": {
        "ru": "Групповые туры",
        "ky": "Топтук турлар",
        "tr": "Grup Turları"
    },
    "Private Tours": {
        "ru": "Индивидуальные туры",
        "ky": "Жеке турлар",
        "tr": "Özel Turlar"
    },
    "Dream Tour": {
        "ru": "Тур мечты",
        "ky": "Кыялдагы тур",
        "tr": "Hayalinizdeki Tur"
    },
    "✨ Dream Tour": {
        "ru": "✨ Тур мечты",
        "ky": "✨ Кыялдагы тур",
        "tr": "✨ Hayalinizdeki Tur"
    },
    "Fixed departures & small groups": {
        "ru": "Гарантированные даты и мини-группы",
        "ky": "Такталган чыгуулар жана чакан топтор",
        "tr": "Sabit tarihler ve küçük gruplar"
    },
    "100% custom & flexible pacing": {
        "ru": "100% индивидуально и гибкий маршрут",
        "ky": "100% жеке жана ийкемдүү график",
        "tr": "%100 size özel ve esnek tempo"
    },
    "Interactive itinerary builder": {
        "ru": "Интерактивный конструктор маршрута",
        "ky": "Интерактивдүү тур түзүүчү",
        "tr": "İnteraktif tur planlayıcı"
    },
    "Destinations": {
        "ru": "Направления",
        "ky": "Багыттар",
        "tr": "Destinasyonlar"
    },
    "Attractions": {
        "ru": "Достопримечательности",
        "ky": "Көрүнүктүү жерлер",
        "tr": "Gezilecek Yerler"
    },
    "Contact": {
        "ru": "Контакты",
        "ky": "Байланыш",
        "tr": "İletişim"
    },
    "Plan A Tour": {
        "ru": "Запланировать тур",
        "ky": "Турду пландаштыруу",
        "tr": "Tur Planla"
    },
    "Book This Tour": {
        "ru": "Забронировать тур",
        "ky": "Бул турду брондоо",
        "tr": "Bu Turu Ayırt"
    },
    "Discover Kyrgyzstan": {
        "ru": "Откройте Кыргызстан",
        "ky": "Кыргызстанды ачыңыз",
        "tr": "Kırgızistan'ı Keşfedin"
    },
    "with Locals": {
        "ru": "с местными гидами",
        "ky": "жергиликтүү гиддер менен",
        "tr": "Yerlilerle"
    },
    "Discover Kyrgyzstan with Locals": {
        "ru": "Откройте Кыргызстан с местными гидами",
        "ky": "Кыргызстанды жергиликтүү гиддер менен ачыңыз",
        "tr": "Kırgızistan'ı Yerlilerle Keşfedin"
    },
    "Culturally rich group & private tours throughout Kyrgyzstan and Central Asia": {
        "ru": "Насыщенные групповые и индивидуальные туры по Кыргызстану и Центральной Азии",
        "ky": "Кыргызстан жана Борбордук Азия боюнча мазмундуу топтук жана жеке турлар",
        "tr": "Kırgızistan ve Orta Asya genelinde zengin grup ve özel turlar"
    },
    "Culturally rich group &amp; private tours throughout Kyrgyzstan and Central Asia": {
        "ru": "Насыщенные групповые и индивидуальные туры по Кыргызстану и Центральной Азии",
        "ky": "Кыргызстан жана Борбордук Азия боюнча мазмундуу топтук жана жеке турлар",
        "tr": "Kırgızistan ve Orta Asya genelinde zengin grup ve özel turlar"
    },
    "Where to": {
        "ru": "Куда",
        "ky": "Кайда",
        "tr": "Nereye"
    },
    "Country": {
        "ru": "Страна",
        "ky": "Өлкө",
        "tr": "Ülke"
    },
    "Kyrgyzstan": {
        "ru": "Кыргызстан",
        "ky": "Кыргызстан",
        "tr": "Kırgızistan"
    },
    "Uzbekistan": {
        "ru": "Узбекистан",
        "ky": "Өзбекстан",
        "tr": "Özbekistan"
    },
    "Kazakhstan": {
        "ru": "Казахстан",
        "ky": "Казакстан",
        "tr": "Kazakistan"
    },
    "Thailand": {
        "ru": "Таиланд",
        "ky": "Таиланд",
        "tr": "Tayland"
    },
    "Egypt": {
        "ru": "Египет",
        "ky": "Египет",
        "tr": "Mısır"
    },
    "Departure": {
        "ru": "Дата выезда",
        "ky": "Чыгуу күнү",
        "tr": "Gidiş Tarihi"
    },
    "Return date": {
        "ru": "Дата возвращения",
        "ky": "Кайтуу күнү",
        "tr": "Dönüş Tarihi"
    },
    "Traveler": {
        "ru": "Путешественники",
        "ky": "Саякатчылар",
        "tr": "Yolcular"
    },
    "01 person": {
        "ru": "1 человек",
        "ky": "1 адам",
        "tr": "1 kişi"
    },
    "02 persons": {
        "ru": "2 человека",
        "ky": "2 адам",
        "tr": "2 kişi"
    },
    "03 persons": {
        "ru": "3 человека",
        "ky": "3 адам",
        "tr": "3 kişi"
    },
    "04+ persons": {
        "ru": "Группа 4+ чел",
        "ky": "Топ 4+ адам",
        "tr": "4+ kişilik grup"
    },
    "Explore Now": {
        "ru": "Найти туры",
        "ky": "Турларды издөө",
        "tr": "Turları Keşfet"
    },
    "🚙 Group & Private Tours": {
        "en": "🚙 Group & Private Tours",
        "ru": "🚙 Групповые и частные туры",
        "ky": "🚙 Топтук жана жеке турлар",
        "tr": "🚙 Grup ve Özel Turlar"
    },
    "🚙 Group &amp; Private Tours": {
        "en": "🚙 Group & Private Tours",
        "ru": "🚙 Групповые и частные туры",
        "ky": "🚙 Топтук жана жеке турлар",
        "tr": "🚙 Grup ve Özel Turlar"
    },
    "🏔️ Authentic Nomadic Routes": {
        "ru": "🏔️ Аутентичные маршруты кочевников",
        "ky": "🏔️ Чыныгы көчмөн каттамдары",
        "tr": "🏔️ Otantik Göçebe Rotaları"
    },
    "🏕️ Authentic Nomadic Routes": {
        "ru": "🏕️ Аутентичные кочевые маршруты",
        "ky": "🏕️ Нукура көчмөн маршруттары",
        "tr": "🏕️ Otantik Göçebe Rotaları"
    },
    "🌐 🇰🇬 🇹🇷 🇷🇺 🇺🇸 English, Russian, Turkish & Kyrgyz": {
        "en": "🌐 🇰🇬 🇹🇷 🇷🇺 🇺🇸 English, Russian, Turkish & Kyrgyz",
        "ru": "🌐 🇰🇬 🇹🇷 🇷🇺 🇺🇸 Английский, Русский, Турецкий и Кыргызский",
        "ky": "🌐 🇰🇬 🇹🇷 🇷🇺 🇺🇸 Кыргыз, Орус, Түрк жана Англис тилдери",
        "tr": "🌐 🇰🇬 🇹🇷 🇷🇺 🇺🇸 Türkçe, Rusça, Kırgızca ve İngilizce"
    },
    "🌐 🇰🇬 🇹🇷 🇷🇺 🇺🇸 English, Russian, Turkish &amp; Kyrgyz": {
        "en": "🌐 🇰🇬 🇹🇷 🇷🇺 🇺🇸 English, Russian, Turkish & Kyrgyz",
        "ru": "🌐 🇰🇬 🇹🇷 🇷🇺 🇺🇸 Английский, Русский, Турецкий и Кыргызский",
        "ky": "🌐 🇰🇬 🇹🇷 🇷🇺 🇺🇸 Кыргыз, Орус, Түрк жана Англис тилдери",
        "tr": "🌐 🇰🇬 🇹🇷 🇷🇺 🇺🇸 Türkçe, Rusça, Kırgızca ve İngilizce"
    },
    "Why us?": {
        "ru": "Почему мы?",
        "ky": "Эмне үчүн биз?",
        "tr": "Neden Biz?"
    },
    "Our History": {
        "ru": "Наша история",
        "ky": "Биздин тарых",
        "tr": "Tarihimiz"
    },
    "Authentic nomadic experiences designed for mindful explorers.": {
        "ru": "Аутентичные впечатления кочевников для осознанных исследователей.",
        "ky": "Аң-сезимдүү саякатчылар үчүн көчмөн тажрыйбасы.",
        "tr": "Bilinçli kaşifler için tasarlanmış otantik göçebe deneyimleri."
    },
    "Our Story": {
        "ru": "О компании",
        "ky": "Биздин баян",
        "tr": "Hikayemiz"
    },
    "About us": {
        "ru": "О нас",
        "ky": "Биз жөнүндө",
        "tr": "Hakkımızda"
    },
    "Elaman Travel is a young and dynamic team of professionals with a fresh perspective on travel. We bring innovation to itineraries and create truly fun trips through the mountains and authentic corners of Central Asia, keeping the nomadic spirit alive in every journey.": {
        "ru": "Elaman Travel — молодая и динамичная команда профессионалов со свежим взглядом на туризм. Мы привносим инновации в маршруты и создаем по-настоящему увлекательные поездки по горам и аутентичным уголкам Центральной Азии, сохраняя дух кочевников в каждом путешествии.",
        "ky": "Elaman Travel — саякатка жаңыча көз караш менен караган кесипкөйлөрдүн жаш жана жигердүү командасы. Биз маршруттарга инновация киргизип, Борбордук Азиянын тоолору жана кооз бурчтары боюнча көчмөн рухун сактап, унутулгус сапарларды уюштурабыз.",
        "tr": "Elaman Travel, seyahate taze bir bakış açısı getiren dinamik ve profesyonel bir ekiptir. Rotalarımıza yenilik katıyor, Orta Asya'nın dağlarında ve otantik köşelerinde her yolculukta göçebe ruhunu yaşatan unutulmaz geziler düzenliyoruz."
    },
    "Years of experience": {
        "ru": "Лет опыта",
        "ky": "Жылдык тажрыйба",
        "tr": "Yıllık Deneyim"
    },
    "Happy travellers": {
        "ru": "Счастливых туристов",
        "ky": "Ыраазы саякатчылар",
        "tr": "Mutlu Gezgin"
    },
    "Routes & Tours": {
        "ru": "Маршрутов и туров",
        "ky": "Каттамдар жана турлар",
        "tr": "Rota ve Tur"
    },
    "Routes &amp; Tours": {
        "ru": "Маршрутов и туров",
        "ky": "Каттамдар жана турлар",
        "tr": "Rota ve Tur"
    },
    "Watch: The Magic of Kyrgyzstan (1:45)": {
        "ru": "Смотреть: Магия Кыргызстана (1:45)",
        "ky": "Көрүү: Кыргызстандын сыйкыры (1:45)",
        "tr": "İzle: Kırgızistan'ın Büyüsü (1:45)"
    },
    "✕ Close": {
        "ru": "✕ Закрыть",
        "ky": "✕ Жабуу",
        "tr": "✕ Kapat"
    },
    "Our Standards": {
        "ru": "Наши стандарты",
        "ky": "Биздин стандарттар",
        "tr": "Standartlarımız"
    },
    "Built on trust, safety, and care": {
        "ru": "Основано на доверии, безопасности и заботе",
        "ky": "Ишеним, коопсуздук жана камкордукка негизделген",
        "tr": "Güven, emniyet ve özen üzerine kurulu"
    },
    "Certified Local Guides": {
        "ru": "Сертифицированные местные гиды",
        "ky": "Тастыкталган жергиликтүү гиддер",
        "tr": "Sertifikalı Yerel Rehberler"
    },
    "Native mountain guides fluent in English, Russian, and Turkish. Deep historical knowledge, certified safety training, and authentic Kyrgyz hospitality.": {
        "ru": "Коренные горные гиды, свободно владеющие английским, русским и турецким языками. Глубокие исторические знания, безопасность в горах и кыргызское гостеприимство.",
        "ky": "Англис, орус жана түрк тилдеринде эркин сүйлөгөн тажрыйбалуу тоо гиддери. Тарыхты терең билүү, коопсуздук эрежелери жана кыргыз меймандостугу.",
        "tr": "İngilizce, Rusça ve Türkçe bilen yerel dağ rehberleri. Derin tarihi bilgi, sertifikalı güvenlik eğitimi ve otantik Kırgız misafirperverliği."
    },
    "Comfortable 4x4 Transport": {
        "ru": "Комфортный транспорт 4x4",
        "ky": "Ыңгайлуу 4x4 унаалар",
        "tr": "Konforlu 4x4 Araçlar"
    },
    "Modern off-road expedition vehicles (Land Cruiser, Lexus GX) with professional mountain drivers, climate control, and regular technical inspection.": {
        "ru": "Современные экспедиционные внедорожники (Land Cruiser, Lexus GX) с опытными горными водителями, климат-контролем и регулярным техосмотром.",
        "ky": "Тажрыйбалуу тоо айдоочулары, климат-контроль жана коопсуздук менен камсыздалган заманбап экспедициялык унаалар (Land Cruiser, Lexus GX).",
        "tr": "Profesyonel dağ sürücüleri, klima ve düzenli teknik kontrole sahip modern arazi araçları (Land Cruiser, Lexus GX)."
    },
    "Authentic Nomadic Stays": {
        "ru": "Аутентичные юрточные лагеря",
        "ky": "Чыныгы көчмөн конуштары",
        "tr": "Otantik Göçebe Konaklamaları"
    },
    "Handpicked traditional yurt camps along alpine lakes and boutique guesthouses. Experience real nomadic culture, fresh national cuisine, and starry skies.": {
        "ru": "Отобранные традиционные юрточные лагеря у высокогорных озер и уютные гостевые дома. Настоящая культура кочевников, национальная кухня и звездное небо.",
        "ky": "Бийик тоолуу көлдөрдүн жээгиндеги салттуу боз үйлөр жана конок үйлөрү. Чыныгы көчмөн маданияты, улуттук даамдар жана жылдыздуу асман.",
        "tr": "Alp gölleri kıyısında özenle seçilmiş geleneksel yurt kampları ve butik konukevleri. Gerçek göçebe kültürü, taze yerel lezzetler ve yıldızlı gökyüzü."
    },
    "All-Inclusive & Transparent": {
        "ru": "Всё включено и прозрачно",
        "ky": "Баары ичинде жана ачык-айкын",
        "tr": "Her Şey Dahil ve Şeffaf"
    },
    "No hidden fees or surprise costs. Accommodation, 3 hot meals daily, national park permits, transport, and equipment are completely covered.": {
        "ru": "Без скрытых комиссий и неожиданных доплат. Проживание, 3-разовое горячее питание, пермиты в нацпарки, транспорт и снаряжение полностью включены.",
        "ky": "Эч кандай жашыруун төлөмдөр жок. Жатакана, 3 маал ысык тамак, улуттук парктарга кирүү билеттери, транспорт жана шаймандар баары камтылган.",
        "tr": "Gizli ücret veya sürpriz masraf yok. Konaklama, günde 3 öğün sıcak yemek, milli park izinleri, ulaşım ve ekipman tamamen dahildir."
    },
    "Safety & 24/7 Assistance": {
        "ru": "Безопасность и поддержка 24/7",
        "ky": "Коопсуздук жана 24/7 колдоо",
        "tr": "Güvenlik ve 7/24 Destek"
    },
    "Direct WhatsApp concierge, certified mountain first-aid kits, GPS navigation, and vetted high-altitude safety protocols on every remote route.": {
        "ru": "Прямой консьерж в WhatsApp, аптечки для горных условий, GPS-навигация и проверенные протоколы безопасности на высокогорных маршрутах.",
        "ky": "WhatsApp аркылуу түз байланыш, тоо дары-дармектери, GPS-навигация жана алыскы тоо каттамдарында текшерилген коопсуздук эрежелери.",
        "tr": "Doğrudan WhatsApp desteği, sertifikalı dağ ilk yardım çantaları, GPS navigasyon ve yüksek irtifa güvenlik protokolleri."
    },
    "Tailored & Small Groups": {
        "ru": "Мини-группы и индивидуальные туры",
        "ky": "Чакан топтор жана жеке сапарлар",
        "tr": "Küçük Gruplar ve Özel Rotalar"
    },
    "Intimate groups of 6–10 travelers or 100% bespoke private expeditions. Flexible pacing, photo stops whenever you want, and personalized routes.": {
        "ru": "Уютные группы по 6–10 путешественников или индивидуальные VIP-экспедиции. Гибкий темп, фото-остановки по желанию и персональные маршруты.",
        "ky": "6–10 кишиден турган чакан топтор же жеке экспедициялар. Ыңгайлуу темп, каалаган жерде сүрөткө түшүү жана ыңгайлаштырылган каттамдар.",
        "tr": "6–10 kişilik samimi gruplar veya tamamen kişiye özel keşif gezileri. Esnek tempo, istenilen yerde fotoğraf molaları ve kişiselleştirilmiş rotalar."
    },
    "Find Your Tour": {
        "ru": "Найдите свой тур",
        "ky": "Туруңузду табыңыз",
        "tr": "Turunuzu Bulun"
    },
    "More Destinations": {
        "ru": "Все направления",
        "ky": "Бардык багыттар",
        "tr": "Tüm Destinasyonlar"
    },
    "/Per person": {
        "ru": "/ за чел.",
        "ky": "/ адамга",
        "tr": "/ Kişi başı"
    },
    "Ocean Wave Retreat": {
        "ru": "Отдых у волн",
        "ky": "Толкун жээгиндеги эс алуу",
        "tr": "Dalga Kıyısı Kaçamağı"
    },
    "Vibrant City Escape": {
        "ru": "Яркий городской тур",
        "ky": "Шаардык саякат",
        "tr": "Canlı Şehir Kaçamağı"
    },
    "Snowy Peak Retreat": {
        "ru": "Снежные вершины",
        "ky": "Карлуу чокулар",
        "tr": "Karlı Zirve Turu"
    },
    "Alpine Glacial Trek": {
        "ru": "Ледниковый треккинг",
        "ky": "Мөңгүлүү тоо треккинги",
        "tr": "Alp Buzul Yürüyüşü"
    },
    "Historic Heritage Escape": {
        "ru": "Историческое наследие",
        "ky": "Тарыхый мурас",
        "tr": "Tarihi Miras Turu"
    },
    "Oasis Dunes Journey": {
        "ru": "Оазис и барханы",
        "ky": "Оазис жана кум дөбөлөрү",
        "tr": "Vaha Kumul Yolculuğu"
    },
    "Destination Plan": {
        "ru": "План направлений",
        "ky": "Багыттар планы",
        "tr": "Destinasyon Planı"
    },
    "05 Tour Plan": {
        "ru": "План: 05 туров",
        "ky": "05 тур планы",
        "tr": "05 Tur Planı"
    },
    "03 Tour Plan": {
        "ru": "План: 03 тура",
        "ky": "03 тур планы",
        "tr": "03 Tur Planı"
    },
    "Serene Lake Escape": {
        "ru": "Озерный покой",
        "ky": "Көл жээгиндеги бейпилдик",
        "tr": "Sakin Göl Kaçamağı"
    },
    "Emerald Forest Retreat": {
        "ru": "Изумрудные леса",
        "ky": "Зымырыт токойлору",
        "tr": "Zümrüt Orman Kaçamağı"
    },
    "Royal City Center": {
        "ru": "Исторический центр",
        "ky": "Тарыхый шаар борбору",
        "tr": "Tarihi Şehir Merkezi"
    },
    "GROUP TOURS": {
        "en": "Group tours",
        "ru": "Групповые туры",
        "ky": "Топтук турлар",
        "tr": "Grup turları"
    },
    "Group tours": {
        "en": "Group tours",
        "ru": "Групповые туры",
        "ky": "Топтук турлар",
        "tr": "Grup turları"
    },
    "Upcoming Group Tours": {
        "ru": "Ближайшие групповые туры",
        "ky": "Жакынкы топтук турлар",
        "tr": "Yaklaşan Grup Turları"
    },
    "All Tours": {
        "ru": "Все туры",
        "ky": "Жалпы турлар",
        "tr": "Tüm Turlar"
    },
    "View All Tours": {
        "ru": "Смотреть все туры",
        "ky": "Бардык турларды көрүү",
        "tr": "Tüm Turları Gör"
    },
    "Browse group & private expeditions": {
        "ru": "Все групповые и индивидуальные маршруты",
        "ky": "Бардык топтук жана жеке турлар",
        "tr": "Tüm grup ve özel turlar"
    },
    "Explore all group & private expeditions": {
        "ru": "Все групповые и индивидуальные маршруты",
        "ky": "Бардык топтук жана жеке турлар",
        "tr": "Tüm grup ve özel turlar"
    },
    "All Expeditions": {
        "ru": "Все экспедиции",
        "ky": "Бардык экспедициялар",
        "tr": "Tüm Ekspedisyonlar"
    },
    "All format tours": {
        "ru": "Все форматы туров",
        "ky": "Бардык форматтагы турлар",
        "tr": "Tüm Formatlar"
    },
    "All Countries": {
        "ru": "Все страны",
        "ky": "Бардык өлкөлөр",
        "tr": "Tüm Ülkeler"
    },
    "Sort by:": {
        "ru": "Сортировка:",
        "ky": "Сорттоо:",
        "tr": "Sırala:"
    },
    "Sort by": {
        "ru": "Сортировка",
        "ky": "Сорттоо",
        "tr": "Sırala"
    },
    "Recommended": {
        "ru": "Рекомендованные",
        "ky": "Сунушталгандар",
        "tr": "Önerilenler"
    },
    "Earliest Departure": {
        "ru": "Ближайшие даты",
        "ky": "Жакынкы чыгуулар",
        "tr": "En Yakın Tarih"
    },
    "Price: Low to High": {
        "ru": "Сначала недорогие",
        "ky": "Баасы: Арзандан кымбатка",
        "tr": "Fiyat: Düşükten Yükseğe"
    },
    "Price: High to Low": {
        "ru": "Сначала премиум",
        "ky": "Баасы: Кымбаттан арзанга",
        "tr": "Fiyat: Yüksekten Düşüğe"
    },
    "Duration: Shortest": {
        "ru": "Сначала короткие",
        "ky": "Мөөнөтү: Кыскадан узунга",
        "tr": "Süre: En Kısa"
    },
    "Duration: Longest": {
        "ru": "Сначала длительные",
        "ky": "Мөөнөтү: Узундан кыскага",
        "tr": "Süre: En Uzun"
    },
    "Newest Added": {
        "ru": "Сначала новые",
        "ky": "Жаңы кошулгандар",
        "tr": "En Yeni Eklenenler"
    },
    "Search by tour name...": {
        "ru": "Поиск по названию тура...",
        "ky": "Турдун аты боюнча издөө...",
        "tr": "Tur adına göre ara..."
    },
    "Reset filters": {
        "ru": "Сбросить фильтры",
        "ky": "Фильтрлерди тазалоо",
        "tr": "Filtreleri Temizle"
    },
    "Discover verified small-group adventures and bespoke private journeys across Kyrgyzstan, Kazakhstan, Uzbekistan, and Turkey.": {
        "ru": "Откройте для себя проверенные групповые приключения и индивидуальные путешествия по Кыргызстану, Казахстану, Узбекистану и Турции.",
        "ky": "Кыргызстан, Казакстан, Өзбекстан жана Түркия боюнча текшерилген чакан топтук жана жеке саякаттарды тандаңыз.",
        "tr": "Kırgızistan, Kazakistan, Özbekistan ve Türkiye genelinde güvenilir küçük grup ve özel turları keşfedin."
    },
    "More Tours": {
        "ru": "Больше туров",
        "ky": "Көбүрөөк турлар",
        "tr": "Daha Fazla Tur"
    },
    "Date": {
        "ru": "Даты",
        "ky": "Күндөрү",
        "tr": "Tarih"
    },
    "Duration": {
        "ru": "Длительность",
        "ky": "Мөөнөтү",
        "tr": "Süre"
    },
    "Status": {
        "ru": "Статус",
        "ky": "Абалы",
        "tr": "Durum"
    },
    "Price": {
        "ru": "Цена",
        "ky": "Баасы",
        "tr": "Fiyat"
    },
    "Available": {
        "ru": "Доступно",
        "ky": "Орундар бар",
        "tr": "Müsait"
    },
    "View Details": {
        "ru": "Подробнее",
        "ky": "Толук маалымат",
        "tr": "Detayları Gör"
    },
    "Book Tour": {
        "ru": "Забронировать тур",
        "ky": "Турду брондоо",
        "tr": "Turu Ayırt"
    },
    "Book Now": {
        "ru": "Забронировать",
        "ky": "Брондоо",
        "tr": "Hemen Ayırt"
    },
    "2 days": {
        "ru": "2 дня",
        "ky": "2 күн",
        "tr": "2 gün"
    },
    "4 days": {
        "ru": "4 дня",
        "ky": "4 күн",
        "tr": "4 gün"
    },
    "5 days": {
        "ru": "5 дней",
        "ky": "5 күн",
        "tr": "5 gün"
    },
    "6 days": {
        "ru": "6 дней",
        "ky": "6 күн",
        "tr": "6 gün"
    },
    "8 days": {
        "ru": "8 дней",
        "ky": "8 күн",
        "tr": "8 gün"
    },
    "Тур по Сары-Челек": {
        "ru": "Тур по Сары-Челек",
        "ky": "Сары-Челекке тур",
        "tr": "Sarı-Çelek Turu"
    },
    "Oriental bazaars of Uzbekistan": {
        "ru": "Восточные базары Узбекистана",
        "ky": "Өзбекстандын чыгыш базарлары",
        "tr": "Özbekistan Doğu Pazarları"
    },
    "Samarkand and Bukhara express": {
        "ru": "Экспресс: Самарканд и Бухара",
        "ky": "Самарканд жана Бухара экспресс",
        "tr": "Semerkant ve Buhara Ekspresi"
    },
    "Follow Us": {
        "ru": "Следите за нами",
        "ky": "Бизге жазылыңыз",
        "tr": "Bizi Takip Edin"
    },
    "Follow us on social media": {
        "ru": "Следите за нами в соцсетях",
        "ky": "Социалдык тармактарда бизге кошулуңуз",
        "tr": "Sosyal medyada bizi takip edin"
    },
    "Daily moments from the Silk Road, nomadic traditions, and real traveler stories from Central Asia": {
        "ru": "Ежедневные кадры с Шелкового пути, традиции кочевников и живые истории путешественников из Центральной Азии",
        "ky": "Жибек Жолунун көз ирмемдери, көчмөн салттары жана Борбордук Азия саякатчыларынын окуялары",
        "tr": "İpek Yolu'ndan günlük anlar, göçebe gelenekleri ve Orta Asya'dan gerçek gezgin hikayeleri"
    },
    "Elaman Travel AI Concierge": {
        "ru": "ИИ-консьерж Elaman Travel",
        "ky": "Elaman Travel ИИ-консьержи",
        "tr": "Elaman Travel Yapay Zeka Danışmanı"
    },
    "Central Asia Travel AI": {
        "ru": "ИИ по Центральной Азии",
        "ky": "Борбордук Азия ИИ",
        "tr": "Orta Asya Seyahat Yapay Zekası"
    },
    "Online · Ready to help": {
        "ru": "В сети · Готов помочь",
        "ky": "Онлайн · Жардамга даяр",
        "tr": "Çevrimiçi · Yardıma hazır"
    },
    "🏔 Лучший тур в горы": {
        "ru": "🏔 Лучший тур в горы",
        "ky": "🏔 Тоолорго эң мыкты тур",
        "tr": "🏔 En iyi dağ turu",
        "en": "🏔 Best mountain tour"
    },
    "🕌 Шелковый путь &amp; Самарканд": {
        "ru": "🕌 Шелковый путь & Самарканд",
        "ky": "🕌 Жибек Жолу & Самарканд",
        "tr": "🕌 İpek Yolu ve Semerkant"
    },
    "🎒 Что взять в поездку?": {
        "ru": "🎒 Что взять в поездку?",
        "ky": "🎒 Сапарга эмне алуу керек?",
        "tr": "🎒 Yanıma ne almalıyım?"
    },
    "💰 Туры до $600 USD": {
        "ru": "💰 Туры до $600 USD",
        "ky": "💰 $600 USD чейинки турлар",
        "tr": "💰 600 USD altı turlar"
    },
    "☀️ Сезон &amp; Погода": {
        "ru": "☀️ Сезон & Погода",
        "ky": "☀️ Мезгил & Аба ырайы",
        "tr": "☀️ Sezon ve Hava Durumu"
    },
    "🐎 Юрты &amp; Кочевники": {
        "ru": "🐎 Юрты & Кочевники",
        "ky": "🐎 Боз үйлөр & Көчмөндөр",
        "tr": "🐎 Yurtlar ve Göçebeler"
    },
    "Send": {
        "ru": "Отправить",
        "ky": "Жөнөтүү",
        "tr": "Gönder"
    },
    "Testimonials": {
        "ru": "Отзывы",
        "ky": "Пикирлер",
        "tr": "Yorumlar"
    },
    "Real stories from real travelers": {
        "ru": "Реальные истории реальных путешественников",
        "ky": "Чыныгы саякатчылардын чыныгы окуялары",
        "tr": "Gerçek gezginlerden gerçek hikayeler"
    },
    "Plan Your Kyrgyzstan Adventure": {
        "ru": "Спланируйте путешествие по Кыргызстану",
        "ky": "Кыргызстандагы саякатыңызды пландаңыз",
        "tr": "Kırgızistan Maceranızı Planlayın"
    },
    "Get in touch with our local guides and itinerary specialists. We respond within 15 minutes.": {
        "ru": "Свяжитесь с нашими местными гидами и организаторами маршрутов. Мы отвечаем в течение 15 минут.",
        "ky": "Биздин жергиликтүү гиддер жана маршрут уюштуруучулар менен байланышыңыз. 15 мүнөттүн ичинде жооп беребиз.",
        "tr": "Yerel rehberlerimiz ve rota uzmanlarımızla iletişime geçin. 15 dakika içinde yanıt veriyoruz."
    },
    "Request a Custom Quote": {
        "ru": "Запросить расчет тура",
        "ky": "Турдун баасын суроо",
        "tr": "Özel Fiyat Teklifi Alın"
    },
    "Fill in your travel preferences and our lead planner will get back to you within 15 minutes.": {
        "ru": "Заполните ваши пожелания к поездке, и наш старший координатор свяжется с вами в течение 15 минут.",
        "ky": "Каалоолоруңузду жазыңыз, башкы координаторубуз 15 мүнөттүн ичинде байланышат.",
        "tr": "Seyahat tercihlerinizi girin, baş planlamacımız 15 dakika içinde size geri dönsün."
    },
    "Send Inquiry": {
        "ru": "Отправить заявку",
        "ky": "Өтүнмө жөнөтүү",
        "tr": "Talep Gönder"
    },
    "Explore": {
        "ru": "Направления",
        "ky": "Багыттар",
        "tr": "Keşfet"
    },
    "Company": {
        "ru": "Компания",
        "ky": "Компания",
        "tr": "Kurumsal"
    },
    "About Us": {
        "ru": "О нас",
        "ky": "Биз жөнүндө",
        "tr": "Hakkımızda"
    },
    "Our Team": {
        "ru": "Наша команда",
        "ky": "Биздин команда",
        "tr": "Ekibimiz"
    },
    "Reviews": {
        "ru": "Отзывы",
        "ky": "Пикирлер",
        "tr": "Yorumlar"
    },
    "Contact Us": {
        "ru": "Связаться с нами",
        "ky": "Биз менен байланышуу",
        "tr": "Bize Ulaşın"
    },
    "Help & Contact": {
        "ru": "Помощь и контакты",
        "ky": "Жардам жана байланыш",
        "tr": "Yardım & İletişim"
    },
    "Crafting unforgettable journeys for curious travelers worldwide. Verified operators, transparent billing, and 24/7 dedicated support.": {
        "ru": "Создаем незабываемые путешествия для любознательных туристов со всего мира. Проверенные маршруты, честные цены и заботливая поддержка 24/7.",
        "ky": "Дүйнө жүзүндөгү саякатчылар үчүн унутулгус сапарларды уюштурабыз. Текшерилген каттамдар, ачык баалар жана 24/7 колдоо.",
        "tr": "Dünyanın dört bir yanından meraklı gezginler için unutulmaz yolculuklar hazırlıyoruz. Güvenilir rotalar, şeffaf fiyatlandırma ve 7/24 kesintisiz destek."
    },
    "Group Expeditions": {
        "ru": "Групповые экспедиции",
        "ky": "Топтук экспедициялар",
        "tr": "Grup Keşif Seferleri"
    },
    "Travel with like-minded people — exciting small-group routes across Central Asia with certified guides": {
        "ru": "Путешествуйте с единомышленниками — увлекательные маршруты в мини-группах по Центральной Азии с сертифицированными гидами",
        "ky": "Пикирлештер менен саякатка чыгыңыз — Борбордук Азия боюнча тастыкталган гиддер менен чакан топтук каттамдар",
        "tr": "Kafa dengi insanlarla seyahat edin — sertifikalı rehberlerle Orta Asya genelinde heyecan verici küçük grup rotaları"
    },
    "Small Groups (Max 12)": {
        "ru": "Мини-группы (до 12 чел)",
        "ky": "Чакан топтор (12 кишиге чейин)",
        "tr": "Küçük Gruplar (Maks. 12 Kişi)"
    },
    "100% Guaranteed Departures": {
        "ru": "100% гарантированные выезды",
        "ky": "100% кепилденген чыгуулар",
        "tr": "%100 Garantili Kalkışlar"
    },
    "Certified Multilingual Guides": {
        "ru": "Сертифицированные гиды-полиглоты",
        "ky": "Көп тил билген тастыкталган гиддер",
        "tr": "Sertifikalı Çok Dilli Rehberler"
    },
    "Tailor-Made Expeditions": {
        "ru": "Индивидуальные экспедиции",
        "ky": "Жеке экспедициялар",
        "tr": "Kişiye Özel Seferler"
    },
    "Travel at your own pace across Central Asia — just you, your personal certified guide, and unforgettable mountain landscapes": {
        "ru": "Путешествуйте в своем темпе по Центральной Азии — только вы, ваш личный гид и незабываемые горные пейзажи",
        "ky": "Борбордук Азияны өз темпиңизде кыдырыңыз — сиз, жеке гидиңиз жана кереметтүү тоо көрүнүштөрү",
        "tr": "Orta Asya'da kendi temponuzda seyahat edin — sadece siz, kişisel rehberiniz ve unutulmaz dağ manzaraları"
    },
    "100% Custom Itineraries": {
        "ru": "100% индивидуальные маршруты",
        "ky": "100% жеке каттамдар",
        "tr": "%100 Özel Rotalar"
    },
    "Private 4x4 SUV Comfort": {
        "ru": "Комфорт внедорожников 4x4",
        "ky": "4x4 унааларынын ыңгайлуулугу",
        "tr": "Özel 4x4 SUV Konforu"
    },
    "Central Asia Destinations": {
        "ru": "Направления Центральной Азии",
        "ky": "Борбордук Азиянын багыттары",
        "tr": "Orta Asya Destinasyonları"
    },
    "Choose a country and discover the incredible diversity of Central Asia — from high alpine passes to ancient Silk Road oasis cities": {
        "ru": "Выберите страну и откройте невероятное разнообразие Центральной Азии — от горных перевалов до древних оазисов Шелкового пути",
        "ky": "Өлкөнү тандап, Борбордук Азиянын байлыгын ачыңыз — бийик тоо ашууларынан баштап байыркы Жибек Жолу шаарларына чейин",
        "tr": "Bir ülke seçin ve Orta Asya'nın inanılmaz çeşitliliğini keşfedin — yüksek dağ geçitlerinden antik İpek Yolu vahalarına kadar"
    },
    "3 Unique Countries": {
        "ru": "3 уникальные страны",
        "ky": "3 өзгөчө өлкө",
        "tr": "3 Benzersiz Ülke"
    },
    "Landmarks & Landscapes": {
        "ru": "Достопримечательности и природа",
        "ky": "Көрүнүктүү жерлер жана жаратылыш",
        "tr": "Tarihi Yerler ve Manzaralar"
    },
    "Discover remarkable natural wonders and ancient UNESCO heritage places across Central Asia": {
        "ru": "Откройте для себя удивительные природные чудеса и памятники ЮНЕСКО в Центральной Азии",
        "ky": "Борбордук Азиядагы табияттын кереметтерин жана ЮНЕСКО мурастарын өз көзүңүз менен көрүңүз",
        "tr": "Orta Asya'daki olağanüstü doğa harikalarını ve antik UNESCO miras alanlarını keşfedin"
    },
    "All Attractions": {
        "ru": "Все достопримечательности",
        "ky": "Бардык көрүнүктүү жерлер",
        "tr": "Tüm Gezilecek Yerler"
    },
    "Elaman Travel": {
        "en": "Elaman Travel",
        "ru": "Elaman Travel",
        "ky": "Elaman Travel",
        "tr": "Elaman Travel"
    },
    "Central Asia": {
        "ru": "Центральная Азия",
        "ky": "Борбордук Азия",
        "tr": "Orta Asya"
    },
    "Group tours": {
        "ru": "Групповые туры",
        "ky": "Тайпалык турлар",
        "tr": "Grup Turları"
    },
    "Private tours": {
        "ru": "Индивидуальные туры",
        "ky": "Жеке турлар",
        "tr": "Özel Turlar"
    },
    "About": {
        "ru": "О нас",
        "ky": "Биз жөнүндө",
        "tr": "Hakkımızda"
    },
    "Contact us": {
        "ru": "По запросу",
        "ky": "Суроо-талап боюнча",
        "tr": "İletişime geçin"
    },
    "Get in touch": {
        "ru": "Связаться с нами",
        "ky": "Байланышуу",
        "tr": "İletişime Geçin"
    },
    "Tajikistan": {
        "ru": "Таджикистан",
        "ky": "Тажикстан",
        "tr": "Tacikistan"
    },
    "Turkey": {
        "ru": "Турция",
        "ky": "Түркия",
        "tr": "Türkiye"
    },
    "Turkmenistan": {
        "ru": "Туркменистан",
        "ky": "Түркмөнстан",
        "tr": "Türkmenistan"
    },
    "All Countries": {
        "ru": "Все страны",
        "ky": "Бардык өлкөлөр",
        "tr": "Tüm Ülkeler"
    },
    "All Regions": {
        "ru": "Все регионы",
        "ky": "Бардык аймактар",
        "tr": "Tüm Bölgeler"
    },
    "United Kingdom": {
        "ru": "Великобритания",
        "ky": "Улуу Британия",
        "tr": "Birleşik Krallık"
    },
    "France": {
        "ru": "Франция",
        "ky": "Франция",
        "tr": "Fransa"
    },
    "Russia": {
        "ru": "Россия",
        "ky": "Россия",
        "tr": "Rusya"
    },
    "Germany": {
        "ru": "Германия",
        "ky": "Германия",
        "tr": "Almanya"
    },
    "Discover central Asia with Locals": {
        "ru": "Откройте Центральную Азию с местными",
        "ky": "Борбордук Азияны жергиликтүүлөр менен ачыңыз",
        "tr": "Orta Asya'yı Yerellerle Keşfedin"
    },
    "Discover Central Asia with Locals": {
        "ru": "Откройте Центральную Азию с местными",
        "ky": "Борбордук Азияны жергиликтүүлөр менен ачыңыз",
        "tr": "Orta Asya'yı Yerellerle Keşfedin"
    },
    "Authentic group & private tours across Kyrgyzstan, Kazakhstan & Uzbekistan": {
        "ru": "Аутентичные групповые и индивидуальные туры по Кыргызстану, Казахстану и Узбекистану",
        "ky": "Кыргызстан, Казакстан жана Өзбекстан боюнча нукура тайпалык жана жеке турлар",
        "tr": "Kırgızistan, Kazakistan ve Özbekistan genelinde otantik grup ve özel turlar"
    },
    "Authentic Nomadic Routes": {
        "ru": "Аутентичные кочевые маршруты",
        "ky": "Нукура көчмөн маршруттары",
        "tr": "Otantik Göçebe Rotaları"
    },
    "Experienced Local Guides": {
        "ru": "Опытные местные гиды",
        "ky": "Тажрыйбалуу жергиликтүү гиддер",
        "tr": "Deneyimli Yerel Rehberler"
    },
    "🧭 Experienced Local Guides": {
        "ru": "🧭 Опытные местные гиды",
        "ky": "🧭 Тажрыйбалуу жергиликтүү гиддер",
        "tr": "🧭 Deneyimli Yerel Rehberler"
    },
    "Small Groups & Private": {
        "ru": "Мини-группы и индивидуальные туры",
        "ky": "Чакан топтор жана жеке турлар",
        "tr": "Küçük Gruplar ve Özel Turlar"
    },
    "🚐 Small Groups & Private": {
        "ru": "🚐 Мини-группы и индивидуальные туры",
        "ky": "🚐 Чакан топтор жана жеке турлар",
        "tr": "🚐 Küçük Gruplar ve Özel Turlar"
    },
    "We don't sell trips. We craft journeys.": {
        "ru": "Мы не продаём поездки. Мы создаём путешествия.",
        "ky": "Биз жөн гана сапар сатпайбыз. Биз унутулгус саякат курабыз.",
        "tr": "Biz gezi satmıyoruz. Yolculuklar tasarlıyoruz."
    },
    "\"Born in the mountains of Kyrgyzstan, Elaman Travel started with one simple belief: the best way to experience Central Asia is through the eyes of the people who call it home. From high-altitude yurt camps at Song-Kul to the turquoise domes of Samarkand, every route we run is personally scouted, tested, and led by passionate locals.\"": {
        "ru": "«Рождённая в горах Кыргызстана, компания Elaman Travel началась с одной простой идеи: лучший способ познать Центральную Азию — увидеть её глазами людей, для которых она является домом. От высокогорных юрточных лагерей на Сон-Куле до бирюзовых куполов Самарканда — каждый наш маршрут лично разведан, проверен и проводится увлечёнными местными жителями».",
        "ky": "«Кыргызстандын тоолорунда жаралган Elaman Travel бир жөнөкөй ишенимден башталган: Борбордук Азияны таанып-билүүнүн эң мыкты жолу — аны өз мекеним деп атаган адамдардын көзү менен көрүү. Соң-Көлдөгү бийик тоолуу боз үй лагерлеринен Самарканддын көгүлтүр куполдоруна чейин ар бир маршрутту мекенин сүйгөн жергиликтүү адистер өз колу менен чалгындап, текшерип, жетектеп барат».",
        "tr": "\"Kırgızistan dağlarında doğan Elaman Travel, tek bir basit inançla yola çıktı: Orta Asya'yı deneyimlemenin en iyi yolu, orayı evi bilen insanların gözünden görmektir. Song-Kul'daki yüksek irtifa yurt kamplarından Semerkant'ın turkuaz kubbelerine kadar her rotamız tutkulu yereller tarafından bizzat keşfedilir, test edilir ve yönetilir.\""
    },
    "Elaman Travel is a young and dynamic team of passionate local guides, drivers, and travel planners dedicated to sharing the untouched beauty and nomadic heritage of Central Asia with travelers from around the world.": {
        "ru": "Elaman Travel — это молодая и динамичная команда увлечённых местных гидов, водителей и организаторов путешествий, которые делятся нетронутой красотой и кочевым наследием Центральной Азии с гостями со всего мира.",
        "ky": "Elaman Travel — Борбордук Азиянын кол тийбеген кооздугун жана көчмөн мурасын дүйнөнүн булуң-бурчунан келген саякатчылар менен бөлүшүүгө арналган жаш, жигердүү жергиликтүү гиддердин, айдоочулардын жана саякат уюштуруучулардын командасы.",
        "tr": "Elaman Travel, Orta Asya'nın el değmemiş güzelliğini ve göçebe mirasını dünyanın dört bir yanından gelen gezginlerle paylaşmaya adanmış tutkulu yerel rehberler, sürücüler ve seyahat планировщикlerinden oluşan genç ve dinamik bir ekiptir."
    },
    "Years Experience": {
        "ru": "Лет опыта",
        "ky": "Жылдык тажрыйба",
        "tr": "Yıllık Deneyim"
    },
    "Happy Travelers": {
        "ru": "Довольных туристов",
        "ky": "Ыраазы саякатчылар",
        "tr": "Mutlu Gezgin"
    },
    "Unique Routes": {
        "ru": "Уникальных маршрутов",
        "ky": "Уникалдуу маршруттар",
        "tr": "Benzersiz Rota"
    },
    "↗ YouTube'дон ачуу": {
        "en": "↗ Open on YouTube",
        "ru": "↗ Открыть на YouTube",
        "ky": "↗ YouTube'дон ачуу",
        "tr": "↗ YouTube'da Aç"
    },
    "Safety First": {
        "ru": "Безопасность превыше всего",
        "ky": "Коопсуздук биринчи орунда",
        "tr": "Önce Güvenlik"
    },
    "Prepared vehicles, satellite communication on remote passes, and guides certified in wilderness first aid.": {
        "ru": "Подготовленные внедорожники, спутниковая связь на дальних перевалах и гиды, сертифицированные по первой помощи в горах.",
        "ky": "Даярдалган унаалар, алыскы ашууларда спутниктик байланыш жана тоодо биринчи жардам көрсөтүү боюнча сертификатталган гиддер.",
        "tr": "Hazırlıklı araçlar, uzak geçitlerde uydu iletişimi ve doğada ilk yardım sertifikalı rehberler."
    },
    "Authentic Local Culture": {
        "ru": "Аутентичная местная культура",
        "ky": "Нукура жергиликтүү маданият",
        "tr": "Otantik Yerel Kültür"
    },
    "Stay with real shepherd families, taste home-cooked traditional meals, and hear stories passed down for generations.": {
        "ru": "Живите в настоящих семьях чабанов, пробуйте домашние национальные блюда и слушайте истории, передаваемые из поколения в поколение.",
        "ky": "Чыныгы чабан үй-бүлөлөрүндө конок болуп, үй шартында жасалган улуттук тамактардан даам татып, муундан-муунга өткөн уламыштарды угуңуз.",
        "tr": "Gerçek çoban ailelerinin yanında kalın, ev yapımı geleneksel yemekleri tadın ve nesilden nesile aktarılan hikayeleri dinleyin."
    },
    "Comfort in the Wild": {
        "ru": "Комфорт в дикой природе",
        "ky": "Жаратылыштагы ыңгайлуулук",
        "tr": "Doğada Konfor"
    },
    "Clean, warm yurts with proper bedding, reliable 4x4 SUVs and Sprinters, and carefully vetted boutique hotels.": {
        "ru": "Чистые, тёплые юрты с качественным постельным бельём, надёжные внедорожники 4x4 и проверенные бутик-отели.",
        "ky": "Таза, жылуу боз үйлөр, ишенимдүү 4x4 жол тандабастар менен Спринтерлер жана кылдат тандалган бутик-мейманканалар.",
        "tr": "Uygun yatak takımlarına sahip temiz ve sıcak yurtlar, güvenilir 4x4 SUV'lar ve özenle seçilmiş butik oteller."
    },
    "Transparent Pricing": {
        "ru": "Прозрачные цены",
        "ky": "Ачык-айкын баалар",
        "tr": "Şeffaf Fiyatlandırma"
    },
    "No hidden fees or surprise tourist traps. Everything included is clearly listed before you book.": {
        "ru": "Никаких скрытых платежей и туристических ловушек. Всё включённое в стоимость чётко указано до бронирования.",
        "ky": "Жашыруун төлөмдөр же күтүүсүз чыгымдар жок. Баага кирген бардык кызматтар брондоодон мурун так көрсөтүлөт.",
        "tr": "Gizli ücretler veya sürpriz turist tuzakları yok. Dahil olan her şey rezervasyon öncesinde açıkça listelenir."
    },
    "Eco-Conscious Travel": {
        "ru": "Экологичный туризм",
        "ky": "Экологияга кам көрүү",
        "tr": "Çevre Dostu Seyahat"
    },
    "We practice Leave No Trace principles and directly support rural communities across every region we visit.": {
        "ru": "Мы следуем принципу «Не оставляй следов» и напрямую поддерживаем сельские общины в каждом регионе.",
        "ky": "Биз жаратылышты таза сактоо принциптерин карманабыз жана биз барган ар бир аймактагы жергиликтүү элди түздөн-түз колдойбуз.",
        "tr": "'İz Bırakma' ilkelerini uyguluyor ve ziyaret ettiğimiz her bölgedeki kırsal toplulukları doğrudan destekliyoruz."
    },
    "24/7 Personal Support": {
        "ru": "Персональная поддержка 24/7",
        "ky": "24/7 жеке колдоо",
        "tr": "7/24 Kişisel Destek"
    },
    "From your first WhatsApp message to your airport drop-off, a dedicated coordinator is always one call away.": {
        "ru": "От вашего первого сообщения в WhatsApp до проводов в аэропорт — персональный координатор всегда на связи.",
        "ky": "WhatsApp'тагы биринчи билдирүүңүздөн баштап аэропорттон узатууга чейин жеке координаторуңуз ар дайым байланышта болот.",
        "tr": "İlk WhatsApp mesajınızdan havaalanı transferinize kadar özel koordinatörünüz her zaman bir telefon uzağınızda."
    },
    "From": {
        "ru": "От",
        "ky": "Баштап",
        "tr": "Başlangıç"
    },
    "from": {
        "ru": "от",
        "ky": "баштап",
        "tr": "itibaren"
    },
    "per person": {
        "ru": "за человека",
        "ky": "адам башына",
        "tr": "kişi başı"
    },
    "Special Offers": {
        "ru": "Специальные предложения",
        "ky": "Атайын сунуштар",
        "tr": "Özel Fırsatlar"
    },
    "Follow us on Instagram": {
        "ru": "Подписывайтесь на нас в Instagram",
        "ky": "Биздин Instagram баракчабызга кошулуңуз",
        "tr": "Bizi Instagram'da Takip Edin"
    },
    "Email address": {
        "ru": "Электронная почта",
        "ky": "Электрондук почта",
        "tr": "E-posta adresi"
    },
    "Sary-Chelek Alpine Lakes Expedition": {
        "ru": "Экспедиция к альпийским озёрам Сары-Челек",
        "ky": "Сары-Челек бийик тоолуу көлдөрүнө экспедиция",
        "tr": "Sarı-Çelek Alp Gölleri Ekspedisyonu"
    },
    "Explore the untouched paradise of Sary-Chelek reserve with 7 pristine mountain lakes surrounded by nut forests and soaring Tian Shan peaks.": {
        "ru": "Исследуйте нетронутый рай заповедника Сары-Челек с 7 чистейшими горными озёрами в окружении реликтовых ореховых лесов и вершин Тянь-Шаня.",
        "ky": "Жаңгак токойлору жана Тянь-Шань чокулары курчаган 7 тунук тоо көлү бар Сары-Челек коругунун кол тийбеген бейишин изилдеңиз.",
        "tr": "Ceviz ormanları ve yükselen Tanrı Dağları zirveleriyle çevrili 7 el değmemiş dağ gölüne sahip Sarı-Çelek rezervinin cennetini keşfedin."
    },
    "Oriental Bazaars of Uzbekistan": {
        "ru": "Восточные базары Узбекистана",
        "ky": "Өзбекстандын чыгыш базарлары",
        "tr": "Özbekistan'ın Şark Pazarları"
    },
    "Immerse yourself in the fairy-tale colors, spices, ancient madrassas, and vibrant Silk Road bazaars across Samarkand and Bukhara.": {
        "ru": "Погрузитесь в сказочные краски, ароматы специй, древние медресе и шумные базары Великого Шёлкового пути в Самарканде и Бухаре.",
        "ky": "Самарканд менен Бухарадагы жомоктогудай түстөргө, татымалдарга, байыркы медреселерге жана Улуу Жибек жолунун жандуу базарларына сүңгүңүз.",
        "tr": "Semerkant ve Buhara genelinde masalsı renklere, baharatlara, antik medreselere ve canlı İpek Yolu pazarlarına kendinizi bırakın."
    },
    "Samarkand & Bukhara Express": {
        "ru": "Самарканд и Бухара Экспресс",
        "ky": "Самарканд жана Бухара Экспресс",
        "tr": "Semerkant ve Buhara Ekspresi"
    },
    "A comfortable journey through Uzbekistan's most iconic Silk Road architectural wonders and turquoise domes.": {
        "ru": "Комфортное путешествие по самым знаковым архитектурным чудесам и бирюзовым куполам Великого Шёлкового пути в Узбекистане.",
        "ky": "Өзбекстандын Улуу Жибек жолундагы эң атактуу архитектуралык кереметтери жана көгүлтүр куполдору боюнча ыңгайлуу саякат.",
        "tr": "Özbekistan'ın en ikonik İpek Yolu mimari harikaları ve turkuaz kubbeleri arasında konforlu bir yolculuk."
    },
    "Issyk-Kul & Song-Kul Nomad Odyssey": {
        "ru": "Кочевая одиссея: Иссык-Куль и Сон-Куль",
        "ky": "Ысык-Көл жана Соң-Көл көчмөндөр одиссеясы",
        "tr": "Issık Göl & Song-Kul Göçebe Destanı"
    },
    "Combine the alpine warmth of Issyk-Kul with high-altitude nomad yurt camping, horse riding, and eagle hunting demonstrations at Song-Kul lake.": {
        "ru": "Совместите тепло озера Иссык-Куль с ночёвкой в высокогорных юртах, конными прогулками и охотой с беркутом на озере Сон-Куль.",
        "ky": "Ысык-Көлдүн жылуу демин Соң-Көлдөгү бийик тоолуу боз үй лагери, ат минүү жана бүркүт салуу салты менен айкалыштырыңыз.",
        "tr": "Issık Göl'ün sıcaklığını Song-Kul gölünde yüksek irtifa yurt kampı, at binme ve kartal avı gösterileriyle birleştirin."
    },
    "Charyn Canyon & Almaty Lakes": {
        "ru": "Чарынский каньон и озёра Алматы",
        "ky": "Чарын каньону жана Алматы көлдөрү",
        "tr": "Çarın Kanyonu & Almatı Gölleri"
    },
    "Explore Kazakhstan's Grand Canyon alternative - Charyn Canyon, Kolsai lakes, and Kaindy sunken forest lake.": {
        "ru": "Откройте для себя казахстанский брат Гранд-Каньона — Чарынский каньон, озёра Кольсай и затопленный лес озера Каинды.",
        "ky": "Казакстандын Гранд-Каньону аталган Чарын каньонун, Көлсай көлдөрүн жана суу астындагы токою менен таанымал Кайыңды көлүн изилдеңиз.",
        "tr": "Kazakistan'ın Büyük Kanyon alternatifi olan Çarın Kanyonu'nu, Kolsay göllerini ve Kayındı batık orman gölünü keşfedin."
    },
    "Ala-Archa Peak & Bishkek Cultural Tour": {
        "ru": "Пик Ала-Арча и культурный тур по Бишкеку",
        "ky": "Ала-Арча чокусу жана Бишкек маданий туру",
        "tr": "Ala-Arça Zirvesi & Bişkek Kültür Turu"
    },
    "Perfect weekend escape: Bishkek city markets, Osh Bazaar, and hiking in the dramatic peaks of Ala-Archa National Park.": {
        "ru": "Идеальный тур выходного дня: колоритный Ошский базар в Бишкеке и треккинг среди величественных вершин национального парка Ала-Арча.",
        "ky": "Дем алыш күндөрү үчүн мыкты эс алуу: Бишкектин базарлары, Ош базары жана Ала-Арча улуттук паркынын кооз чокуларына жөө жүрүш.",
        "tr": "Mükemmel hafta sonu kaçamağı: Bişkek şehir pazarları, Oş Pazarı ve Ala-Arça Milli Parkı'nın etkileyici zirvelerinde yürüyüş."
    },
    "Alpine Lake": {
        "ru": "Горное озеро",
        "ky": "Тоо көлү",
        "tr": "Alp Gölü"
    },
    "Historical": {
        "ru": "История и культура",
        "ky": "Тарыхый жайлар",
        "tr": "Tarihi Yerler"
    },
    "National Park": {
        "ru": "Национальный парк",
        "ky": "Улуттук парк",
        "tr": "Milli Park"
    },
    "Ala-Archa National Park": {
        "ru": "Национальный парк Ала-Арча",
        "ky": "Ала-Арча улуттук паркы",
        "tr": "Ala-Arça Milli Parkı"
    },
    "Song-Kul Lake": {
        "ru": "Озеро Сон-Куль",
        "ky": "Соң-Көл",
        "tr": "Song-Kul Gölü"
    },
    "Kel-Suu Lake": {
        "ru": "Озеро Кель-Суу",
        "ky": "Кел-Суу көлү",
        "tr": "Kel-Suu Gölü"
    },
    "Issyk-Kul Lake": {
        "ru": "Озеро Иссык-Куль",
        "ky": "Ысык-Көл",
        "tr": "Issık Gölü"
    },
    "Skazka (Fairy Tale) Canyon": {
        "ru": "Каньон Сказка",
        "ky": "Жомок каньону",
        "tr": "Masal (Skazka) Kanyonu"
    },
    "Sary-Chelek Biosphere Reserve": {
        "ru": "Биосферный заповедник Сары-Челек",
        "ky": "Сары-Челек биосфералык коругу",
        "tr": "Sarı-Çelek Biyosfer Rezervi"
    },
    "👨‍👩‍👧 Семейный отдых": {
        "en": "👨‍👩‍👧 Family vacation",
        "ru": "👨‍👩‍👧 Семейный отдых",
        "ky": "👨‍👩‍👧 Үй-бүлөлүк эс алуу",
        "tr": "👨‍👩‍👧 Aile tatili"
    },
    "💰 Бюджетные групповые туры": {
        "en": "💰 Budget group tours",
        "ru": "💰 Бюджетные групповые туры",
        "ky": "💰 Бюджеттик тайпалык турлар",
        "tr": "💰 Bütçe dostu grup turları"
    },
    "Отправить": {
        "en": "Send",
        "ru": "Отправить",
        "ky": "Жөнөтүү",
        "tr": "Gönder"
    },
    "← Back": {
        "ru": "← Назад",
        "ky": "← Артка",
        "tr": "← Geri"
    },
    "Simple 4-Step Process": {
        "ru": "Простой процесс из 4 шагов",
        "ky": "4 кадамдан турган жөнөкөй процесс",
        "tr": "Basit 4 Adımlı Süreç"
    },
    "How to join our tour": {
        "ru": "Как присоединиться к нашему туру",
        "ky": "Биздин турга кантип кошулса болот",
        "tr": "Turumuza Nasıl Katılabilirsiniz"
    },
    "From choosing your route to meeting your guide at the airport — everything is transparent, fast, and stress-free.": {
        "ru": "От выбора маршрута до встречи с гидом в аэропорту — всё прозрачно, быстро и без лишних забот.",
        "ky": "Маршрутту тандоодон баштап аэропорттон гид менен жолугушууга чейин — баары ачык, тез жана жеңил.",
        "tr": "Rotanızı seçmekten havaalanında rehberinizle buluşmaya kadar her şey şeffaf, hızlı ve zahmetsiz."
    },
    "Choose Your Route & Dates": {
        "ru": "Выберите маршрут и даты",
        "ky": "Маршрутту жана даталарды тандаңыз",
        "tr": "Rotanızı ve Tarihlerinizi Seçin"
    },
    "Pick a scheduled group departure or request a custom private itinerary tailored to your pace and interests.": {
        "ru": "Выберите групповой тур с фиксированной датой или закажите индивидуальный маршрут под ваш темп и интересы.",
        "ky": "Белгиленген датадагы тайпалык турду тандаңыз же сиздин кызыкчылыгыңызга ылайыкталган жеке маршрут буйрутма кылыңыз.",
        "tr": "Planlanmış bir grup hareketi seçin veya hızınıza ve ilgi alanlarınıza uygun özel bir rota talep edin."
    },
    "⏱ Takes 2 minutes": {
        "ru": "⏱ Занимает 2 минуты",
        "ky": "⏱ 2 мүнөт убакыт алат",
        "tr": "⏱ 2 dakika sürer"
    },
    "Quick Confirmation with Manager": {
        "ru": "Быстрое подтверждение с менеджером",
        "ky": "Менеджер менен ыкчам тастыктоо",
        "tr": "Yönetici ile Hızlı Onay"
    },
    "Submit a short booking request. Our local travel specialist contacts you via WhatsApp or Email to answer all questions.": {
        "ru": "Оставьте короткую заявку. Наш специалист свяжется с вами в WhatsApp или по Email и ответит на все вопросы.",
        "ky": "Кыскача билдирме калтырыңыз. Биздин жергиликтүү адис WhatsApp же Email аркылуу байланышып, бардык суроолорго жооп берет.",
        "tr": "Kısa bir rezervasyon talebi gönderin. Yerel seyahat uzmanımız tüm sorularınızı yanıtlamak için WhatsApp veya E-posta yoluyla sizinle iletişime geçer."
    },
    "💬 Reply within 15–30 min": {
        "ru": "💬 Ответ за 15–30 минут",
        "ky": "💬 15–30 мүнөт ичинде жооп",
        "tr": "💬 15–30 dk içinde yanıt"
    },
    "Secure Your Spot (20% Deposit)": {
        "ru": "Закрепите место (предоплата 20%)",
        "ky": "Ордуңузду бекитиңиз (20% алдын ала төлөм)",
        "tr": "Yerinizi Ayırtın (%20 Kapora)"
    },
    "Reserve your seat with a 20% deposit by card or bank transfer. Receive your official voucher and packing checklist.": {
        "ru": "Забронируйте место, внеся 20% предоплаты картой или переводом. Получите официальный ваучер и чек-лист вещей.",
        "ky": "Карта же банктык которуу аркылуу 20% алдын ала төлөм менен ордуңузду брондоп, расмий ваучер жана даярдык тизмесин алыңыз.",
        "tr": "Kart veya banka havalesi ile %20 kapora ödeyerek koltuğunuzu ayırtın. Resmi belgenizi ve hazırlık listenizi alın."
    },
    "🔒 Safe & flexible terms": {
        "ru": "🔒 Безопасные и гибкие условия",
        "ky": "🔒 Коопсуз жана ийкемдүү шарттар",
        "tr": "🔒 Güvenli ve esnek koşullar"
    },
    "Arrive & Enjoy Central Asia": {
        "ru": "Прилетайте и наслаждайтесь путешествием",
        "ky": "Келиңиз жана Борбордук Азиядан ырахат алыңыз",
        "tr": "Gelin ve Orta Asya'nın Tadını Çıkarın"
    },
    "We meet you at the airport, handle all logistics, hotels, yurts, and 4x4 transport. Pay the remaining balance on arrival!": {
        "ru": "Мы встретим вас в аэропорту и возьмём на себя всю логистика, отели, юрты и джипы 4x4. Остаток суммы оплачивается по прибытии!",
        "ky": "Биз сизди аэропорттон тосуп алып, бардык логистиканы, мейманканаларды, боз үйлөрдү жана 4x4 унааларды камсыздайбыз. Калган сумманы келгенде төлөйсүз!",
        "tr": "Sizi havaalanında karşılıyor, tüm lojistik, otel, yurt ve 4x4 ulaşımı üstleniyoruz. Kalan bakiyeyi varışta ödeyin!"
    },
    "✈️ Airport pickup included": {
        "ru": "✈️ Встреча в аэропорту включена",
        "ky": "✈️ Аэропорттон тосуп алуу кирет",
        "tr": "✈️ Havaalanı karşılama dahil"
    },
    "Choose a Group Tour →": {
        "ru": "Выбрать групповой тур →",
        "ky": "Тайпалык тур тандоо →",
        "tr": "Grup Turu Seçin →"
    },
    "💬 Ask on WhatsApp": {
        "ru": "💬 Спросить в WhatsApp",
        "ky": "💬 WhatsApp аркылуу суроо",
        "tr": "💬 WhatsApp'tan Sorun"
    },
    "Syimyk Suiunbekov": {
        "ru": "Сыймык Суюнбеков",
        "ky": "Сыймык Сүйүнбеков",
        "tr": "Sıymık Süyünbekov"
    },
    "Owner": {
        "ru": "Основатель и руководитель",
        "ky": "Негиздөөчү жана жетекчи",
        "tr": "Kurucu & Yönetici"
    },
    "Experienced": {
        "ru": "Опытный эксперт по турам Центральной Азии",
        "ky": "Борбордук Азия турлары боюнча тажрыйбалуу эксперт",
        "tr": "Orta Asya turlarında deneyimli uzman"
    },
    "Our 5-day tour to Song-Kul lake with Elaman Travel was the highlight of our Central Asia journey. The yurt camp, the horses, and the starry sky were unforgettable!": {
        "ru": "Наш 5-дневный тур на озеро Сон-Куль с Elaman Travel стал лучшим моментом всего путешествия по Центральной Азии. Юрточный лагерь, лошади и звёздное небо были незабываемы!",
        "ky": "Elaman Travel менен Соң-Көлгө болгон 5 күндүк турубуз Борбордук Азиядагы саякатыбыздын эң мыкты учуру болду. Боз үй лагери, аттар жана жылдыздуу асман эстен кеткис таасир калтырды!",
        "tr": "Elaman Travel ile Song-Kul gölüne yaptığımız 5 günlük tur, Orta Asya yolculuğumuzun en unutulmaz kısmıydı. Yurt kampı, atlar ve yıldızlı gökyüzü muhteşemdi!"
    },
    "\"Our 5-day tour to Song-Kul lake with Elaman Travel was the highlight of our Central Asia journey. The yurt camp, the horses, and the starry sky were unforgettable!\"": {
        "ru": "«Наш 5-дневный тур на озеро Сон-Куль с Elaman Travel стал лучшим моментом всего путешествия по Центральной Азии. Юрточный лагерь, лошади и звёздное небо были незабываемы!»",
        "ky": "«Elaman Travel менен Соң-Көлгө болгон 5 күндүк турубуз Борбордук Азиядагы саякатыбыздын эң мыкты учуру болду. Боз үй лагери, аттар жана жылдыздуу асман эстен кеткис таасир калтырды!»",
        "tr": "\"Elaman Travel ile Song-Kul gölüne yaptığımız 5 günlük tur, Orta Asya yolculuğumuzun en unutulmaz kısmıydı. Yurt kampı, atlar ve yıldızlı gökyüzü muhteşemdi!\""
    },
    "Professional guides, comfortable 4x4 vehicles, and delicious traditional Kyrgyz cuisine. Elaman and his team are genuine locals who love their country.": {
        "ru": "Профессиональные гиды, комфортные внедорожники 4x4 и вкуснейшая традиционная кыргызская кухня. Эламан и его команда — настоящие местные жители, влюблённые в свою страну.",
        "ky": "Кесипкөй гиддер, ыңгайлуу 4x4 унаалар жана даамдуу улуттук кыргыз ашканасы. Эламан жана анын командасы — өз өлкөсүн чын жүрөктөн сүйгөн чыныгы мекенчил инсандар.",
        "tr": "Profesyonel rehberler, konforlu 4x4 araçlar ve lezzetli geleneksel Kırgız mutfağı. Elaman ve ekibi ülkelerini seven gerçek yereller."
    },
    "\"Professional guides, comfortable 4x4 vehicles, and delicious traditional Kyrgyz cuisine. Elaman and his team are genuine locals who love their country.\"": {
        "ru": "«Профессиональные гиды, комфортные внедорожники 4x4 и вкуснейшая традиционная кыргызская кухня. Эламан и его команда — настоящие местные жители, влюблённые в свою страну».",
        "ky": "«Кесипкөй гиддер, ыңгайлуу 4x4 унаалар жана даамдуу улуттук кыргыз ашканасы. Эламан жана анын командасы — өз өлкөсүн чын жүрөктөн сүйгөн чыныгы мекенчил инсандар».",
        "tr": "\"Profesyonel rehberler, konforlu 4x4 araçlar ve lezzetli geleneksel Kırgız mutfağı. Elaman ve ekibi ülkelerini seven gerçek yereller.\""
    },
    "Очень организованная поездка! Все тайминги соблюдены, гиды говорят на нескольких языках, а природа Кыргызстана просто захватывает дух. Обязательно вернемся!": {
        "en": "A wonderfully organized trip! All timings were respected, the guides speak multiple languages, and the nature of Kyrgyzstan is simply breathtaking. We will definitely return!",
        "ru": "Очень организованная поездка! Все тайминги соблюдены, гиды говорят на нескольких языках, а природа Кыргызстана просто захватывает дух. Обязательно вернемся!",
        "ky": "Эң мыкты уюштурулган саякат! Бардык убакыттар так сакталды, гиддер бир нече тилде сүйлөшөт, ал эми Кыргызстандын жаратылышы жөн гана суктандырат. Сөзсүз кайра келебиз!",
        "tr": "Çok iyi organize edilmiş bir gezi! Tüm zamanlamalara uyuldu, rehberler birkaç dil konuşuyor ve Kırgızistan'ın doğası nefes kesici. Kesinlikle tekrar geleceğiz!"
    },
    "\"Очень организованная поездка! Все тайминги соблюдены, гиды говорят на нескольких языках, а природа Кыргызстана просто захватывает дух. Обязательно вернемся!\"": {
        "en": "\"A wonderfully organized trip! All timings were respected, the guides speak multiple languages, and the nature of Kyrgyzstan is simply breathtaking. We will definitely return!\"",
        "ru": "«Очень организованная поездка! Все тайминги соблюдены, гиды говорят на нескольких языках, а природа Кыргызстана просто захватывает дух. Обязательно вернемся!»",
        "ky": "«Эң мыкты уюштурулган саякат! Бардык убакыттар так сакталды, гиддер бир нече тилде сүйлөшөт, ал эми Кыргызстандын жаратылышы жөн гана суктандырат. Сөзсүз кайра келебиз!»",
        "tr": "\"Çok iyi organize edilmiş bir gezi! Tüm zamanlamalara uyuldu, rehberler birkaç dil konuşuyor ve Kırgızistan'ın doğası nefes kesici. Kesinlikle tekrar geleceğiz!\""
    },
    "Incredible hospitality and authentic experience. The silk road architecture in Uzbekistan combined with the mountains of Kyrgyzstan made this trip truly unique.": {
        "ru": "Невероятное гостеприимство и аутентичный опыт. Архитектура Шёлкового пути в Узбекистане в сочетании с горами Кыргызстана сделали эту поездку по-настоящему уникальной.",
        "ky": "Укмуштуудай меймандостук жана нукура тажрыйба. Өзбекстандагы Жибек жолунун архитектурасы менен Кыргызстандын тоолорунун айкалышы бул саякатты чындап кайталангыс кылды.",
        "tr": "İnanılmaz misafirperverlik ve otantik deneyim. Özbekistan'daki İpek Yolu mimarisi Kırgızistan dağlarıyla birleşince bu geziyi gerçekten eşsiz kıldı."
    },
    "\"Incredible hospitality and authentic experience. The silk road architecture in Uzbekistan combined with the mountains of Kyrgyzstan made this trip truly unique.\"": {
        "ru": "«Невероятное гостеприимство и аутентичный опыт. Архитектура Шёлкового пути в Узбекистане в сочетании с горами Кыргызстана сделали эту поездку по-настоящему уникальной».",
        "ky": "«Укмуштуудай меймандостук жана нукура тажрыйба. Өзбекстандагы Жибек жолунун архитектурасы менен Кыргызстандын тоолорунун айкалышы бул саякатты чындап кайталангыс кылды».",
        "tr": "\"İnanılmaz misafirperverlik ve otantik deneyim. Özbekistan'daki İpek Yolu mimarisi Kırgızistan dağlarıyla birleşince bu geziyi gerçekten eşsiz kıldı.\""
    },
    "Инстаграмдан көрүү ↗": {
        "en": "View on Instagram ↗",
        "ru": "Смотреть в Instagram ↗",
        "ky": "Инстаграмдан көрүү ↗",
        "tr": "Instagram'da Gör ↗"
    },
    "Your Name": {
        "ru": "Ваше имя",
        "ky": "Сиздин атыңыз",
        "tr": "Adınız Soyadınız"
    },
    "Full Name": {
        "ru": "Полное имя",
        "ky": "Аты-жөнүңүз",
        "tr": "Ad Soyad"
    },
    "Email": {
        "ru": "Email",
        "ky": "Email",
        "tr": "E-posta"
    },
    "Phone / WhatsApp": {
        "ru": "Телефон / WhatsApp",
        "ky": "Телефон / WhatsApp",
        "tr": "Telefon / WhatsApp"
    },
    "Submit Request": {
        "ru": "Отправить заявку",
        "ky": "Билдирме жөнөтүү",
        "tr": "Talebi Gönder"
    },
    "Navigation": {
        "ru": "Навигация",
        "ky": "Навигация",
        "tr": "Gezinme"
    },
    "Бишкек шаары, Чүй проспектиси 124": {
        "en": "124 Chuy Avenue, Bishkek, Kyrgyzstan",
        "ru": "г. Бишкек, проспект Чуй 124",
        "ky": "Бишкек шаары, Чүй проспектиси 124",
        "tr": "Çuy Caddesi No: 124, Bişkek, Kırgızistan"
    },
    "Дүйшөмбү - Ишемби: 09:00 - 19:00": {
        "en": "Monday - Saturday: 09:00 - 19:00",
        "ru": "Понедельник - Суббота: 09:00 - 19:00",
        "ky": "Дүйшөмбү - Ишемби: 09:00 - 19:00",
        "tr": "Pazartesi - Cumartesi: 09:00 - 19:00"
    },
    "Previous": {
        "ru": "Назад",
        "ky": "Артка",
        "tr": "Önceki"
    },
    "Tour Programme": {
        "ru": "Программа тура по дням",
        "ky": "Турдун күндөлүк программасы",
        "tr": "Günlük Tur Programı"
    },
    "Itinerary": {
        "ru": "Маршрут по дням",
        "ky": "Күндөлүк маршрут",
        "tr": "Güzergah"
    },
    "Not Included": {
        "ru": "Не включено в стоимость",
        "ky": "Баага кирбейт",
        "tr": "Dahil Olmayanlar"
    },
    "Group Size": {
        "ru": "Размер группы",
        "ky": "Топтун көлөмү",
        "tr": "Grup Büyüklüğü"
    },
    "Difficulty": {
        "ru": "Сложность",
        "ky": "Татаалдыгы",
        "tr": "Zorluk"
    },
    "Frequently Asked Questions": {
        "ru": "Часто задаваемые вопросы",
        "ky": "Көп берилүүчү суроолор",
        "tr": "Sıkça Sorulan Sorular"
    },
    "📍 Реалдуу автожол аралыгы:": {
        "en": "📍 Real Driving Distance:",
        "ru": "📍 Реальное расстояние по трассе:",
        "ky": "📍 Реалдуу автожол аралыгы:",
        "tr": "📍 Gerçek Sürüş Mesafesi:"
    },
    "⏱ Жол убактысы:": {
        "en": "⏱ Estimated Driving Time:",
        "ru": "⏱ Время в пути:",
        "ky": "⏱ Жол убактысы:",
        "tr": "⏱ Tahmini Sürüş Süresi:"
    },
    "Эсептелүүдө...": {
        "en": "Calculating...",
        "ru": "Расчёт...",
        "ky": "Эсептелүүдө...",
        "tr": "Hesaplanıyor..."
    },
    "\"We built Elaman Travel for the traveler we used to be — curious, budget-aware, and looking for authentic adventures with people who actually cared.\"": {
        "en": "\"We built Elaman Travel for the traveler we used to be — curious, budget-aware, and looking for authentic adventures with people who actually cared.\"",
        "ru": "«Мы создали Elaman Travel для таких путешественников, какими были сами — любознательных, ценящих разумный бюджет и ищущих настоящие приключения с людьми, которым действительно не всё равно.»",
        "ky": "«Биз Elaman Travel'ди өзүбүздөй саякатчылар үчүн түздүк — кызыгуусу күчтүү, бюджетин туура пландаган жана чын дилинен кам көргөн инсандар менен чыныгы укмуштуу сапарларды издегендер үчүн.»",
        "tr": "\"Elaman Travel'ı bir zamanlar olduğumuz gezginler için kurduk — meraklı, bütçe dostu ve gerçekten değer veren insanlarla otantik maceralar arayanlar için.\""
    },
    "We built Elaman Travel for the traveler we used to be — curious, budget-aware, and looking for authentic adventures with people who actually cared.": {
        "en": "We built Elaman Travel for the traveler we used to be — curious, budget-aware, and looking for authentic adventures with people who actually cared.",
        "ru": "Мы создали Elaman Travel для таких путешественников, какими были сами — любознательных, ценящих разумный бюджет и ищущих настоящие приключения с людьми, которым действительно не всё равно.",
        "ky": "Биз Elaman Travel'ди өзүбүздөй саякатчылар үчүн түздүк — кызыгуусу күчтүү, бюджетин туура пландаган жана чын дилинен кам көргөн инсандар менен чыныгы укмуштуу сапарларды издегендер үчүн.",
        "tr": "Elaman Travel'ı bir zamanlar olduğumuz gezginler için kurduk — meraklı, bütçe dostu ve gerçekten değer veren insanlarla otantik maceralar arayanlar için."
    },
    "Bishkek & Ala-Archa Gorge": {
        "ru": "Бишкек и ущелье Ала-Арча",
        "ky": "Бишкек жана Ала-Арча капчыгайы",
        "tr": "Bişkek ve Ala-Arça Kanyonu"
    },
    "Almaty & Charyn Canyon": {
        "ru": "Алматы и Чарынский каньон",
        "ky": "Алматы жана Чарын каньону",
        "tr": "Almatı ve Çarın Kanyonu"
    },
    "Issyk-Kul & Son-Kul Jailoo": {
        "ru": "Иссык-Куль и джайлоо Сон-Куль",
        "ky": "Ысык-Көл жана Соң-Көл жайлоосу",
        "tr": "Issık Göl & Song-Kul Yaylası"
    },
    "Sary-Chelek Biosphere": {
        "ru": "Биосферный заповедник Сары-Челек",
        "ky": "Сары-Челек биосфералык коругу",
        "tr": "Sarı-Çelek Biyosfer Rezervi"
    },
    "Tashkent & Silk Bazaars": {
        "ru": "Ташкент и восточные базары",
        "ky": "Ташкент жана Жибек базарлары",
        "tr": "Taşkent ve İpek Pazarları"
    },
    "Uzbekistan Silk Road": {
        "ru": "Великий Шёлковый путь Узбекистана",
        "ky": "Өзбекстан Улуу Жибек жолу",
        "tr": "Özbekistan İpek Yolu"
    },
    "Tien Shan Highlands": {
        "ru": "Высокогорье Тянь-Шаня",
        "ky": "Тянь-Шань тоолору",
        "tr": "Tanrı Dağları Yaylaları"
    },
    "Central Asia Expedition": {
        "ru": "Экспедиция по Центральной Азии",
        "ky": "Борбордук Азия экспедициясы",
        "tr": "Orta Asya Ekspedisyonu"
    },
    "Fixed Dates": {
        "ru": "Фиксированные даты",
        "ky": "Белгиленген даталар",
        "tr": "Sabit Tarihler"
    },
    "🔥 Top Seller": {
        "ru": "🔥 Хит продаж",
        "ky": "🔥 Көп сатылган",
        "tr": "🔥 Çok Satan"
    },
    "🏆 Bestseller Deal": {
        "ru": "🏆 Выгодный бестселлер",
        "ky": "🏆 Хит сунуш",
        "tr": "🏆 Çok Satan Fırsat"
    },
    "Special Offer": {
        "ru": "Спецпредложение",
        "ky": "Атайын сунуш",
        "tr": "Özel Fırsat"
    },
    "✓ Thank you! Your message has been sent.": {
        "ru": "✓ Спасибо! Ваше сообщение успешно отправлено.",
        "ky": "✓ Рахмат! Билдирүүңүз ийгиликтүү жөнөтүлдү.",
        "tr": "✓ Teşekkürler! Mesajınız başarıyla gönderildi."
    },
    "✓ Sent": {
        "ru": "✓ Отправлено",
        "ky": "✓ Жөнөтүлдү",
        "tr": "✓ Gönderildi"
    },
    "Could not send your message. Please try again.": {
        "ru": "Не удалось отправить сообщение. Пожалуйста, попробуйте ещё раз.",
        "ky": "Билдирүүнү жөнөтүү мүмкүн болбоду. Кайра аракет кылып көрүңүз.",
        "tr": "Mesajınız gönderilemedi. Lütfen tekrar deneyin."
    },
    "Our team information will be available soon.": {
        "ru": "Информация о нашей команде скоро появится.",
        "ky": "Биздин команда тууралуу маалымат жакында жарыяланат.",
        "tr": "Ekip bilgilerimiz yakında eklenecektir."
    },
    "We don't sell trips.": {
        "ru": "Мы не продаём туры.",
        "ky": "Биз жөн гана тур сатпайбыз.",
        "tr": "Gezi satmıyoruz."
    },
    "We craft journeys.": {
        "ru": "Мы создаём путешествия.",
        "ky": "Биз унутулгус саякат курабыз.",
        "tr": "Yolculuklar tasarlıyoruz."
    },
    "We don't sell trips. We": {
        "ru": "Мы не продаём поездки. Мы",
        "ky": "Биз жөн гана сапар сатпайбыз. Биз",
        "tr": "Biz gezi satmıyoruz."
    },
    "craft journeys.": {
        "ru": "создаём путешествия.",
        "ky": "унутулгус саякат курабыз.",
        "tr": "Yolculuklar tasarlıyoruz."
    },
    "Elaman Travel — Discover Kyrgyzstan with Locals": {
        "ru": "Elaman Travel — Откройте Кыргызстан с местными",
        "ky": "Elaman Travel — Кыргызстанды жергиликтүүлөр менен ачыңыз",
        "tr": "Elaman Travel — Kırgızistan'ı Yerellerle Keşfedin"
    },
    "Group Tours — Elaman Travel | Small Group Adventures Across Central Asia": {
        "ru": "Групповые туры — Elaman Travel | Мини-группы по Центральной Азии",
        "ky": "Тайпалык турлар — Elaman Travel | Борбордук Азия боюнча саякаттар",
        "tr": "Grup Turları — Elaman Travel | Orta Asya Küçük Grup Maceraları"
    },
    "Private Tours — Elaman Travel | Central Asia Tailor-Made Expeditions": {
        "ru": "Индивидуальные туры — Elaman Travel | Авторские туры по Центральной Азии",
        "ky": "Жеке турлар — Elaman Travel | Борбордук Азия боюнча жеке экспедициялар",
        "tr": "Özel Turlar — Elaman Travel | Orta Asya Kişiye Özel Seferler"
    },
    "Destinations — Elaman Travel | Kyrgyzstan, Kazakhstan & Uzbekistan": {
        "ru": "Направления — Elaman Travel | Кыргызстан, Казахстан и Узбекистан",
        "ky": "Багыттар — Elaman Travel | Кыргызстан, Казакстан жана Өзбекстан",
        "tr": "Destinasyonlar — Elaman Travel | Kırgızistan, Kazakistan ve Özbekistan"
    },
    "Attractions — Elaman Travel | Top Natural & Cultural Sights of Central Asia": {
        "ru": "Достопримечательности — Elaman Travel | Лучшие места Центральной Азии",
        "ky": "Көрүнүктүү жерлер — Elaman Travel | Борбордук Азиянын мыкты жайлары",
        "tr": "Gezilecek Yerler — Elaman Travel | Orta Asya'nın Доğa ve Kültür Harikaları"
    },
    "Dream Tour Builder — Elaman Travel | Design Your Custom Central Asia Journey": {
        "ru": "Конструктор тура мечты — Elaman Travel | Создайте свой маршрут",
        "ky": "Кыялдагы тур конструктору — Elaman Travel | Жеке маршрут түзүңүз",
        "tr": "Hayalinizdeki Tur Oluşturucu — Elaman Travel | Özel Rotanızı Tasarlayın"
    },
    "Tour Details — Elaman Travel": {
        "ru": "Детали тура — Elaman Travel",
        "ky": "Тур тууралуу маалымат — Elaman Travel",
        "tr": "Tur Detayları — Elaman Travel"
    },
    "\"We built Elaman Travel for the traveler we used to be —": {
        "ru": "«Мы создали Elaman Travel для таких путешественников, какими были сами —",
        "ky": "«Биз Elaman Travel'ди өзүбүздөй саякатчылар үчүн түздүк —",
        "tr": "\"Elaman Travel'ı eskiden olduğumuz gezginler için kurduk —"
    },
    "curious, budget-aware, and looking for authentic adventures with people who": {
        "ru": "любознательных, ценящих разумный бюджет и ищущих настоящие приключения с людьми, которым",
        "ky": "кызыккан, бюджетин билген жана чыныгы камкор адамдар менен нукура саякат издегендер",
        "tr": "meraklı, bütçesini bilen ve gerçekten önemseyen insanlarla otantik maceralar"
    },
    "actually cared.\"": {
        "ru": "действительно не всё равно».",
        "ky": "үчүн».",
        "tr": "arayanlar için.\""
    },
    "Top #01 destinations": {
        "ru": "Топ #01 направлений,",
        "ky": "Саякатчылар сүйгөн",
        "tr": "Gezginlerin sevdiği"
    },
    "traveler's love": {
        "ru": "которые любят туристы",
        "ky": "мыкты багыттар",
        "tr": "en popüler rotalar"
    },
    "Top #01 destinations traveler's love": {
        "ru": "Популярные направления, которые любят туристы",
        "ky": "Саякатчылар сүйгөн эң мыкты багыттар",
        "tr": "Gezginlerin En Sevdiği Gözde Rotalar"
    },
    "Top notch attractions for": {
        "ru": "Лучшие достопримечательности для",
        "ky": "Кийинки саякатыңыз үчүн",
        "tr": "Bir sonraki maceranız için"
    },
    "your next adventure": {
        "ru": "вашего следующего приключения",
        "ky": "мыкты көрүнүктүү жерлер",
        "tr": "en etkileyici yerler"
    },
    "Discover the most breathtaking alpine lakes, canyons, and Silk Road heritage across Central Asia. Click any attraction to view detailed guides and photos.": {
        "ru": "Откройте самые захватывающие горные озёра, каньоны и наследие Великого Шёлкового пути в Центральной Азии. Нажмите на любую карточку, чтобы увидеть подробный гид и фото.",
        "ky": "Борбордук Азиядагы эң кооз тоо көлдөрүн, каньондорду жана Улуу Жибек жолунун мурастарын ачыңыз. Толук маалымат жана сүрөттөрдү көрүү үчүн каалаган жерди басыңыз.",
        "tr": "Orta Asya'daki en nefes kesici alp göllerini, kanyonları ve İpek Yolu mirasını keşfedin. Detaylı rehber ve fotoğraflar için herhangi bir yere tıklayın."
    },
    "📍 Kyrgyzstan": {
        "ru": "📍 Кыргызстан",
        "ky": "📍 Кыргызстан",
        "tr": "📍 Kırgızistan"
    },
    "📍 Uzbekistan": {
        "ru": "📍 Узбекистан",
        "ky": "📍 Өзбекстан",
        "tr": "📍 Özbekistan"
    },
    "📍 Kazakhstan": {
        "ru": "📍 Казахстан",
        "ky": "📍 Казакстан",
        "tr": "📍 Kazakistan"
    },
    "🇰🇬 Kyrgyzstan": {
        "ru": "🇰🇬 Кыргызстан",
        "ky": "🇰🇬 Кыргызстан",
        "tr": "🇰🇬 Kırgızistan"
    },
    "🇺🇿 Uzbekistan": {
        "ru": "🇺🇿 Узбекистан",
        "ky": "🇺🇿 Өзбекстан",
        "tr": "🇺🇿 Özbekistan"
    },
    "🇰🇿 Kazakhstan": {
        "ru": "🇰🇿 Казахстан",
        "ky": "🇰🇿 Казакстан",
        "tr": "🇰🇿 Kazakistan"
    },
    "🇹🇷 Turkey": {
        "ru": "🇹🇷 Турция",
        "ky": "🇹🇷 Түркия",
        "tr": "🇹🇷 Türkiye"
    },
    "📍 KG · KZ · UZ": {
        "ru": "📍 КГ · КЗ · УЗ",
        "ky": "📍 КГ · КЗ · ӨЗ",
        "tr": "📍 KG · KZ · UZ"
    },
    "🏆 #1 · Uzbekistan": {
        "ru": "🏆 #1 · Узбекистан",
        "ky": "🏆 #1 · Өзбекстан",
        "tr": "🏆 #1 · Özbekistan"
    },
    "🔥 #2 · Samarkand": {
        "ru": "🔥 #2 · Самарканд",
        "ky": "🔥 #2 · Самарканд",
        "tr": "🔥 #2 · Semerkant"
    },
    "🔥 #3 · Kyrgyzstan": {
        "ru": "🔥 #3 · Кыргызстан",
        "ky": "🔥 #3 · Кыргызстан",
        "tr": "🔥 #3 · Kırgızistan"
    },
    "✨ Issyk-Kul & Son-Kul": {
        "ru": "✨ Иссык-Куль и Сон-Куль",
        "ky": "✨ Ысык-Көл жана Соң-Көл",
        "tr": "✨ Issık Göl & Song-Kul"
    },
    "🔥 30% OFF · Bishkek": {
        "ru": "🔥 Скидка 30% · Бишкек",
        "ky": "🔥 30% Арзандатуу · Бишкек",
        "tr": "🔥 %30 İndirim · Bişkek"
    },
    "🔥 20% OFF · Kazakhstan": {
        "ru": "🔥 Скидка 20% · Казахстан",
        "ky": "🔥 20% Арзандатуу · Казакстан",
        "tr": "🔥 %20 İndirim · Kazakistan"
    },
    "Issyk-Kul Region (1,607 m)": {
        "ru": "Иссык-Кульская область (1 607 м)",
        "ky": "Ысык-Көл облусу (1 607 м)",
        "tr": "Issık Göl Bölgesi (1.607 m)"
    },
    "The world's second-largest alpine lake, surrounded by snow-dusted Tien Shan peaks. Known as the \"Warm Lake\" because it never freezes even in bitter winter cold.": {
        "ru": "Второе по величине высокогорное озеро в мире, окружённое заснеженными пиками Тянь-Шаня. Известно как «Тёплое озеро», так как не замерзает даже зимой.",
        "ky": "Ак карлуу Тянь-Шань чокулары менен курчалган дүйнөдөгү экинчи эң чоң тоо көлү. Кышкы катуу суукта да тоңбогондуктан «Жылуу көл» деп аталат.",
        "tr": "Karlı Tanrı Dağları zirveleriyle çevrili, dünyanın ikinci en büyük alp gölü. Şiddetli kış soğuklarında bile donmadığı için 'Sıcak Göl' olarak bilinir."
    },
    "Explore in Tours": {
        "ru": "Смотреть в турах",
        "ky": "Турлардан көрүү",
        "tr": "Turlarda Keşfet"
    },
    "Nomadic Highlands": {
        "ru": "Кочевые высокогорья",
        "ky": "Көчмөндөр жайлоосу",
        "tr": "Göçebe Yaylaları"
    },
    "Son-Kul Lake": {
        "ru": "Озеро Сон-Куль",
        "ky": "Соң-Көл",
        "tr": "Song-Kul Gölü"
    },
    "Naryn Region (3,016 m)": {
        "ru": "Нарынская область (3 016 м)",
        "ky": "Нарын облусу (3 016 м)",
        "tr": "Narın Bölgesi (3.016 m)"
    },
    "High-altitude alpine pasture where Kyrgyz semi-nomads graze herds of horses and welcome travelers into authentic felt yurts under the brightest star-filled skies.": {
        "ru": "Высокогорное джайлоо, где кыргызские кочевники пасут табуны лошадей и встречают путников в настоящих войлочных юртах под ярким звёздным небом.",
        "ky": "Кыргыз көчмөндөрү жылкы багып, саякатчыларды жылдыздуу асман алдында нукура кийиз боз үйлөрдө тосуп алган бийик тоолуу жайлоо.",
        "tr": "Kırgız göçebelerinin at sürülerini otlattığı ve gezginleri yıldızlı gökyüzü altında otantik keçe yurtlarda ağırladığı yüksek irtifa alp yaylası."
    },
    "Pristine high-altitude alpine lake where Kyrgyz semi-nomads graze herds of horses and welcome travelers into authentic felt yurts under the brightest star-filled skies.": {
        "ru": "Чистейшее высокогорное озеро, где кыргызские кочевники пасут табуны лошадей и встречают гостей в войлочных юртах под звёздным небом.",
        "ky": "Кыргыз көчмөндөрү жылкы багып, саякатчыларды жылдыздуу асман алдында нукура боз үйлөрдө тосуп алган тунук бийик тоолуу көл.",
        "tr": "Kırgız göçebelerinin at sürülerini otlattığı ve gezginleri yıldızlı gökyüzü altında otantik keçe yurtlarda ağırladığı el değmemiş alp gölü."
    },
    "Chuy Valley (45 mins from Bishkek)": {
        "ru": "Чуйская долина (45 мин от Бишкека)",
        "ky": "Чүй өрөөнү (Бишкектен 45 мүнөт)",
        "tr": "Çuy Vadisi (Bişkek'ten 45 dk)"
    },
    "Dramatic alpine gorge with glacier-fed torrents, scented juniper forests, and climbing routes up to Ak-Sai waterfall and towering 4,000m summits.": {
        "ru": "Живописное горное ущелье с ледниковыми реками, ароматными арчовыми лесами и тропами к водопаду Ак-Сай и вершинам свыше 4 000 м.",
        "ky": "Мөңгү суулары, жыпар жыттуу арча токойлору жана Ак-Сай шаркыратмасы менен 4 000 метрлик чокуларга алып баруучу кооз тоо капчыгайы.",
        "tr": "Buzul nehirleri, kokulu ardıç ormanları ve Ak-Say şelalesi ile 4.000 metrelik zirvelere uzanan tırmanış rotalarıyla etkileyici alp vadisi."
    },
    "UNESCO Biosphere": {
        "ru": "Биосфера ЮНЕСКО",
        "ky": "ЮНЕСКО биосферасы",
        "tr": "UNESCO Biyosferi"
    },
    "UNESCO Biosphere Reserve": {
        "ru": "Биосферный заповедник ЮНЕСКО",
        "ky": "ЮНЕСКО биосфералык коругу",
        "tr": "UNESCO Biyosfer Rezervi"
    },
    "Sary-Chelek Reserve": {
        "ru": "Заповедник Сары-Челек",
        "ky": "Сары-Челек коругу",
        "tr": "Sarı-Çelek Rezervi"
    },
    "Jalal-Abad Region (1,878 m)": {
        "ru": "Джалал-Абадская область (1 878 м)",
        "ky": "Жалал-Абад облусу (1 878 м)",
        "tr": "Celal-Abad Bölgesi (1.878 m)"
    },
    "Enchanting mountain lake encircled by ancient walnut groves, wild fruit forests, and rugged Chatkal peaks with seven tranquil satellite lakes.": {
        "ru": "Чарующее горное озеро в окружении реликтовых ореховых рощ, диких плодовых лесов и скалистых вершин Чаткала с семью чистейшими озёрами.",
        "ky": "Байыркы жаңгак токойлору, жапайы жемиш бактары жана Чаткалдын аскалуу чокулары менен курчалган жети тунук тоо көлү.",
        "tr": "Antik ceviz koruları, yabani meyve ormanları ve Çatkal zirveleriyle çevrili, yedi sakin uydu gölüne sahip büyüleyici dağ gölü."
    },
    "Emerald-green alpine jewel hidden among ancient wild walnut forests, fruit groves, and sheer limestone cliffs in the Chatkal mountain range.": {
        "ru": "Изумрудная жемчужина среди древних ореховых лесов, фруктовых рощ и отвесных известняковых скал Чаткальского хребта.",
        "ky": "Чаткал тоо кыркасындагы байыркы жаңгак токойлорунун жана тик аскалардын арасында катылган зумруд түстүү тоо бермети.",
        "tr": "Çatkal dağlarında antik yabani ceviz ormanları ve sarp kireçtaşı kayalıkları arasında gizlenmiş zümrüt yeşili alp mücevheri."
    },
    "Red Canyon": {
        "ru": "Красный каньон",
        "ky": "Кызыл каньон",
        "tr": "Kızıl Kanyon"
    },
    "Red Badlands & Canyons": {
        "ru": "Красные каньоны",
        "ky": "Кызыл аскалар жана каньондор",
        "tr": "Kızıl Kanyonlar"
    },
    "South Shore, Issyk-Kul": {
        "ru": "Южный берег Иссык-Куля",
        "ky": "Ысык-Көлдүн түштүк жээги",
        "tr": "Güney Sahili, Issık Göl"
    },
    "South Shore, Lake Issyk-Kul (Tosor)": {
        "ru": "Южный берег Иссык-Куля (Тосор)",
        "ky": "Ысык-Көлдүн түштүк жээги (Тосор)",
        "tr": "Güney Sahili, Issık Göl (Tosor)"
    },
    "Eroded red clay and sandstone formations resembling dragons, palaces, and sleeping giants against the deep blue backdrop of Lake Issyk-Kul.": {
        "ru": "Причудливые скалы из красной глины и песчаника, напоминающие драконов, замки и спящих великанов на фоне синевы Иссык-Куля.",
        "ky": "Ысык-Көлдүн көпкөк фонунда ажыдаарларды, хан сарайларды жана уктап жаткан дөөлөрдү элестеткен кызыл чопо жана кумдук аскалар.",
        "tr": "Issık Göl'ün derin maviliği önünde ejderhaları, sarayları ve uyuyan devleri andıran kızıl kil ve kumtaşı oluşumları."
    },
    "Silk Road Heritage": {
        "ru": "Наследие Шёлкового пути",
        "ky": "Жибек жолунун мурасы",
        "tr": "İpek Yolu Mirası"
    },
    "Registan Square": {
        "ru": "Площадь Регистан",
        "ky": "Регистан аянты",
        "tr": "Registan Meydanı"
    },
    "Registan Square (Samarkand)": {
        "ru": "Площадь Регистан (Самарканд)",
        "ky": "Регистан аянты (Самарканд)",
        "tr": "Registan Meydanı (Semerkant)"
    },
    "Samarkand, Uzbekistan": {
        "ru": "Самарканд, Узбекистан",
        "ky": "Самарканд, Өзбекстан",
        "tr": "Semerkant, Özbekistan"
    },
    "The jewel of the Timurid empire. Three monumental medieval madrassas adorned with gleaming majolica mosaics, azure tilework, and grand domes.": {
        "ru": "Жемчужина империи Тимуридов. Три величественных средневековых медресе, украшенных сверкающей майоликой, лазурной мозаикой и куполами.",
        "ky": "Тимуриддер империясынын асыл ташы. Жаркыраган майолика мозаикалары жана көгүлтүр куполдор менен кооздолгон үч монументалдуу орто кылымдык медресе.",
        "tr": "Timur İmparatorluğu'nun mücevheri. Parıldayan çini mozaikler ve turkuaz kubbelerle bezeli üç anıtsal ortaçağ medresesi."
    },
    "The jewel of the Timurid empire. Three monumental medieval madrassas adorned with gleaming majolica mosaics and azure tilework.": {
        "ru": "Жемчужина империи Тимуридов. Три величественных средневековых медресе, украшенных сверкающей майоликой и лазурной мозаикой.",
        "ky": "Тимуриддер империясынын асыл ташы. Жаркыраган майолика жана көгүлтүр мозаика менен кооздолгон үч орто кылымдык медресе.",
        "tr": "Timur İmparatorluğu'nun mücevheri. Parıldayan майолика mozaikler ve turkuaz çinilerle bezeli üç anıtsal ortaçağ medresesi."
    },
    "View All Central Asia Attractions (12+)": {
        "ru": "Смотреть все достопримечательности (12+)",
        "ky": "Бардык көрүнүктүү жерлерди көрүү (12+)",
        "tr": "Tüm Orta Asya Gezilecek Yerlerini Gör (12+)"
    },
    "Guaranteed fixed departure dates, certified local guides, and small friendly groups of 8–14 travelers": {
        "ru": "Гарантированные фиксированные даты выезда, сертифицированные местные гиды и дружные мини-группы по 8–14 человек",
        "ky": "Кепилденген чыгуу даталары, сертификатталган жергиликтүү гиддер жана 8–14 саякатчыдан турган чакан ынтымактуу топтор",
        "tr": "Garantili sabit hareket tarihleri, sertifikalı yerel rehberler ve 8-14 kişilik samimi küçük gruplar"
    },
    "View All Group Tours": {
        "ru": "Смотреть все групповые туры",
        "ky": "Бардык тайпалык турларды көрүү",
        "tr": "Tüm Grup Turlarını Gör"
    },
    "👥 Small Group": {
        "ru": "👥 Мини-группа",
        "ky": "👥 Чакан топ",
        "tr": "👥 Küçük Grup"
    },
    "Small Group": {
        "ru": "Мини-группа",
        "ky": "Чакан топ",
        "tr": "Küçük Grup"
    },
    "Tashkent, Bukhara & Silk Bazaars": {
        "ru": "Ташкент, Бухара и восточные базары",
        "ky": "Ташкент, Бухара жана Жибек базарлары",
        "tr": "Taşkent, Buhara & İpek Pazarları"
    },
    "✨ AI Travel Assistant": {
        "ru": "✨ ИИ-помощник по турам",
        "ky": "✨ AI Саякат жардамчысы",
        "tr": "✨ AI Seyahat Asistanı"
    },
    "Your Personal AI Travel Concierge": {
        "ru": "Ваш персональный ИИ-консьерж по турам",
        "ky": "Сиздин жеке AI саякат консьержиңиз",
        "tr": "Kişisel Yapay Zeka Seyahat Danışmanınız"
    },
    "Ask any question about Central Asia tours, get personalized recommendations, packing advice, or let AI generate the ultimate itinerary for your travel style.": {
        "ru": "Задайте любой вопрос о турах по Центральной Азии, получите персональные рекомендации, советы по сборам или позвольте ИИ составить идеальный маршрут под ваш стиль отдыха.",
        "ky": "Борбордук Азия турлары боюнча каалаган сурооңузду бериңиз, жеке сунуштарды, сапарга даярдык боюнча кеңештерди алыңыз же AI сиздин стилиңизге ылайык мыкты маршрут түзүп берсин.",
        "tr": "Orta Asya turları hakkında istediğiniz soruyu sorun, kişisel öneriler ve hazırlık tavsiyeleri alın veya yapay zekanın seyahat tarzınıza en uygun rotayı oluşturmasına izin verin."
    },
    "💬 Ask AI Assistant": {
        "ru": "💬 Спросить ИИ-ассистента",
        "ky": "💬 AI Жардамчыдан суроо",
        "tr": "💬 AI Asistana Sor"
    },
    "🎯 Guided Tour Matcher": {
        "ru": "🎯 Интерактивный подбор тура",
        "ky": "🎯 Интерактивдүү тур тандоо",
        "tr": "🎯 Rehberli Tur Eşleştirici"
    },
    "🕌 Шелковый путь & Самарканд": {
        "en": "🕌 Silk Road & Samarkand",
        "ru": "🕌 Шелковый путь & Самарканд",
        "ky": "🕌 Жибек жолу & Самарканд",
        "tr": "🕌 İpek Yolu & Semerkant"
    },
    "☀️ Сезон & Погода": {
        "en": "☀️ Best Season & Weather",
        "ru": "☀️ Сезон & Погода",
        "ky": "☀️ Сезон & Аба ырайы",
        "tr": "☀️ Sezon & Hava Durumu"
    },
    "🐎 Юрты & Кочевники": {
        "en": "🐎 Yurts & Nomadic Life",
        "ru": "🐎 Юрты & Кочевники",
        "ky": "🐎 Боз үйлөр & Көчмөндөр",
        "tr": "🐎 Yurtlar & Göçebeler"
    },
    "Здравствуйте! Я ваш персональный ИИ-ассистент по путешествиям Elaman Travel.": {
        "en": "Hello! I am your personal Elaman Travel AI Concierge.",
        "ru": "Здравствуйте! Я ваш персональный ИИ-ассистент по путешествиям Elaman Travel.",
        "ky": "Саламатсызбы! Мен сиздин Elaman Travel боюнча жеке AI саякат жардамчыңызмын.",
        "tr": "Merhaba! Ben kişisel Elaman Travel Yapay Zeka Seyahat Asistanınızım."
    },
    "Я знаю всё о маршрутах по Кыргызстану, Узбекистану и Казахстану! Нажмите любую подсказку выше или напишите свой вопрос: я подскажу лучший тур, расскажу о погоде, ценах или помогу составить индивидуальный план поездки.": {
        "en": "I know everything about itineraries across Kyrgyzstan, Uzbekistan, and Kazakhstan! Click any prompt above or type your question: I will suggest the best tour, share weather and pricing info, or help craft a custom trip plan.",
        "ru": "Я знаю всё о маршрутах по Кыргызстану, Узбекистану и Казахстану! Нажмите любую подсказку выше или напишите свой вопрос: я подскажу лучший тур, расскажу о погоде, ценах или помогу составить индивидуальный план поездки.",
        "ky": "Мен Кыргызстан, Өзбекстан жана Казакстан боюнча бардык маршруттарды билем! Жогорудагы баскычтардын бирин басыңыз же сурооңузду жазыңыз: мен эң мыкты турду сунуштайм, аба ырайы, баалар тууралуу айтып берем же жеке саякат планын түзүүгө жардам берем.",
        "tr": "Kırgızistan, Özbekistan ve Kazakistan rotaları hakkında her şeyi biliyorum! Yukarıdaki ipuçlarından birine tıklayın veya sorunuzu yazın: en iyi turu önerebilir, hava durumu ve fiyatlar hakkında bilgi verebilir veya özel gezi planı hazırlamanıza yardımcı olabilirim."
    },
    "Who are you traveling with?": {
        "ru": "С кем вы планируете путешествовать?",
        "ky": "Ким менен саякаттайсыз?",
        "tr": "Kiminle seyahat ediyorsunuz?"
    },
    "Solo Adventurer": {
        "ru": "Один (Соло-путешественник)",
        "ky": "Жалгыз саякатчы",
        "tr": "Yalnız Maceracı"
    },
    "Seeking freedom and meeting new travel buddies": {
        "ru": "Свобода путешествий и новые друзья в группе",
        "ky": "Эркиндик жана жаңы саякатчы досторду табуу",
        "tr": "Özgürlük arayan ve yeni seyahat arkadaşlarıyla tanışmak isteyen"
    },
    "As a Couple": {
        "ru": "Вдвоём (Пара)",
        "ky": "Түгөйлөр (Эки адам)",
        "tr": "Çift Olarak"
    },
    "Romantic, scenic, and peaceful destinations": {
        "ru": "Романтичные, живописные и уединённые локации",
        "ky": "Романтикалуу, кооз жана тынч багыттар",
        "tr": "Romantik, manzaralı ve huzurlu rotalar"
    },
    "With Family": {
        "ru": "С семьёй",
        "ky": "Үй-бүлө менен",
        "tr": "Aile İle"
    },
    "Comfortable stays, easy transport, and safe trails": {
        "ru": "Комфортное проживание, удобный транспорт и безопасные тропы",
        "ky": "Ыңгайлуу жатакана, жеңил транспорт жана коопсуз жолдор",
        "tr": "Konforlu konaklama, rahat ulaşım ve güvenli паркурлар"
    },
    "Group of Friends": {
        "ru": "Компания друзей",
        "ky": "Достор тобу",
        "tr": "Arkadaş Grubu"
    },
    "High energy adventures and active itineraries": {
        "ru": "Драйвовые приключения и насыщенные маршруты",
        "ky": "Жигердүү укмуштуу окуялар жана активдүү маршруттар",
        "tr": "Yüksek enerjili maceralar ve aktif rotalar"
    },
    "What is your preferred travel style?": {
        "ru": "Какой стиль отдыха вам ближе?",
        "ky": "Кандай саякат стилин жактырасыз?",
        "tr": "Tercih ettiğiniz seyahat tarzı nedir?"
    },
    "Nature & Lakes": {
        "ru": "Природа и горные озёра",
        "ky": "Жаратылыш жана көлдөр",
        "tr": "Doğa ve Göller"
    },
    "Crystal clear alpine waters & mountain passes": {
        "ru": "Кристально чистые альпийские озёра и перевалы",
        "ky": "Тунук тоо көлдөрү жана бийик ашуулар",
        "tr": "Kristal berraklığında alp suları ve dağ geçitleri"
    },
    "Heritage & Culture": {
        "ru": "История и культура",
        "ky": "Мурас жана маданият",
        "tr": "Miras ve Kültür"
    },
    "Ancient Silk Road monuments & nomadic lore": {
        "ru": "Древние памятники Шёлкового пути и кочевые традиции",
        "ky": "Байыркы Жибек жолунун эстеликтери жана көчмөн салты",
        "tr": "Antik İpek Yolu anıtları ve göçebe kültürü"
    },
    "High Altitude Trekking": {
        "ru": "Высокогорный треккинг",
        "ky": "Бийик тоолуу треккинг",
        "tr": "Yüksek İrtifa Yürüyüşü"
    },
    "Camping under starry skies & hiking peaks": {
        "ru": "Ночёвки под звёздным небом и восхождения к вершинам",
        "ky": "Жылдыздуу асман алдында лагерь жана чокуларга чыгуу",
        "tr": "Yıldızlı gökyüzü altında kamp ve zirve yürüyüşleri"
    },
    "Relaxed Escape": {
        "ru": "Спокойный релакс-тур",
        "ky": "Жайбаракат эс алуу",
        "tr": "Rahatlatıcı Kaçamak"
    },
    "Warm beaches, scenic viewpoints & gourmet dining": {
        "ru": "Тёплые пляжи, панорамные виды и национальная гастрономия",
        "ky": "Жылуу жээктер, кооз панорамалар жана даамдуу тамак-аш",
        "tr": "Sıcak sahiller, manzaralı тепелер ve gurme lezzetler"
    },
    "How long is your ideal vacation?": {
        "ru": "Какова идеальная длительность вашего отпуска?",
        "ky": "Сиздин идеалдуу эс алууңуз канча күнгө созулат?",
        "tr": "İdeal tatil süreniz ne kadar?"
    },
    "1 – 3 Days": {
        "ru": "1 – 3 дня",
        "ky": "1 – 3 күн",
        "tr": "1 – 3 Gün"
    },
    "Quick weekend retreat": {
        "ru": "Короткий выезд на выходные",
        "ky": "Дем алыш күндөрү кыска эс алуу",
        "tr": "Hızlı hafta sonu kaçamağı"
    },
    "4 – 7 Days": {
        "ru": "4 – 7 дней",
        "ky": "4 – 7 күн",
        "tr": "4 – 7 Gün"
    },
    "Classic immersive itinerary": {
        "ru": "Классический насыщенный маршрут",
        "ky": "Классикалык толук кандуу маршрут",
        "tr": "Klasik kapsamlı rota"
    },
    "8+ Days": {
        "ru": "8+ дней",
        "ky": "8+ күн",
        "tr": "8+ Gün"
    },
    "Grand expedition": {
        "ru": "Большая экспедиция по региону",
        "ky": "Чоң экспедиция",
        "tr": "Büyük ekspedisyon"
    },
    "What is your budget per person?": {
        "ru": "Каков ваш ориентировочный бюджет на человека?",
        "ky": "Бир адамга болжолдуу бюджетиңиз канча?",
        "tr": "Kişi başı bütçeniz nedir?"
    },
    "Standard ($300 – $550)": {
        "ru": "Стандарт ($300 – $550)",
        "ky": "Стандарт ($300 – $550)",
        "tr": "Standart (300$ – 550$)"
    },
    "Full group package with all essentials": {
        "ru": "Полный групповой пакет со всем необходимым",
        "ky": "Бардык керектүү кызматтары бар толук тайпалык пакет",
        "tr": "Tüm temel ihtiyaçları içeren там grup paketi"
    },
    "Premium ($600+)": {
        "ru": "Премиум ($600+)",
        "ky": "Премиум ($600+)",
        "tr": "Premium (600$+)"
    },
    "Top boutique hotels & private guide": {
        "ru": "Лучшие бутик-отели и индивидуальный гид",
        "ky": "Мыкты бутик-мейманканалар жана жеке гид",
        "tr": "En iyi butik oteller ve özel rehber"
    },
    "✨ 100% AI Match Found!": {
        "ru": "✨ 100% Идеальное совпадение найдено!",
        "ky": "✨ 100% Мыкты тур табылды!",
        "tr": "✨ %100 Yapay Zeka Eşleşmesi Bulundu!"
    },
    "Book on WhatsApp": {
        "ru": "Забронировать в WhatsApp",
        "ky": "WhatsApp аркылуу брондоо",
        "tr": "WhatsApp'tan Rezervasyon Yap"
    },
    "Retake Matcher": {
        "ru": "Пройти подбор заново",
        "ky": "Кайрадан тандоо",
        "tr": "Testi Tekrarla"
    },
    "Easy Process": {
        "ru": "Простой процесс",
        "ky": "Жөнөкөй процесс",
        "tr": "Kolay Süreç"
    },
    "How to join our tour?": {
        "ru": "Как присоединиться к нашему туру?",
        "ky": "Биздин турга кантип кошулса болот?",
        "tr": "Turumuza nasıl katılabilirsiniz?"
    },
    "From your first dream to watching the sunset over nomadic lakes — joining our expeditions is simple, transparent, and hassle-free.": {
        "ru": "От первой мечты до заката над высокогорными озёрами — присоединиться к нашим экспедициям просто, прозрачно и без хлопот.",
        "ky": "Алгачкы кыялыңыздан баштап көчмөн көлдөрдөгү күндүн батышына чейин — биздин экспедицияларга кошулуу жөнөкөй, ачык жана жеңил.",
        "tr": "İlk hayalinizden göçebe gölleri üzerinde gün batımını izlemeye kadar — seferlerimize katılmak basit, şeffaf ve zahmetsizdir."
    },
    "Choose Your Tour": {
        "ru": "Выберите свой тур",
        "ky": "Туруңузду тандаңыз",
        "tr": "Turunuzu Seçin"
    },
    "Browse our upcoming group tours or let our AI Concierge match the perfect route for your schedule and budget.": {
        "ru": "Выберите один из ближайших групповых туров или позвольте ИИ-консьержу подобрать маршрут под ваши даты и бюджет.",
        "ky": "Алдыдагы тайпалык турларды карап чыгыңыз же AI-консьерж сиздин убактыңызга жана бюджетиңизге ылайык маршрут тандап берсин.",
        "tr": "Yaklaşan grup turlarımıza göz atın veya AI Danışmanımızın takviminize ve bütçenize en uygun rotayı bulmasına izin verin."
    },
    "10+ Routes Available": {
        "ru": "10+ доступных маршрутов",
        "ky": "10+ жеткиликтүү маршрут",
        "tr": "10+ Mevcut Rota"
    },
    "Select Dates & Details": {
        "ru": "Выберите даты и детали",
        "ky": "Даталарды жана деталдарды тандаңыз",
        "tr": "Tarihleri ve Detayları Seçin"
    },
    "Click \"Book Now\" on any tour page or reach us via WhatsApp. Specify traveler count and any extra services (drones, single room).": {
        "ru": "Нажмите «Забронировать» на странице тура или напишите нам в WhatsApp. Укажите количество участников и дополнительные пожелания.",
        "ky": "Каалаган тур баракчасынан «Брондоо» баскычын басыңыз же WhatsApp аркылуу жазыңыз. Саякатчылардын санын жана кошумча кызматтарды белгилеңиз.",
        "tr": "Herhangi bir tur sayfasında 'Rezervasyon Yap'a tıklayın veya WhatsApp'tan bize ulaşın. Kişi sayısını ve ekstra hizmetleri belirtin."
    },
    "Fast Online Form": {
        "ru": "Быстрая онлайн-заявка",
        "ky": "Тез онлайн-форма",
        "tr": "Hızlı Online Form"
    },
    "Pay 30% Deposit": {
        "ru": "Внесите 30% депозит",
        "ky": "30% алдын ала төлөм",
        "tr": "%30 Kapora Ödeyin"
    },
    "Secure your spot in the group with a flexible 30% reservation deposit. We send the official contract, checklist, and group chat link.": {
        "ru": "Закрепите место в группе с помощью гибкого депозита 30%. Мы отправим официальный договор, чек-лист снаряжения и ссылку на чат группы.",
        "ky": "Ийкемдүү 30% алдын ала төлөм менен топтогу ордуңузду бекитиңиз. Биз расмий келишимди, даярдык тизмесин жана тайпалык чат шилтемесин жөнөтөбүз.",
        "tr": "Esnek %30 rezervasyon kaporası ile gruptaki yerinizi garantileyin. Resmi sözleşmeyi, hazırlık listesini ve grup sohbet bağlantısını gönderiyoruz."
    },
    "100% Guaranteed Spot": {
        "ru": "100% гарантия места",
        "ky": "100% кепилденген орун",
        "tr": "%100 Garantili Yer"
    },
    "Meet Group & Explore!": {
        "ru": "Встречайте группу и в путь!",
        "ky": "Топко кошулуп, саякаттаңыз!",
        "tr": "Grupla Buluşun ve Keşfedin!"
    },
    "Arrive at the meeting point in Bishkek, Tashkent, or Almaty. Meet your mountain guide, hop in comfortable 4x4 transport, and enjoy!": {
        "ru": "Прибывайте в точку сбора в Бишкеке, Ташкенте или Алматы. Знакомьтесь с гидом, садитесь в комфортный внедорожник 4x4 и наслаждайтесь!",
        "ky": "Бишкек, Ташкент же Алматыдагы жолугушуу жерине келиңиз. Тоо гидиңиз менен таанышып, ыңгайлуу 4x4 унаага отуруп, саякаттан ырахат алыңыз!",
        "tr": "Bişkek, Taşkent veya Almatı'daki buluşma noktasına gelin. Dağ rehberinizle tanışın, konforlu 4x4 aracınıza binin ve tadını çıkarın!"
    },
    "All Logistics Handled": {
        "ru": "Вся логистика включена",
        "ky": "Бардык логистика камсыздалган",
        "tr": "Tüm Lojistik Dahil"
    },
    "Explore All Group Tours": {
        "ru": "Смотреть все групповые туры",
        "ky": "Бардык тайпалык турларды көрүү",
        "tr": "Tüm Grup Turlarını Keşfet"
    },
    "Ask Us on WhatsApp": {
        "ru": "Спросить в WhatsApp",
        "ky": "WhatsApp аркылуу суроо",
        "tr": "WhatsApp'tan Bize Sorun"
    },
    "Discounted Group Tours": {
        "ru": "Групповые туры со скидкой",
        "ky": "Арзандатылган тайпалык турлар",
        "tr": "İndirimli Grup Turları"
    },
    "Limited-time discounts, early-bird rates, and last-minute seats on our best-selling expeditions across Central Asia.": {
        "ru": "Скидки ограниченного времени, тарифы раннего бронирования и горящие места на наши самые популярные экспедиции по Центральной Азии.",
        "ky": "Борбордук Азия боюнча эң көп сатылган экспедицияларыбызга чектелген убакыттагы арзандатуулар, эрте брондоо жана акыркы орундар.",
        "tr": "Orta Asya genelinde en çok satan seferlerimizde sınırlı süreli indirimler, erken rezervasyon fırsatları ve son dakika koltukları."
    },
    "A deep immersion into UNESCO biosphere reserve with 7 pristine mountain lakes, walnut forests, and untouched wilderness.": {
        "ru": "Глубокое погружение в биосферный заповедник ЮНЕСКО с 7 чистейшими горными озёрами, ореховыми лесами и дикой природой.",
        "ky": "7 тунук тоо көлү, жаңгак токойлору жана кол тийбеген табияты бар ЮНЕСКО биосфералык коругуна терең саякат.",
        "tr": "7 el değmemiş dağ gölü, ceviz ormanları ve bakir doğasıyla UNESCO biyosfer rezervine derin bir yolculuk."
    },
    "USD / person": {
        "ru": "USD / чел.",
        "ky": "USD / адам",
        "tr": "USD / kişi"
    },
    "Journey through the architectural legends of the Great Silk Road: Registan Square, Shah-i Zinda, and ancient Bukhara trading domes.": {
        "ru": "Путешествие по архитектурным легендам Великого Шёлкового пути: площадь Регистан, Шахи-Зинда и древние торговые купола Бухары.",
        "ky": "Улуу Жибек жолунун архитектуралык мурастары боюнча саякат: Регистан аянты, Шахи-Зинда жана Бухаранын байыркы соода куполдору.",
        "tr": "Büyük İpek Yolu'nun mimari efsaneleri arasında yolculuk: Registan Meydanı, Şah-ı Zinde ve антик Buhara ticaret kubbeleri."
    },
    "A perfect short alpine getaway with hiking in Ala-Archa National Park, panoramic views, Osh Bazaar, and national Kyrgyz dinner.": {
        "ru": "Идеальный короткий горный тур с треккингом в нацпарке Ала-Арча, панорамными видами, Ошским базаром и национальным кыргызским ужином.",
        "ky": "Ала-Арча улуттук паркында жөө жүрүш, панорамалык көрүнүштөр, Ош базары жана улуттук кыргыз кечки тамагы камтылган кыска тоо эс алуусу.",
        "tr": "Ala-Arça Milli Parkı'nda yürüyüş, panoramik manzaralar, Oş Pazarı ve geleneksel Kırgız akşam yemeği ile mükemmel bir kısa alp kaçamağı."
    },
    "Expedition Leaders": {
        "ru": "Лидеры экспедиций",
        "ky": "Экспедиция жетекчилери",
        "tr": "Ekspedisyon Liderleri"
    },
    "Meet Our Team": {
        "ru": "Познакомьтесь с нашей командой",
        "ky": "Биздин команда менен таанышыңыз",
        "tr": "Ekibimizle Tanışın"
    },
    "Local guides, certified alpinists, and passionate storytellers who know every hidden valley, glacier, and yurt camp in Central Asia.": {
        "ru": "Местные гиды, сертифицированные альпинисты и увлечённые рассказчики, знающие каждую скрытую долину, ледник и юрточный лагерь в Центральной Азии.",
        "ky": "Борбордук Азиядагы ар бир жашыруун өрөөндү, мөңгүнү жана боз үй лагерин билген жергиликтүү гиддер, альпинисттер жана мыкты баяндоочулар.",
        "tr": "Orta Asya'daki her gizli vadiyi, buzulu ve yurt kampını bilen yerel rehberler, sertifikalı dağcılar ve tutkulu hikaye anlatıcıları."
    },
    "Loading our team...": {
        "ru": "Загрузка команды...",
        "ky": "Команда жүктөлүүдө...",
        "tr": "Ekibimiz yükleniyor..."
    },
    "Loved by Travelers Worldwide": {
        "ru": "Нас любят путешественники со всего мира",
        "ky": "Дүйнө жүзүндөгү саякатчылардын тандоосу",
        "tr": "Dünya Çapında Gezginlerin Tercihi"
    },
    "Based on 1,400+ reviews": {
        "ru": "На основе 1 400+ отзывов",
        "ky": "1 400+ пикирдин негизинде",
        "tr": "1.400+ деğerlendirmeye dayanarak"
    },
    "\"The Serene Lake Escape tour was beyond words. Everything ran like clockwork, from comfortable luxury transfers to breathtaking camping spots.\"": {
        "ru": "«Тур к горным озёрам превзошёл все ожидания. Всё работало как часы: от комфортных трансферов до захватывающих дух юрточных лагерей».",
        "ky": "«Тоо көлдөрүнө болгон тур сөз менен айтып жеткис болду. Ыңгайлуу трансферлерден баштап кооз лагерлерге чейин баары сааттай так уюштурулду».",
        "tr": "\"Göl Kaçamağı turu kelimelerin ötesindeydi. Konforlu transferlerden nefes kesici kamp noktalarına kadar her şey saat gibi işledi.\""
    },
    "London, United Kingdom": {
        "ru": "Лондон, Великобритания",
        "ky": "Лондон, Улуу Британия",
        "tr": "Londra, Birleşik Krallık"
    },
    "\"Booking with Elaman Travel was the best decision. The local guides were deeply knowledgeable, polite, and made sure our safety was always #1.\"": {
        "ru": "«Бронирование с Elaman Travel было лучшим решением. Местные гиды невероятно эрудированы, вежливы и всегда ставили нашу безопасность на первое место».",
        "ky": "«Elaman Travel менен саякаттоо эң мыкты чечим болду. Жергиликтүү гиддер терең билимдүү, сылык болуп, коопсуздугубузду дайыма №1 орунга коюшту».",
        "tr": "\"Elaman Travel ile rezervasyon yapmak en iyi karardı. Yerel rehberler son derece bilgili ve kibardı, güvenliğimizi her zaman #1 tuttular.\""
    },
    "Berlin, Germany": {
        "ru": "Берлин, Германия",
        "ky": "Берлин, Германия",
        "tr": "Berlin, Almanya"
    },
    "\"The Silk Road tour changed my perspective on Central Asia. Breathtaking historical architecture, friendly hospitality, and delicious authentic meals.\"": {
        "ru": "«Тур по Шёлковому пути изменил моё представление о Центральной Азии. Потрясающая архитектура, тёплое гостеприимство и вкуснейшая кухня».",
        "ky": "«Жибек жолу туру Борбордук Азияга болгон көз карашымды өзгөрттү. Тарыхый архитектура, меймандостук жана даамдуу улуттук тамактар суктандырды».",
        "tr": "\"İpek Yolu turu Orta Asya'ya bakış açımı değiştirdi. Nefes kesici tarihi mimari, samimi misafirperverlik ve lezzetli otantik yemekler.\""
    },
    "Milan, Italy": {
        "ru": "Милан, Италия",
        "ky": "Милан, Италия",
        "tr": "Milano, İtalya"
    },
    "Quick Travel Help": {
        "ru": "Помощь путешественникам",
        "ky": "Саякатчыларга жардам",
        "tr": "Hızlı Seyahat Yardımı"
    },
    "Common travel questions": {
        "ru": "Частые вопросы о турах",
        "ky": "Көп берилүүчү суроолор",
        "tr": "Sıkça sorulan sorular"
    },
    "Common travel questions with clear answers": {
        "en": "Common travel questions with clear answers",
        "ru": "Частые вопросы о турах с понятными ответами",
        "ky": "Көп берилүүчү суроолор жана так жооптор",
        "tr": "Sıkça sorulan sorular ve net yanıtlar"
    },
    "with clear answers": {
        "ru": "с понятными ответами",
        "ky": "жана так жооптор",
        "tr": "ve net yanıtlar"
    },
    "What services do you offer?": {
        "ru": "Какие услуги вы предоставляете?",
        "ky": "Сиздер кандай кызматтарды сунуштайсыздар?",
        "tr": "Hangi hizmetleri sunuyorsunuz?"
    },
    "We provide complete turnkey group and private expeditions across Kyrgyzstan, Uzbekistan, and Kazakhstan. This includes comfortable 4x4 / Sprinter transportation, certified multilingual guides, traditional eco-yurts and boutique hotel stays, 3 daily meals, national park entrance permits, luggage logistics, and 24/7 personal support.": {
        "ru": "Мы организуем групповые и индивидуальные экспедиции «под ключ» по Кыргызстану, Узбекистану и Казахстану. В стоимость входят комфортные внедорожники 4x4 / Sprinter, сертифицированные гиды, проживание в эко-юртах и бутик-отелях, 3-разовое питание, пропуска в нацпарки и поддержка 24/7.",
        "ky": "Биз Кыргызстан, Өзбекстан жана Казакстан боюнча толук кандуу тайпалык жана жеке экспедицияларды уюштурабыз. Буга 4x4 / Sprinter унаалары, тажрыйбалуу гиддер, эко-боз үйлөр жана бутик-отелдер, күнүнө 3 маал тамактануу, улуттук парктарга уруксат кагаздары жана 24/7 колдоо кирет.",
        "tr": "Kırgızistan, Özbekistan ve Kazakistan genelinde anahtar teslim grup ve özel seferler sunuyoruz. Konforlu 4x4 / Sprinter ulaşım, sertifikalı çok dilli rehberler, geleneksel eko-yurt ve butik otel konaklamaları, günde 3 öğün yemek, milli park izinleri ve 7/24 kişisel destek dahildir."
    },
    "Can i cancel my booking?": {
        "ru": "Могу ли я отменить бронирование?",
        "ky": "Брондоону жокко чыгара аламбы?",
        "tr": "Rezervasyonumu iptal edebilir miyim?"
    },
    "Yes, absolutely! We offer flexible cancellation terms: you can cancel your booking up to 21 days before departure for a full refund of your deposit, or reschedule your trip to any other available departure date within 12 months with zero penalties.": {
        "ru": "Да, конечно! Мы предлагаем гибкие условия: вы можете отменить бронь не позднее чем за 21 день до выезда с полным возвратом депозита или бесплатно перенести поездку на любую доступную дату в течение 12 месяцев.",
        "ky": "Ооба, албетте! Биз ийкемдүү шарттарды сунуштайбыз: тур башталарга 21 күн калганга чейин бронду жокко чыгарып, депозитти толук кайтарып алсаңыз болот же 12 айдын ичинде башка датага айып пулсуз жылдыра аласыз.",
        "tr": "Evet, kesinlikle! Esnek iptal koşulları sunuyoruz: hareketten 21 gün öncesine kadar kaporanızın tam iadesiyle iptal edebilir veya 12 ay içinde başka bir tarihe ücretsiz перенос yapabilirsiniz."
    },
    "How long does refund take?": {
        "ru": "Сколько времени занимает возврат средств?",
        "ky": "Каражатты кайтаруу канча убакытты алат?",
        "tr": "İade işlemi ne kadar sürer?"
    },
    "Refunds are processed promptly within 3 to 5 business days back to your original payment method (bank card, international wire, or online payment portal). Our manager sends direct confirmation as soon as the transfer is initiated.": {
        "ru": "Возврат оформляется оперативно в течение 3–5 рабочих дней тем же способом, которым была произведена оплата (банковская карта, перевод или онлайн-портал). Менеджер сразу отправит подтверждение транзакции.",
        "ky": "Төлөмдү кайтаруу 3–5 жумушчу күндүн ичинде сиз төлөгөн ыкма боюнча (банк картасы, эл аралык которуу же онлайн портал) жүргүзүлөт. Которуу башталганда менеджер дароо тастыктоо жөнөтөт.",
        "tr": "İadeler, orijinal ödeme yönteminize (banka kartı, uluslararası havale veya online ödeme порталы) 3 ila 5 iş günü içinde hızla işlenir. Transfer başlatılır başlatılmaz yöneticimiz doğrudan onay gönderir."
    },
    "Are travel guides included?": {
        "ru": "Включены ли услуги гида в стоимость?",
        "ky": "Гид кызматтары баага киреби?",
        "tr": "Tur rehberleri fiyata dahil mi?"
    },
    "Yes! Every single group tour is accompanied from start to finish by a certified, first-aid trained local guide fluent in English and Russian. On cultural routes in Samarkand and Bukhara, dedicated licensed historians guide you through each historic UNESCO monument.": {
        "ru": "Да! Каждый групповой тур от начала до конца сопровождает сертифицированный местный гид, обученный оказанию первой помощи. А на культурных маршрутах в Самарканде и Бухаре экскурсии по памятникам ЮНЕСКО проводят лицензированные историки.",
        "ky": "Ооба! Ар бир тайпалык турду башынан аягына чейин биринчи жардам көрсөтүүгө үйрөтүлгөн, тастыкталган жергиликтүү гид коштоп жүрөт. Ал эми Самарканд жана Бухарадагы маданий маршруттарда ЮНЕСКО эстеликтери менен лицензиялуу тарыхчылар тааныштырат.",
        "tr": "Evet! Her grup turuna baştan sona ilk yardım eğitimli, sertifikalı yerel bir rehber eşlik eder. Semerkant ve Buhara'daki kültürel rotalarda ise her UNESCO anıtında lisanslı tarihçiler size rehberlik eder."
    },
    "Instagram Feed": {
        "ru": "Лента Instagram",
        "ky": "Instagram лентасы",
        "tr": "Instagram Akışı"
    },
    "Live stories, reels & authentic nomadic moments from our recent expeditions. Follow": {
        "ru": "Живые сторис, рилс и настоящие кочевые моменты из наших недавних экспедиций. Подписывайтесь на",
        "ky": "Биздин акыркы экспедициялардан жандуу стористер, рилстер жана чыныгы көчмөн көз ирмемдер. Биз менен саякаттоо үчүн",
        "tr": "Son seferlerimizden canlı hikayeler, reels videoları ve otantik göçebe anları. Bizimle seyahat etmek için"
    },
    "to travel with us!": {
        "ru": "и путешествуйте с нами!",
        "ky": "баракчабызга кошулуңуз!",
        "tr": "hesabımızı takip edin!"
    },
    "Telegram Channel": {
        "ru": "Telegram-канал",
        "ky": "Telegram каналы",
        "tr": "Telegram Kanalı"
    },
    "YouTube 4K Films": {
        "ru": "4K фильмы на YouTube",
        "ky": "YouTube 4K тасмалар",
        "tr": "YouTube 4K Filmleri"
    },
    "Follow Us on Instagram @elaman_travel_kg": {
        "ru": "Подписывайтесь в Instagram @elaman_travel_kg",
        "ky": "Instagram @elaman_travel_kg баракчабызга жазылыңыз",
        "tr": "Instagram'da Bizi Takip Edin @elaman_travel_kg"
    },
    "Get In Touch": {
        "ru": "Свяжитесь с нами",
        "ky": "Биз менен байланышыңыз",
        "tr": "İletişime Geçin"
    },
    "Have questions?": {
        "ru": "Есть вопросы?",
        "ky": "Суроолоруңуз барбы?",
        "tr": "Sorularınız mı var?"
    },
    "Let's plan your": {
        "ru": "Давайте спланируем ваше",
        "ky": "Келиңиз, сиздин",
        "tr": "Gelin yolculuğunuzu"
    },
    "journey together.": {
        "ru": "путешествие вместе.",
        "ky": "саякатыңызды бирге пландайлы.",
        "tr": "birlikte planlayalım."
    },
    "private journey.": {
        "ru": "индивидуальное путешествие.",
        "ky": "жеке саякатыңызды бирге пландайлы.",
        "tr": "özel yolculuğunuzu planlayalım."
    },
    "Instant WhatsApp Chat": {
        "ru": "Мгновенный чат в WhatsApp",
        "ky": "Ыкчам WhatsApp чат",
        "tr": "Anında WhatsApp Sohbeti"
    },
    "Chat Now": {
        "ru": "Написать сейчас",
        "ky": "Азыр жазуу",
        "tr": "Şimdi Yazın"
    },
    "Elaman Travel Headquarters, Bishkek, Kyrgyzstan": {
        "ru": "Главный офис Elaman Travel, г. Бишкек, Кыргызстан",
        "ky": "Elaman Travel башкы кеңсеси, Бишкек ш., Кыргызстан",
        "tr": "Elaman Travel Merkez Ofisi, Bişkek, Kırgızistan"
    },
    "Your Name *": {
        "ru": "Ваше имя *",
        "ky": "Сиздин атыңыз *",
        "tr": "Adınız Soyadınız *"
    },
    "Full Name *": {
        "ru": "Полное имя *",
        "ky": "Аты-жөнүңүз *",
        "tr": "Adınız Soyadınız *"
    },
    "Email Address *": {
        "ru": "Ваш Email *",
        "ky": "Электрондук почта *",
        "tr": "E-posta Adresi *"
    },
    "Phone / WhatsApp *": {
        "ru": "Телефон / WhatsApp *",
        "ky": "Телефон / WhatsApp *",
        "tr": "Telefon / WhatsApp *"
    },
    "WhatsApp / Phone *": {
        "ru": "WhatsApp / Телефон *",
        "ky": "WhatsApp / Телефон *",
        "tr": "WhatsApp / Telefon *"
    },
    "Preferred Destination": {
        "ru": "Желаемое направление",
        "ky": "Тандалган багыт",
        "tr": "Tercih Edilen Destinasyon"
    },
    "Serene Lake Escape (Issyk-Kul)": {
        "ru": "Отдых на озере Иссык-Куль",
        "ky": "Ысык-Көлгө эс алуу туру",
        "tr": "Huzurlu Göl Kaçamağı (Issık Göl)"
    },
    "Ocean Wave Retreat (Al Arab)": {
        "ru": "Жемчужины Центральной Азии",
        "ky": "Борбордук Азия берметтери",
        "tr": "Orta Asya İncileri"
    },
    "Vibrant City Escape (Berlin)": {
        "ru": "Города Великого Шёлкового пути",
        "ky": "Улуу Жибек жолунун шаарлары",
        "tr": "İpek Yolu Şehirleri"
    },
    "Snowy Peak Retreat (Bangkok / Alps)": {
        "ru": "Горные вершины Тянь-Шаня",
        "ky": "Тянь-Шань карлуу чокулары",
        "tr": "Tanrı Dağları Zirveleri"
    },
    "Custom VIP Tour": {
        "ru": "Индивидуальный VIP-тур",
        "ky": "Жеке VIP-тур",
        "tr": "Özel VIP Turu"
    },
    "Special Requests or Message": {
        "ru": "Особые пожелания или сообщение",
        "ky": "Өзгөчө каалоолор же билдирүү",
        "tr": "Özel İstekler veya Mesajınız"
    },
    "✓ Thank you! We received your request and will contact you promptly.": {
        "ru": "✓ Спасибо! Мы получили вашу заявку и свяжемся с вами в ближайшее время.",
        "ky": "✓ Рахмат! Биз сиздин билдирмеңизди алдык жана жакын арада байланышабыз.",
        "tr": "✓ Teşekkürler! Talebinizi aldık, en kısa sürede sizinle iletişime geçeceğiz."
    },
    "Authentic group & private tours across Kyrgyzstan. Discover nomadic culture and breathtaking landscapes with local expert guides.": {
        "ru": "Аутентичные групповые и индивидуальные туры по Кыргызстану. Откройте кочевую культуру и захватывающие пейзажи с местными гидами.",
        "ky": "Кыргызстан боюнча нукура тайпалык жана жеке турлар. Жергиликтүү эксперт гиддер менен көчмөн маданиятты жана кооз табиятты ачыңыз.",
        "tr": "Kırgızistan genelinde otantik grup ve özel turlar. Yerel uzman rehberlerle göçebe kültürünü ve nefes kesici manzaraları keşfedin."
    },
    "Authentic group & private tours across Central Asia. Discover nomadic culture and breathtaking landscapes with local expert guides.": {
        "ru": "Аутентичные групповые и индивидуальные туры по Центральной Азии. Откройте кочевую культуру и захватывающие пейзажи с местными гидами.",
        "ky": "Борбордук Азия боюнча нукура тайпалык жана жеке турлар. Жергиликтүү эксперт гиддер менен көчмөн маданиятты жана кооз табиятты ачыңыз.",
        "tr": "Orta Asya genelinde otantik grup ve özel turlar. Yerel uzman rehberlerle göçebe kültürünü ve nefes kesici manzaraları keşfedin."
    },
    "How to Join": {
        "ru": "Как присоединиться",
        "ky": "Кантип кошулуу керек",
        "tr": "Nasıl Katılabilirsiniz"
    },
    "Discounts": {
        "ru": "Скидки и акции",
        "ky": "Арзандатуулар",
        "tr": "İndirimler"
    },
    "Client Reviews": {
        "ru": "Отзывы клиентов",
        "ky": "Кардарлардын пикирлери",
        "tr": "Müşteri Yorumları"
    },
    "FAQ": {
        "ru": "Вопросы и ответы",
        "ky": "Суроо-жооп (FAQ)",
        "tr": "SSS"
    },
    "Elaman Travel. All rights reserved. Made by": {
        "ru": "Elaman Travel. Все права защищены. Разработано",
        "ky": "Elaman Travel. Бардык укуктар корголгон. Иштеп чыккан",
        "tr": "Elaman Travel. Tüm hakları saklıdır. Tasarım:"
    },
    "© 2026 Elaman Travel. All rights reserved. Made by": {
        "ru": "© 2026 Elaman Travel. Все права защищены. Разработано",
        "ky": "© 2026 Elaman Travel. Бардык укуктар корголгон. Иштеп чыккан",
        "tr": "© 2026 Elaman Travel. Tüm hakları saklıdır. Tasarım:"
    },
    "Fixed-Date Departures": {
        "ru": "Выезды с фиксированной датой",
        "ky": "Белгиленген датадагы сапарлар",
        "tr": "Sabit Tarihli Hareketler"
    },
    "Travel with like-minded people across Central Asia — exciting routes, certified expert guides, and authentic nomadic culture": {
        "ru": "Путешествуйте с единомышленниками по Центральной Азии — яркие маршруты, сертифицированные гиды и настоящая кочевая культура",
        "ky": "Борбордук Азия боюнча пикирлеш адамдар менен саякаттаңыз — кызыктуу маршруттар, тастыкталган гиддер жана нукура көчмөн маданияты",
        "tr": "Orta Asya genelinde kafa dengi gezginlerle seyahat edin — heyecan verici rotalar, sertifikalı uzman rehberler ve otantik göçebe kültürü"
    },
    "Small Groups (Max 12-14)": {
        "ru": "Мини-группы (до 12–14 чел.)",
        "ky": "Чакан топтор (12–14 адамга чейин)",
        "tr": "Küçük Gruplar (Maks. 12-14)"
    },
    "Comfortable AC Transport": {
        "ru": "Комфортный транспорт с кондиционером",
        "ky": "Кондиционери бар ыңгайлуу унаа",
        "tr": "Klimalı Konforlu Ulaşım"
    },
    "Guaranteed Fixed Departures": {
        "ru": "Гарантированные даты выезда",
        "ky": "Кепилденген чыгуу даталары",
        "tr": "Garantili Sabit Hareketler"
    },
    "Browse Group Departures ↓": {
        "ru": "Смотреть групповые выезды ↓",
        "ky": "Тайпалык турларды көрүү ↓",
        "tr": "Grup Hareketlerine Göz At ↓"
    },
    "Request Group Tour via WhatsApp": {
        "ru": "Запросить групповой тур в WhatsApp",
        "ky": "WhatsApp аркылуу тайпалык тур суроо",
        "tr": "WhatsApp ile Grup Turu Talep Et"
    },
    "Fixed Dates & Shared Adventures": {
        "ru": "Фиксированные даты и общие приключения",
        "ky": "Так даталар жана биргелешкен саякат",
        "tr": "Sabit Tarihler ve Paylaşılan Maceralar"
    },
    "Every route features guaranteed departures, handpicked boutique stays, and friendly group atmosphere": {
        "ru": "Каждый маршрут включает гарантированные выезды, проверенные бутик-отели и юрты, а также тёплую дружескую атмосферу",
        "ky": "Ар бир маршрут кепилденген чыгуу даталарын, тандалган конок үйлөрүн жана жылуу достук атмосфераны камтыйт",
        "tr": "Her rota garantili kalkışlar, özenle seçilmiş butik konaklamalar ve samimi bir grup atmosferi sunar"
    },
    "Available departures:": {
        "ru": "Доступно выездов:",
        "ky": "Жеткиликтүү турлар:",
        "tr": "Mevcut hareketler:"
    },
    "Filters": {
        "ru": "Фильтры",
        "ky": "Чыпкалар",
        "tr": "Filtreler"
    },
    "View Tours": {
        "ru": "Показать туры",
        "ky": "Турларды көрүү",
        "tr": "Turları Göster"
    },
    "All": {
        "ru": "Все",
        "ky": "Бардыгы",
        "tr": "Tümü"
    },
    "Reset all": {
        "ru": "Сбросить всё",
        "ky": "Баарын тазалоо",
        "tr": "Tümünü Sıfırla"
    },
    "All countries": {
        "ru": "Все страны",
        "ky": "Бардык өлкөлөр",
        "tr": "Tüm ülkeler"
    },
    "Category": {
        "ru": "Категория",
        "ky": "Категория",
        "tr": "Kategori"
    },
    "All categories": {
        "ru": "Все категории",
        "ky": "Бардык категориялар",
        "tr": "Tüm kategoriler"
    },
    "Group Tour": {
        "ru": "Групповой тур",
        "ky": "Тайпалык тур",
        "tr": "Grup Turu"
    },
    "Cultural": {
        "ru": "Культурный",
        "ky": "Маданий",
        "tr": "Kültürel"
    },
    "Adventure": {
        "ru": "Приключения",
        "ky": "Укмуштуу саякат",
        "tr": "Macera"
    },
    "Nature": {
        "ru": "Природа",
        "ky": "Жаратылыш",
        "tr": "Doğa"
    },
    "All levels": {
        "ru": "Любая сложность",
        "ky": "Бардык деңгээлдер",
        "tr": "Tüm seviyeler"
    },
    "Easy (Leisure & Culture)": {
        "ru": "Лёгкий (Отдых и культура)",
        "ky": "Жеңил (Эс алуу жана маданият)",
        "tr": "Kolay (Gezi ve Kültür)"
    },
    "Medium (Active & Nature)": {
        "ru": "Средний (Активный и природа)",
        "ky": "Орточо (Активдүү жана табият)",
        "tr": "Orta (Aktif ve Doğa)"
    },
    "Season": {
        "ru": "Сезон",
        "ky": "Сезон",
        "tr": "Sezon"
    },
    "All seasons": {
        "ru": "Все сезоны",
        "ky": "Бардык сезондор",
        "tr": "Tüm sezonlar"
    },
    "Year-round": {
        "ru": "Круглый год",
        "ky": "Жыл бою",
        "tr": "Yıl Boyu"
    },
    "Warm season": {
        "ru": "Тёплый сезон",
        "ky": "Жылуу мезгил",
        "tr": "Sıcak Sezon"
    },
    "Any duration": {
        "ru": "Любая длительность",
        "ky": "Каалаган узактык",
        "tr": "Herhangi bir süre"
    },
    "Up to 4 days": {
        "ru": "До 4 дней",
        "ky": "4 күнгө чейин",
        "tr": "4 güne kadar"
    },
    "5–7 days": {
        "ru": "5–7 дней",
        "ky": "5–7 күн",
        "tr": "5–7 gün"
    },
    "8+ days": {
        "ru": "8+ дней",
        "ky": "8+ күн",
        "tr": "8+ gün"
    },
    "Price, USD": {
        "ru": "Цена, USD",
        "ky": "Баасы, USD",
        "tr": "Fiyat, USD"
    },
    "To": {
        "ru": "До",
        "ky": "Чейин",
        "tr": "Maks."
    },
    "Showing": {
        "ru": "Показано",
        "ky": "Көрсөтүлдү",
        "tr": "Gösterilen:"
    },
    "group departures · Fixed dates & small groups": {
        "ru": "групповых туров · Фиксированные даты и мини-группы",
        "ky": "тайпалык тур · Белгиленген даталар жана чакан топтор",
        "tr": "grup hareketi · Sabit tarihler ve küçük gruplar"
    },
    "Sary-Chelek Alpine Lakes Trek": {
        "ru": "Треккинг к альпийским озёрам Сары-Челек",
        "ky": "Сары-Челек тоо көлдөрүнө треккинг",
        "tr": "Sarı-Çelek Alp Gölleri Yürüyüşü"
    },
    "Jalal-Abad Region, UNESCO Biosphere": {
        "ru": "Джалал-Абадская обл., биосфера ЮНЕСКО",
        "ky": "Жалал-Абад облусу, ЮНЕСКО биосферасы",
        "tr": "Celal-Abad Bölgesi, UNESCO Biyosferi"
    },
    "Medium": {
        "ru": "Средний",
        "ky": "Орточо",
        "tr": "Orta"
    },
    "Easy": {
        "ru": "Лёгкий",
        "ky": "Жеңил",
        "tr": "Kolay"
    },
    "Hard": {
        "ru": "Сложный",
        "ky": "Оор",
        "tr": "Zor"
    },
    "Challenging": {
        "ru": "Сложный",
        "ky": "Татаал",
        "tr": "Zorlu"
    },
    "/ person": {
        "ru": "/ чел.",
        "ky": "/ адам",
        "tr": "/ kişi"
    },
    "Explore this tour": {
        "ru": "Откройте для себя этот тур",
        "ky": "Бул тур менен таанышыңыз",
        "tr": "Bu turu keşfedin"
    },
    "Scenic small group route": {
        "ru": "Живописный маршрут в мини-группе",
        "ky": "Чакан топтогу кооз маршрут",
        "tr": "Küçük grupla manzaralı rota"
    },
    "Price per person": {
        "ru": "Цена за человека",
        "ky": "Бир адамга баасы",
        "tr": "Kişi başı fiyat"
    },
    "Reserve Spot": {
        "ru": "Забронировать место",
        "ky": "Орун брондоо",
        "tr": "Yer Ayırt"
    },
    "Details": {
        "ru": "Подробнее",
        "ky": "Толугураак",
        "tr": "Detaylar"
    },
    "Bishkek, Issyk-Kul, Son-Kul Jailoo": {
        "ru": "Бишкек, Иссык-Куль, джайлоо Сон-Куль",
        "ky": "Бишкек, Ысык-Көл, Соң-Көл жайлоосу",
        "tr": "Bişkek, Issık Göl, Song-Kul Yaylası"
    },
    "Yurt Stays": {
        "ru": "Ночёвка в юртах",
        "ky": "Боз үйдө түнөө",
        "tr": "Yurt Konaklaması"
    },
    "Almaty, Charyn, Kolsai & Kaindy": {
        "ru": "Алматы, Чарын, Кольсай и Каинды",
        "ky": "Алматы, Чарын, Көлсай жана Кайыңды",
        "tr": "Almatı, Çarın, Kolsay & Kayındı"
    },
    "Lake Boating": {
        "ru": "Прогулка на лодке",
        "ky": "Көлдө кайык менен сүзүү",
        "tr": "Göl Tekne Turu"
    },
    "Registan, Gur-Emir & Kalyan Minaret": {
        "ru": "Регистан, Гур-Эмир и минарет Калян",
        "ky": "Регистан, Гур-Эмир жана Калян мунарасы",
        "tr": "Registan, Gur-i Emir & Kalon Minaresi"
    },
    "High-Speed Train": {
        "ru": "Скоростной поезд",
        "ky": "Ылдам жүрүүчү поезд",
        "tr": "Yüksek Hızlı Tren"
    },
    "Bishkek & Chuy Alpine Gorges": {
        "ru": "Бишкек и ущелья Чуйской долины",
        "ky": "Бишкек жана Чүй тоо капчыгайлары",
        "tr": "Bişkek ve Çuy Alp Vadileri"
    },
    "Weekend Trip": {
        "ru": "Тур выходного дня",
        "ky": "Дем алыш күн туру",
        "tr": "Hafta Sonu Gezisi"
    },
    "Tian Shan Highlights & Silk Road Caravan": {
        "ru": "Жемчужины Тянь-Шаня и караван Шёлкового пути",
        "ky": "Тянь-Шань берметтери жана Жибек жолу кербени",
        "tr": "Tanrı Dağları ve İpek Yolu Kervanı"
    },
    "Bishkek, Karakol, Jeti-Oguz & Tash-Rabat": {
        "ru": "Бишкек, Каракол, Джети-Огуз и Таш-Рабат",
        "ky": "Бишкек, Каракол, Жети-Өгүз жана Таш-Рабат",
        "tr": "Bişkek, Karakol, Jeti-Oguz & Taş-Rabat"
    },
    "Classic Route": {
        "ru": "Классический маршрут",
        "ky": "Классикалык маршрут",
        "tr": "Klasik Rota"
    },
    "Kolsai, Kaindy & Sunken Forest Group Trek": {
        "ru": "Групповой тур: Кольсай, Каинды и Затопленный лес",
        "ky": "Көлсай, Кайыңды жана Суу астындагы токойго тур",
        "tr": "Kolsay, Kayındı & Batık Orman Grup Turu"
    },
    "Kungey Alatau & Mountain Guesthouses": {
        "ru": "Кунгей Алатау и горные гостевые дома",
        "ky": "Күнгөй Ала-Тоо жана тоо конок үйлөрү",
        "tr": "Küngöy Ala-Too & Dağ Konukevleri"
    },
    "Sunken Pines": {
        "ru": "Затопленные ели",
        "ky": "Суу астындагы карагайлар",
        "tr": "Batık Çamlar"
    },
    "Khiva & Bukhara Desert Silk Caravan": {
        "ru": "Караван через пустыню: Хива и Бухара",
        "ky": "Хива жана Бухара чөл кербени",
        "tr": "Hive & Buhara Çöl İpek Kervanı"
    },
    "Ichan-Kala, Kyzylkum Desert & Ark of Bukhara": {
        "ru": "Ичан-Кала, пустыня Кызылкум и Арк Бухары",
        "ky": "Ичан-Кала, Кызыл-Кум чөлү жана Бухара Аркы",
        "tr": "İçan Kale, Kızılkum Çölü & Buhara Arkı"
    },
    "UNESCO Oasis": {
        "ru": "Оазис ЮНЕСКО",
        "ky": "ЮНЕСКО оазиси",
        "tr": "UNESCO Vahası"
    },
    "Group Reservation": {
        "ru": "Бронирование группового тура",
        "ky": "Тайпалык турду брондоо",
        "tr": "Grup Rezervasyonu"
    },
    "Request Group Tour Reservation": {
        "ru": "Заявка на бронирование группового тура",
        "ky": "Тайпалык турга брондоо билдирмеси",
        "tr": "Grup Turu Rezervasyon Talebi"
    },
    "Lock in your spot with a flexible reservation. Your place is guaranteed after a 30% deposit with instant WhatsApp confirmation.": {
        "ru": "Закрепите место с гибкими условиями бронирования. Ваше место гарантируется после внесения 30% предоплаты с мгновенным подтверждением в WhatsApp.",
        "ky": "Ийкемдүү брондоо менен ордуңузду бекитиңиз. WhatsApp аркылуу ыкчам тастыктоо жана 30% алдын ала төлөмдөн кийин ордуңуз кепилденет.",
        "tr": "Esnek rezervasyonla yerinizi ayırtın. Anında WhatsApp onayı ve %30 kapora sonrasında yeriniz garanti altına alınır."
    },
    "Selected tour": {
        "ru": "Выбранный тур",
        "ky": "Тандалган тур",
        "tr": "Seçilen tur"
    },
    "Tour departure date": {
        "ru": "Дата выезда",
        "ky": "Турдун башталуу датасы",
        "tr": "Tur hareket tarihi"
    },
    "Number of people": {
        "ru": "Количество участников",
        "ky": "Катышуучулардын саны",
        "tr": "Kişi sayısı"
    },
    "Adults (12+)": {
        "ru": "Взрослые (12+)",
        "ky": "Чоңдор (12+)",
        "tr": "Yetişkinler (12+)"
    },
    "Children (0–11)": {
        "ru": "Дети (0–11)",
        "ky": "Балдар (0–11)",
        "tr": "Çocuklar (0–11)"
    },
    "Special Wishes or Dietary Requests (optional)": {
        "ru": "Особые пожелания или диетические предпочтения (необязательно)",
        "ky": "Өзгөчө каалоолор же тамактануу боюнча суроо-талаптар (милдеттүү эмес)",
        "tr": "Özel İstekler veya Diyet Tercihleri (isteğe bağlı)"
    },
    "Estimated Group Total": {
        "ru": "Итоговая стоимость",
        "ky": "Жалпы болжолдуу баасы",
        "tr": "Tahmini Toplam Tutar"
    },
    "Deposit (30%) to lock spot": {
        "ru": "Предоплата (30%) для закрепления места",
        "ky": "Орунду бекитүү үчүн алдын ала төлөм (30%)",
        "tr": "Yeri garantilemek için kapora (%30)"
    },
    "Confirm Reservation Request →": {
        "ru": "Подтвердить заявку на бронь →",
        "ky": "Брондоо билдирмесин тастыктоо →",
        "tr": "Rezervasyon Talebini Onayla →"
    },
    "Instant WhatsApp": {
        "ru": "Быстрый WhatsApp",
        "ky": "Ыкчам WhatsApp",
        "tr": "Anında WhatsApp"
    },
    "Spot Reserved Successfully!": {
        "ru": "Место успешно забронировано!",
        "ky": "Орун ийгиликтүү брондолду!",
        "tr": "Yeriniz Başarıyla Ayırtıldı!"
    },
    "We received your group reservation request. Our tour manager will contact you within 2 hours to confirm your spots and departure details.": {
        "ru": "Мы получили вашу заявку на групповой тур. Наш менеджер свяжется с вами в течение 2 часов для подтверждения мест и деталей выезда.",
        "ky": "Тайпалык турга брондоо билдирмеңизди алдык. Биздин менеджер орундарды жана сапар деталдарын тастыктоо үчүн 2 сааттын ичинде сиз менен байланышат.",
        "tr": "Grup rezervasyon talebinizi aldık. Tur yöneticimiz yerinizi ve hareket detaylarını onaylamak için 2 saat içinde sizinle iletişime geçecektir."
    },
    "Close Window": {
        "ru": "Закрыть окно",
        "ky": "Терезени жабуу",
        "tr": "Pencereyi Kapat"
    },
    "Open in WhatsApp": {
        "ru": "Открыть в WhatsApp",
        "ky": "WhatsApp'тан ачуу",
        "tr": "WhatsApp'ta Aç"
    },
    "24/7 Travel Support": {
        "ru": "Поддержка туристов 24/7",
        "ky": "24/7 Саякат колдоосу",
        "tr": "7/24 Seyahat Desteği"
    },
    "Have questions": {
        "ru": "Есть вопросы",
        "ky": "Тайпалык даталар же",
        "tr": "Grup tarihleri veya"
    },
    "about group dates": {
        "ru": "о датах групп",
        "ky": "жалгыз саякат боюнча",
        "tr": "yalnız seyahat hakkında"
    },
    "or solo travel?": {
        "ru": "или соло-поездке?",
        "ky": "суроолоруңуз барбы?",
        "tr": "sorularınız mı var?"
    },
    "Our group coordinators answer within 15 minutes. Whether you are traveling solo or with friends, we ensure a warm, friendly small group atmosphere.": {
        "ru": "Наши координаторы отвечают в течение 15 минут. Путешествуете ли вы один или с друзьями — мы гарантируем тёплую и дружелюбную атмосферу в мини-группе.",
        "ky": "Биздин координаторлор 15 мүнөттүн ичинде жооп беришет. Жалгыз же досторуңуз менен саякаттасаңыз да, биз чакан топто жылуу жана ынтымактуу маанайды камсыздайбыз.",
        "tr": "Grup koordinatörlerimiz 15 dakika içinde yanıt verir. İster yalnız ister arkadaşlarınızla seyahat edin, sıcak ve samimi bir küçük grup atmosferi sağlıyoruz."
    },
    "Instant WhatsApp Help": {
        "ru": "Быстрая помощь в WhatsApp",
        "ky": "WhatsApp аркылуу ыкчам жардам",
        "tr": "Anında WhatsApp Yardımı"
    },
    "Online now": {
        "ru": "Сейчас онлайн",
        "ky": "Азыр онлайн",
        "tr": "Şu an çevrimiçi"
    },
    "Direct contacts": {
        "ru": "Прямые контакты",
        "ky": "Түз байланыштар",
        "tr": "Doğrudan iletişim"
    },
    "Bishkek, Kyrgyzstan": {
        "ru": "г. Бишкек, Кыргызстан",
        "ky": "Бишкек ш., Кыргызстан",
        "tr": "Bişkek, Kırgızistan"
    },
    "Group Inquiry": {
        "ru": "Запрос по групповым турам",
        "ky": "Тайпалык тур боюнча суроо",
        "tr": "Grup Turu Sorgusu"
    },
    "Send a Quick Request": {
        "ru": "Отправить быстрый запрос",
        "ky": "Ыкчам билдирме жөнөтүү",
        "tr": "Hızlı Talep Gönder"
    },
    "Tell us your preferred dates and group size. We'll send you available departures and itinerary options.": {
        "ru": "Укажите желаемые даты и количество человек. Мы пришлём доступные выезды и варианты программ.",
        "ky": "Каалаган даталарыңызды жана адамдардын санын жазыңыз. Биз сизге жеткиликтүү сапарларды жана маршрут варианттарын жөнөтөбүз.",
        "tr": "Tercih ettiğiniz tarihleri ve kişi sayısını bize bildirin. Size uygun hareketleri ve rota seçeneklerini gönderelim."
    },
    "Name": {
        "ru": "Имя",
        "ky": "Атыңыз",
        "tr": "Adınız"
    },
    "Message or preferred tour (optional)": {
        "ru": "Сообщение или желаемый тур (необязательно)",
        "ky": "Билдирүү же тандалган тур (милдеттүү эмес)",
        "tr": "Mesaj veya tercih edilen tur (isteğe bağlı)"
    },
    "We guarantee small groups and never share your contacts.": {
        "ru": "Мы гарантируем мини-группы и полную конфиденциальность ваших контактов.",
        "ky": "Биз чакан топторго кепилдик беребиз жана байланыш маалыматыңызды эч кимге бербейбиз.",
        "tr": "Küçük grupları garanti ediyoruz ve iletişim bilgilerinizi asla paylaşmıyoruz."
    },
    "Submit Group Tour Request": {
        "ru": "Отправить заявку на групповой тур",
        "ky": "Тайпалык турга билдирме жөнөтүү",
        "tr": "Grup Turu Talebini Gönder"
    },
    "Social Community": {
        "ru": "Мы в соцсетях",
        "ky": "Социалдык тармактар",
        "tr": "Sosyal Topluluk"
    },
    "Live stories from high mountain passes, turquoise alpine lakes, and historic Silk Road alleys": {
        "ru": "Живые истории с высокогорных перевалов, бирюзовых озёр и древних улочек Великого Шёлкового пути",
        "ky": "Бийик тоо ашууларынан, көгүлтүр тоо көлдөрүнөн жана тарыхый Жибек жолунан жандуу стористер",
        "tr": "Yüksek dağ geçitlerinden, turkuaz alp göllerinden ve tarihi İpek Yolu sokaklarından canlı hikayeler"
    },
    "Daily stories & reels": {
        "ru": "Ежедневные сторис и рилс",
        "ky": "Күнүмдүк сторис жана рилстер",
        "tr": "Günlük hikayeler & reels"
    },
    "Follow on Instagram": {
        "ru": "Подписаться в Instagram",
        "ky": "Instagram'да жазылуу",
        "tr": "Instagram'da Takip Et"
    },
    "4K expedition travel films": {
        "ru": "4K фильмы из экспедиций",
        "ky": "4K экспедициялык тасмалар",
        "tr": "4K ekspedisyon seyahat filmleri"
    },
    "Watch Expeditions": {
        "ru": "Смотреть экспедиции",
        "ky": "Экспедицияларды көрүү",
        "tr": "Seferleri İzle"
    },
    "Route announcements & chats": {
        "ru": "Анонсы маршрутов и чаты",
        "ky": "Маршрут жарыялары жана чаттар",
        "tr": "Rota duyuruları & sohbetler"
    },
    "Join Channel": {
        "ru": "Перейти в канал",
        "ky": "Каналга кошулуу",
        "tr": "Kanala Katıl"
    },
    "Direct coordinator support": {
        "ru": "Прямая связь с координатором",
        "ky": "Координатор менен түз байланыш",
        "tr": "Doğrudan koordinatör desteği"
    },
    "Chat with Us": {
        "ru": "Написать нам",
        "ky": "Бизге жазуу",
        "tr": "Bizimle Sohbet Edin"
    },
    "Social Media": {
        "ru": "Социальные сети",
        "ky": "Социалдык тармактар",
        "tr": "Sosyal Medya"
    },
    "Personal Expert Guide": {
        "ru": "Личный эксперт-гид",
        "ky": "Жеке эксперт-гид",
        "tr": "Kişisel Uzman Rehber"
    },
    "Flexible Departure Any Day": {
        "ru": "Выезд в любой удобный день",
        "ky": "Каалаган күнү чыгуу мүмкүнчүлүгү",
        "tr": "İstediğiniz Gün Esnek Hareket"
    },
    "Browse Private Itineraries ↓": {
        "ru": "Смотреть индивидуальные маршруты ↓",
        "ky": "Жеке маршруттарды көрүү ↓",
        "tr": "Özel Rotalara Göz At ↓"
    },
    "Request Custom Tour via WhatsApp": {
        "ru": "Заказать индивидуальный тур в WhatsApp",
        "ky": "WhatsApp аркылуу жеке тур буйрутма кылуу",
        "tr": "WhatsApp ile Özel Tur Talep Et"
    },
    "VIP & Individual": {
        "ru": "VIP и индивидуальные",
        "ky": "VIP жана жеке турлар",
        "tr": "VIP ve Bireysel"
    },
    "Curated Private Itineraries": {
        "ru": "Авторские индивидуальные маршруты",
        "ky": "Тандалган жеке маршруттар",
        "tr": "Özenle Hazırlanmış Özel Rotalar"
    },
    "Every route can be fine-tuned to your dates, hotel preferences, and activities": {
        "ru": "Каждый маршрут можно полностью адаптировать под ваши даты, уровень отелей и интересы",
        "ky": "Ар бир маршрутту сиздин даталарыңызга, мейманкана тандооңузга жана кызыкчылыктарыңызга ылайыкташтырууга болот",
        "tr": "Her rota tarihlerinize, otel tercihlerinize ve aktivitelerinize göre uyarlanabilir"
    },
    "Available itineraries:": {
        "ru": "Доступно маршрутов:",
        "ky": "Жеткиликтүү маршруттар:",
        "tr": "Mevcut rotalar:"
    },
    "Private Tour": {
        "ru": "Индивидуальный тур",
        "ky": "Жеке тур",
        "tr": "Özel Tur"
    },
    "private itineraries · Flexible start on any date": {
        "ru": "индивидуальных маршрутов · Старт в любую дату",
        "ky": "жеке маршрут · Каалаган датада баштоо",
        "tr": "özel rota · İstediğiniz tarihte esnek başlangıç"
    },
    "⭐ Private VIP": {
        "ru": "⭐ Индивидуальный VIP",
        "ky": "⭐ Жеке VIP",
        "tr": "⭐ Özel VIP"
    },
    "Gastronomic Tour of Uzbekistan": {
        "ru": "Гастрономический тур по Узбекистану",
        "ky": "Өзбекстанга гастрономиялык тур",
        "tr": "Özbekistan Gastronomi Turu"
    },
    "Tashkent, Samarkand, Bukhara": {
        "ru": "Ташкент, Самарканд, Бухара",
        "ky": "Ташкент, Самарканд, Бухара",
        "tr": "Taşkent, Semerkant, Buhara"
    },
    "Masterclasses": {
        "ru": "Мастер-классы",
        "ky": "Мастер-класстар",
        "tr": "Ustalık Sınıfları"
    },
    "Luxury Uzbekistan Heritage VIP Tour": {
        "ru": "Люкс VIP-тур: Наследие Узбекистана",
        "ky": "Өзбекстан мурасы Люкс VIP-туру",
        "tr": "Lüks Özbekistan Mirası VIP Turu"
    },
    "Boutique Hotels & High-Speed Train": {
        "ru": "Бутик-отели и скоростной поезд",
        "ky": "Бутик-отелдер жана ылдам поезд",
        "tr": "Butik Oteller & Hızlı Tren"
    },
    "VIP Concierge": {
        "ru": "VIP-консьерж",
        "ky": "VIP-консьерж",
        "tr": "VIP Danışman"
    },
    "Individual Tour of Samarkand": {
        "ru": "Индивидуальный тур по Самарканду",
        "ky": "Самарканд боюнча жеке тур",
        "tr": "Bireysel Semerkant Turu"
    },
    "Registan, Gur-Emir & Shah-i Zinda": {
        "ru": "Регистан, Гур-Эмир и Шахи-Зинда",
        "ky": "Регистан, Гур-Эмир жана Шахи-Зинда",
        "tr": "Registan, Gur-i Emir & Şah-ı Zinde"
    },
    "Private Guide": {
        "ru": "Личный гид",
        "ky": "Жеке гид",
        "tr": "Özel Rehber"
    },
    "Photo Tour of Kazakhstan": {
        "ru": "Фототур по Казахстану",
        "ky": "Казакстан боюнча фототур",
        "tr": "Kazakistan Fotoğraf Turu"
    },
    "Altyn-Emel, Charyn & Alpine Lakes": {
        "ru": "Алтын-Эмель, Чарын и горные озёра",
        "ky": "Алтын-Эмел, Чарын жана тоо көлдөрү",
        "tr": "Altın-Emel, Çarın & Alp Gölleri"
    },
    "4x4 Land Cruiser": {
        "ru": "Внедорожник 4x4 Land Cruiser",
        "ky": "4x4 Land Cruiser жол тандабасы",
        "tr": "4x4 Land Cruiser"
    },
    "Charyn, Kolsai and Kaindy Privately": {
        "ru": "Чарын, Кольсай и Каинды (Индивидуально)",
        "ky": "Чарын, Көлсай жана Кайыңды жеке туру",
        "tr": "Özel Çarın, Kolsay ve Kayındı Turu"
    },
    "Sunken Forest & Valley of Castles": {
        "ru": "Затопленный лес и Долина Замков",
        "ky": "Суу астындагы токой жана Сепилдер өрөөнү",
        "tr": "Batık Orman & Kaleler Vadisi"
    },
    "Private Eco-Lodge": {
        "ru": "Приватный эко-лодж",
        "ky": "Жеке эко-лодж",
        "tr": "Özel Eko-Loca"
    },
    "Individual Tour of Almaty & Mountains": {
        "ru": "Индивидуальный тур: Алматы и горы",
        "ky": "Алматы жана тоолорго жеке тур",
        "tr": "Bireysel Almatı ve Dağlar Turu"
    },
    "Medeu, Shymbulak & Kok-Tobe": {
        "ru": "Медеу, Шымбулак и Кок-Тобе",
        "ky": "Медеу, Шымбулак жана Көк-Төбө",
        "tr": "Medeu, Şımbulak & Kök-Töbe"
    },
    "City & Nature": {
        "ru": "Город и природа",
        "ky": "Шаар жана жаратылыш",
        "tr": "Şehir & Doğa"
    },
    "Photo Tour of Tien Shan & Issyk-Kul": {
        "ru": "Фототур: Тянь-Шань и Иссык-Куль",
        "ky": "Тянь-Шань жана Ысык-Көл фототуру",
        "tr": "Tanrı Dağları & Issık Göl Fotoğraf Turu"
    },
    "Skazka Canyon, Jeti-Oguz, Karakol": {
        "ru": "Каньон Сказка, Джети-Огуз, Каракол",
        "ky": "Жомок каньону, Жети-Өгүз, Каракол",
        "tr": "Masal Kanyonu, Jeti-Oguz, Karakol"
    },
    "Lakeside Resorts": {
        "ru": "Курорты у озера",
        "ky": "Көл жээгиндеги эс алуу жайлары",
        "tr": "Göl Kenarı Otelleri"
    },
    "Horseback Expedition to Son-Kul": {
        "ru": "Конная экспедиция на озеро Сон-Куль",
        "ky": "Соң-Көлгө ат үстүндөгү экспедиция",
        "tr": "Song-Kul Atlı Ekspedisyonu"
    },
    "Nomadic Pastures at 3,016m Altitude": {
        "ru": "Кочевые пастбища на высоте 3 016 м",
        "ky": "3 016 м бийиктиктеги көчмөн жайлоолор",
        "tr": "3.016 m Rakımda Göçebe Yaylaları"
    },
    "Private Yurt Camp": {
        "ru": "Приватный юрточный лагерь",
        "ky": "Жеке боз үй лагери",
        "tr": "Özel Yurt Kampı"
    },
    "Ala-Archa & Issyk-Kul Private Escape": {
        "ru": "Индивидуальный тур: Ала-Арча и Иссык-Куль",
        "ky": "Ала-Арча жана Ысык-Көл жеке эс алуу туру",
        "tr": "Ala-Arça & Issık Göl Özel Kaçamağı"
    },
    "Bishkek, Gorge Hikes & Pearl of KG": {
        "ru": "Бишкек, горные ущелья и жемчужина Кыргызстана",
        "ky": "Бишкек, капчыгайлар жана Кыргызстан бермети",
        "tr": "Bişkek, Vadi Yürüyüşleri & Kırgız İncisi"
    },
    "Quick Weekend": {
        "ru": "Быстрые выходные",
        "ky": "Дем алыш күндөрү",
        "tr": "Hafta Sonu Turu"
    },
    "⭐ Grand Tour": {
        "ru": "⭐ Гранд-тур",
        "ky": "⭐ Чоң тур",
        "tr": "⭐ Büyük Tur"
    },
    "Grand Silk Road 3-Country Odyssey": {
        "ru": "Гранд-одиссея: 3 страны Шёлкового пути",
        "ky": "Улуу Жибек жолу: 3 өлкө боюнча одиссея",
        "tr": "Büyük İpek Yolu 3 Ülke Destanı"
    },
    "Kyrgyzstan, Kazakhstan & Uzbekistan": {
        "ru": "Кыргызстан, Казахстан и Узбекистан",
        "ky": "Кыргызстан, Казакстан жана Өзбекстан",
        "tr": "Kırgızistan, Kazakistan ve Özbekistan"
    },
    "All-Inclusive VIP": {
        "ru": "Всё включено VIP",
        "ky": "Баары кошулган VIP",
        "tr": "Her Şey Dahil VIP"
    },
    "Uncompromising Quality": {
        "ru": "Бескомпромиссное качество",
        "ky": "Кынтыксыз сапат",
        "tr": "Tavizsiz Kalite"
    },
    "Why Choose A Private Tour?": {
        "ru": "Почему выбирают индивидуальный тур?",
        "ky": "Эмне үчүн жеке турду тандашат?",
        "tr": "Neden Özel Tur Seçmelisiniz?"
    },
    "The luxury of freedom, personalized pacing, and authentic access to nomadic life": {
        "ru": "Роскошь полной свободы, собственный темп и эксклюзивное знакомство с кочевой жизнью",
        "ky": "Толук эркиндик, жеке темп жана көчмөн жашоосу менен жакындан таанышуу",
        "tr": "Özgürlüğün lüksü, kişiselleştirilmiş tempo ve göçebe yaşamına otantik erişim"
    },
    "Your Own Schedule": {
        "ru": "Ваше собственное расписание",
        "ky": "Сиздин жеке графигиңиз",
        "tr": "Kendi Programınız"
    },
    "Wake up when you feel rested, linger at mountain viewpoints, or pause for tea in yurt settlements whenever you desire.": {
        "ru": "Просыпайтесь когда удобно, задерживайтесь на панорамных точках и останавливайтесь на чай в юртах в любое время.",
        "ky": "Каалаган убакта ойгонуп, тоо панорамаларында сүрөткө түшүп, боз үйлөрдө каалаган кезде чай ичип тыныгыңыз.",
        "tr": "Dinlenmiş hissettiğinizde uyanın, dağ manzaralarında dilediğiniz kadar kalın veya yurtlarda istediğiniz zaman çay molası verin."
    },
    "Just Your Group": {
        "ru": "Только ваша компания",
        "ky": "Сиздин гана жакындарыңыз",
        "tr": "Sadece Sizin Grubunuz"
    },
    "Travel exclusively with family, partner, or friends. No waiting for strangers, no rigid group dynamics.": {
        "ru": "Путешествуйте только со своей семьёй, парой или друзьями. Никакого ожидания посторонних и жёстких рамок.",
        "ky": "Үй-бүлөңүз, түгөйүңүз же досторуңуз менен гана саякаттаңыз. Чоочун адамдарды күтүү жана катуу чектөөлөр жок.",
        "tr": "Yalnızca aileniz, eşiniz veya arkadaşlarınızla seyahat edin. Yabancıları beklemek veya katı grup kuralları yok."
    },
    "Comfortable 4x4 Fleet": {
        "ru": "Автопарк комфортных внедорожников 4x4",
        "ky": "Ыңгайлуу 4x4 унаалар паркы",
        "tr": "Konforlu 4x4 Araç Filosu"
    },
    "Rugged Toyota Land Cruisers, Lexus, or premium Mercedes Sprinters maintained to top safety standards.": {
        "ru": "Надёжные Toyota Land Cruiser, Lexus или премиальные Mercedes Sprinter, подготовленные по высшим стандартам безопасности.",
        "ky": "Коопсуздуктун жогорку стандарттарына жооп берген Toyota Land Cruiser, Lexus же премиум Mercedes Sprinter унаалары.",
        "tr": "En yüksek güvenlik standartlarında bakımı yapılan Toyota Land Cruiser, Lexus veya premium Mercedes Sprinter araçlar."
    },
    "24/7 Concierge Support": {
        "ru": "Поддержка консьержа 24/7",
        "ky": "24/7 Консьерж колдоосу",
        "tr": "7/24 Консьерж Desteği"
    },
    "From border permits and special dietary requirements to last-minute flight adjustments, we handle every detail.": {
        "ru": "От пограничных пропусков и особого меню до переноса рейсов в последнюю минуту — мы берём на себя каждую деталь.",
        "ky": "Чек ара уруксат кагаздарынан жана атайын тамактануудан баштап авиакаттам өзгөрүүлөрүнө чейин бардык деталдарды биз чечебиз.",
        "tr": "Sınır izinlerinden özel diyet gereksinimlerine ve son dakika uçuş değişikliklerine kadar her detayı biz yönetiyoruz."
    },
    "Speak directly with our senior expedition designers. We customize routes, dates, hotel tiers, and special activities for private travelers.": {
        "ru": "Пообщайтесь напрямую с нашими ведущими организаторами экспедиций. Мы подберём маршрут, даты, отели и активности специально для вас.",
        "ky": "Биздин тажрыйбалуу экспедиция уюштуруучулары менен түз баарлашыңыз. Биз маршрутту, даталарды, мейманканаларды сиз үчүн жекече түзүп беребиз.",
        "tr": "Kıdemli sefer tasarımcılarımızla doğrudan görüşün. Özel gezginler için rotaları, tarihleri, otel seviyelerini ve aktiviteleri özelleştiriyoruz."
    },
    "Bishkek, Kyrgyzstan / Central Asia": {
        "ru": "Бишкек, Кыргызстан / Центральная Азия",
        "ky": "Бишкек, Кыргызстан / Борбордук Азия",
        "tr": "Bişkek, Kırgızistan / Orta Asya"
    },
    "Quick Inquiry": {
        "ru": "Быстрый запрос",
        "ky": "Ыкчам билдирме",
        "tr": "Hızlı Talep"
    },
    "Request A Private Tour Quote": {
        "ru": "Запросить расчёт индивидуального тура",
        "ky": "Жеке турдун баасын эсептетүү",
        "tr": "Özel Tur Fiyat Teklifi İste"
    },
    "Tell us your approximate dates and interests. We will send you a tailored proposal and quote within 15 minutes.": {
        "ru": "Укажите примерные даты и пожелания. Мы подготовим персональное предложение и расчёт стоимости в течение 15 минут.",
        "ky": "Болжолдуу даталарыңызды жана кызыкчылыктарыңызды жазыңыз. Биз 15 мүнөттүн ичинде жеке сунуш жана баа эсебин жөнөтөбүз.",
        "tr": "Yaklaşık tarihlerinizi ve ilgi alanlarınızı bize bildirin. 15 dakika içinde size özel bir teklif ve fiyat gönderelim."
    },
    "Phone Number": {
        "ru": "Номер телефона",
        "ky": "Телефон номери",
        "tr": "Telefon Numarası"
    },
    "Message (optional)": {
        "ru": "Сообщение (необязательно)",
        "ky": "Билдирүү (милдеттүү эмес)",
        "tr": "Mesaj (isteğe bağlı)"
    },
    "We will contact you using the details provided.": {
        "ru": "Мы свяжемся с вами по указанным контактам.",
        "ky": "Көрсөтүлгөн байланыш маалыматтары аркылуу сиз менен байланышабыз.",
        "tr": "Belirttiğiniz iletişim bilgileri üzerinden sizinle iletişime geçeceğiz."
    },
    "Submit Private Tour Request": {
        "ru": "Отправить заявку на индивидуальный тур",
        "ky": "Жеке турга билдирме жөнөтүү",
        "tr": "Özel Tur Talebini Gönder"
    },
    "Direct manager support & booking": {
        "ru": "Прямая связь с менеджером и бронь",
        "ky": "Менеджер менен түз байланыш жана брондоо",
        "tr": "Doğrudan yönetici desteği ve rezervasyon"
    },
    "Local Native Guides": {
        "ru": "Местные гиды-эксперты",
        "ky": "Жергиликтүү эксперт гиддер",
        "tr": "Yerel Uzman Rehberler"
    },
    "Visa & Border Support": {
        "ru": "Визовая и пограничная поддержка",
        "ky": "Виза жана чек ара колдоосу",
        "tr": "Vize ve Sınır Desteği"
    },
    "Cross-Border Expeditions": {
        "ru": "Межграничные экспедиции",
        "ky": "Өлкөлөр аралык экспедициялар",
        "tr": "Sınır Ötesi Seferler"
    },
    "Signature Lands": {
        "ru": "Знаковые страны региона",
        "ky": "Аймактын негизги өлкөлөрү",
        "tr": "Öne Çıkan Ülkeler"
    },
    "Where Will Your Journey Take You?": {
        "ru": "Куда приведёт вас ваше путешествие?",
        "ky": "Саякатыңыз сизди кайда алып барат?",
        "tr": "Yolculuğunuz Sizi Nereye Götürecek?"
    },
    "The land of Celestial Mountains and authentic nomads. 93% covered by towering alpine peaks, turquoise high lakes Issyk-Kul and Son-Kul, and timeless yurt traditions.": {
        "ru": "Страна Небесных гор и настоящих кочевников. На 93% покрыта высокими хребтами Тянь-Шаня, бирюзовыми озёрами Иссык-Куль и Сон-Куль и вековыми традициями юрт.",
        "ky": "Теңир-Тоонун жана нукура көчмөндөрдүн мекени. Аймагынын 93% бийик тоо чокулары, көгүлтүр Ысык-Көл менен Соң-Көл жана кылымдарды карыткан боз үй салттары ээлейт.",
        "tr": "Göksel Dağların ve otantik göçebelerin ülkesi. %93'ü yüksek alp zirveleri, turkuaz Issık Göl ve Song-Kul gölleri ve zamansız yurt gelenekleriyle kaplıdır."
    },
    "Capital / Hub:": {
        "ru": "Столица / Хаб:",
        "ky": "Борбору / Хаб:",
        "tr": "Başkent / Merkez:"
    },
    "Bishkek (FRU)": {
        "ru": "Бишкек (FRU)",
        "ky": "Бишкек (FRU)",
        "tr": "Bişkek (FRU)"
    },
    "Best Season:": {
        "ru": "Лучший сезон:",
        "ky": "Мыкты сезон:",
        "tr": "En İyi Sezon:"
    },
    "May – October": {
        "ru": "Май – Октябрь",
        "ky": "Май – Октябрь",
        "tr": "Mayıs – Ekim"
    },
    "Landscape:": {
        "ru": "Ландшафт:",
        "ky": "Табияты:",
        "tr": "Coğrafya:"
    },
    "Alpine Lakes & Peaks": {
        "ru": "Горные озёра и пики",
        "ky": "Тоо көлдөрү жана чокулар",
        "tr": "Alp Gölleri ve Zirveler"
    },
    "Top Highlights:": {
        "ru": "Главные локации:",
        "ky": "Негизги жерлер:",
        "tr": "Öne Çıkanlar:"
    },
    "Issyk-Kul & Son-Kul": {
        "ru": "Иссык-Куль и Сон-Куль",
        "ky": "Ысык-Көл жана Соң-Көл",
        "tr": "Issık Göl & Song-Kul"
    },
    "Son-Kul (3,016m)": {
        "ru": "Сон-Куль (3 016 м)",
        "ky": "Соң-Көл (3 016 м)",
        "tr": "Song-Kul (3.016 m)"
    },
    "Ala-Archa": {
        "ru": "Ала-Арча",
        "ky": "Ала-Арча",
        "tr": "Ala-Arça"
    },
    "Karakol Gorge": {
        "ru": "Каракольское ущелье",
        "ky": "Каракол капчыгайы",
        "tr": "Karakol Vadisi"
    },
    "Skazka Canyon": {
        "ru": "Каньон Сказка",
        "ky": "Жомок каньону",
        "tr": "Masal Kanyonu"
    },
    "Jeti-Oguz": {
        "ru": "Джети-Огуз",
        "ky": "Жети-Өгүз",
        "tr": "Yedi Öküz (Jeti-Oguz)"
    },
    "Explore Kyrgyzstan Tours": {
        "ru": "Смотреть туры по Кыргызстану",
        "ky": "Кыргызстан турларын көрүү",
        "tr": "Kırgızistan Turlarını Keşfet"
    },
    "A vast land of dramatic contrasts, from the crimson cliffs of Charyn Canyon and emerald Kaindy Lake to the majestic Zailiyskiy Alatau ranges and Almaty culture.": {
        "ru": "Бескрайняя страна ярких контрастов: от багровых скал Чарынского каньона и изумрудного озера Каинды до хребтов Заилийского Алатау и колорита Алматы.",
        "ky": "Чарын каньонунун кызыл аскаларынан жана зумруд Кайыңды көлүнөн баштап Иле Ала-Тоо кыркалары менен Алматынын маданиятына чейинки контрасттар өлкөсү.",
        "tr": "Çarın Kanyonu'nun kızıl kayalıklarından ve zümrüt Kayındı Gölü'nden görkemli İle Aladağları'na ve Almatı kültürüne uzanan dramatik контрастlar ülkesi."
    },
    "Almaty & Astana": {
        "ru": "Алматы и Астана",
        "ky": "Алматы жана Астана",
        "tr": "Almatı & Astana"
    },
    "Canyons & Sunken Lakes": {
        "ru": "Каньоны и горные озёра",
        "ky": "Каньондор жана тоо көлдөрү",
        "tr": "Kanyonlar & Batık Göller"
    },
    "Charyn & Kolsai Lakes": {
        "ru": "Чарын и озёра Кольсай",
        "ky": "Чарын жана Көлсай көлдөрү",
        "tr": "Çarın & Kolsay Gölleri"
    },
    "Charyn Canyon": {
        "ru": "Чарынский каньон",
        "ky": "Чарын каньону",
        "tr": "Çarın Kanyonu"
    },
    "Kaindy Lake": {
        "ru": "Озеро Каинды",
        "ky": "Кайыңды көлү",
        "tr": "Kayındı Gölü"
    },
    "Kaindy Lake (Sunken Forest)": {
        "ru": "Озеро Каинды (Затопленный лес)",
        "ky": "Кайыңды көлү (Суу астындагы токой)",
        "tr": "Kayındı Gölü (Batık Orman)"
    },
    "Kolsai Lakes": {
        "ru": "Озёра Кольсай",
        "ky": "Көлсай көлдөрү",
        "tr": "Kolsay Gölleri"
    },
    "Medeu & Shymbulak": {
        "ru": "Медеу и Шымбулак",
        "ky": "Медеу жана Шымбулак",
        "tr": "Medeu & Şımbulak"
    },
    "Big Almaty Lake": {
        "ru": "Большое Алматинское озеро",
        "ky": "Чоң Алматы көлү",
        "tr": "Büyük Almatı Gölü"
    },
    "Altyn-Emel": {
        "ru": "Алтын-Эмель",
        "ky": "Алтын-Эмел",
        "tr": "Altın-Emel"
    },
    "Explore Kazakhstan Tours": {
        "ru": "Смотреть туры по Казахстану",
        "ky": "Казакстан турларын көрүү",
        "tr": "Kazakistan Turlarını Keşfet"
    },
    "The legendary heart of the Great Silk Road. Journey through ancient UNESCO oasis cities of Samarkand, Bukhara, and Khiva with their azure domes and storied history.": {
        "ru": "Легендарное сердце Великого Шёлкового пути. Путешествуйте по древним городам-оазисам ЮНЕСКО — Самарканду, Бухаре и Хиве с их голубыми куполами и богатой историей.",
        "ky": "Улуу Жибек жолунун легендарлуу жүрөгү. Көгүлтүр куполдору жана бай тарыхы менен таанымал ЮНЕСКОнун байыркы Самарканд, Бухара жана Хива шаарларына саякаттаңыз.",
        "tr": "Büyük İpek Yolu'nun efsanevi kalbi. Turkuaz kubbeleri ve köklü tarihiyle antik UNESCO vaha şehirleri Semerkant, Buhara ve Hive'de yolculuğa çıkın."
    },
    "Tashkent (TAS)": {
        "ru": "Ташкент (TAS)",
        "ky": "Ташкент (TAS)",
        "tr": "Taşkent (TAS)"
    },
    "March – November": {
        "ru": "Март – Ноябрь",
        "ky": "Март – Ноябрь",
        "tr": "Mart – Kasım"
    },
    "Silk Road Architecture": {
        "ru": "Архитектура Шёлкового пути",
        "ky": "Жибек жолунун архитектурасы",
        "tr": "İpek Yolu Mimarisi"
    },
    "Samarkand & Bukhara": {
        "ru": "Самарканд и Бухара",
        "ky": "Самарканд жана Бухара",
        "tr": "Semerkant & Buhara"
    },
    "Bukhara Ark": {
        "ru": "Крепость Арк в Бухаре",
        "ky": "Бухара Арк чеби",
        "tr": "Buhara Ark Kalesi"
    },
    "Shah-i Zinda": {
        "ru": "Шахи-Зинда",
        "ky": "Шахи-Зинда",
        "tr": "Şah-ı Zinde"
    },
    "Ichan-Kala Khiva": {
        "ru": "Ичан-Кала (Хива)",
        "ky": "Ичан-Кала (Хива)",
        "tr": "İçan Kale (Hive)"
    },
    "Silk Bazaars": {
        "ru": "Восточные базары",
        "ky": "Жибек базарлары",
        "tr": "İpek Pazarları"
    },
    "Samarkand Plov": {
        "ru": "Самаркандский плов",
        "ky": "Самарканд палоосу",
        "tr": "Semerkant Pilavı"
    },
    "Explore Uzbekistan Tours": {
        "ru": "Смотреть туры по Узбекистану",
        "ky": "Өзбекстан турларын көрүү",
        "tr": "Özbekistan Turlarını Keşfet"
    },
    "Regional Highlights": {
        "ru": "Ключевые регионы",
        "ky": "Аймактык өзгөчөлүктөр",
        "tr": "Bölgesel Öne Çıkanlar"
    },
    "Most Popular Travel Hubs": {
        "ru": "Самые популярные туристические регионы",
        "ky": "Эң популярдуу туристтик борборлор",
        "tr": "En Popüler Seyahat Merkezleri"
    },
    "Key regions where our guided expeditions and private journeys take place": {
        "ru": "Главные регионы, где проходят наши групповые экспедиции и индивидуальные маршруты",
        "ky": "Биздин тайпалык экспедициялар жана жеке саякаттар өтүүчү негизги аймактар",
        "tr": "Rehberli seferlerimizin ve özel yolculuklarımızın gerçekleştiği ana bölgeler"
    },
    "Issyk-Kul Basin": {
        "ru": "Иссык-Кульская котловина",
        "ky": "Ысык-Көл ойдуңу",
        "tr": "Issık Göl Havzası"
    },
    "The \"Pearl of Tien Shan\". Year-round ice-free lake at 1,607m altitude surrounded by thermal springs, red canyons, and alpine valleys.": {
        "ru": "«Жемчужина Тянь-Шаня». Незамерзающее озеро на высоте 1 607 м в окружении горячих источников, красных каньонов и хвойных ущелий.",
        "ky": "«Тянь-Шандын бермети». 1 607 м бийиктиктеги ысык булактар, кызыл каньондор жана тоо өрөөндөрү курчаган тоңбогон көл.",
        "tr": "'Tanrı Dağları'nın İncisi'. Termal kaynaklar, kızıl kanyonlar ve alp vadileriyle çevrili 1.607 m rakımda yıl boyu buz tutmayan göl."
    },
    "Son-Kul Highlands": {
        "ru": "Высокогорье Сон-Куль",
        "ky": "Соң-Көл жайлоосу",
        "tr": "Song-Kul Yaylaları"
    },
    "High mountain pastures at 3,016m where semi-nomadic Kyrgyz families spend summer months in traditional felt yurts with herds of horses.": {
        "ru": "Высокогорные пастбища на высоте 3 016 м, где кыргызские семьи проводят лето в войлочных юртах рядом с табунами лошадей.",
        "ky": "3 016 м бийиктиктеги тоо жайлоосу, анда кыргыз үй-бүлөлөрү жай айларын салттуу боз үйлөрдө өткөрүп, жылкы багышат.",
        "tr": "Kırgız ailelerinin yaz aylarını geleneksel keçe yurtlarda at sürüleriyle geçirdiği 3.016 m rakımdaki yüksek dağ yaylaları."
    },
    "Almaty & Tian Shan": {
        "ru": "Алматы и Северный Тянь-Шань",
        "ky": "Алматы жана Түндүк Тянь-Шань",
        "tr": "Almatı & Tanrı Dağları"
    },
    "A vibrant southern capital gateway leading to Charyn Canyon, the crystal Kolsai lake cascades, and the submerged pine forest of Kaindy.": {
        "ru": "Яркая южная столица, открывающая путь к Чарынскому каньону, каскаду озёр Кольсай и затопленному лесу озера Каинды.",
        "ky": "Чарын каньонуна, тунук Көлсай көлдөрүнө жана Кайыңдынын суу астындагы токоюна жол ачкан жандуу түштүк борбор.",
        "tr": "Çarın Kanyonu'na, kristal Kolsay göllerine ve Kayındı'nın batık çam ormanına açılan canlı güney başkenti."
    },
    "Silk Road Triangle": {
        "ru": "Золотой треугольник Шёлкового пути",
        "ky": "Жибек жолунун алтын үч бурчтугу",
        "tr": "İpek Yolu Üçgeni"
    },
    "Samarkand, Bukhara, and Khiva — a monumental journey through centuries of Islamic architecture, blue tile mosaics, and oriental spice bazaars.": {
        "ru": "Самарканд, Бухара и Хива — монументальное путешествие сквозь века восточной архитектуры, голубых мозаик и ароматных базаров специй.",
        "ky": "Самарканд, Бухара жана Хива — кылымдарды карыткан чыгыш архитектурасы, көгүлтүр мозаикалар жана татымал базарлары аркылуу саякат.",
        "tr": "Semerkant, Buhara ve Hive — yüzyıllık İslam mimarisi, mavi çini mozaikler ve şark baharat pazarları arasında anıtsal bir yolculuk."
    },
    "Which country": {
        "ru": "Какую страну",
        "ky": "Алгач кайсы",
        "tr": "Önce hangi"
    },
    "should you visit": {
        "ru": "стоит посетить",
        "ky": "өлкөгө баруу",
        "tr": "ülkeyi ziyaret"
    },
    "first?": {
        "ru": "первой?",
        "ky": "керек?",
        "tr": "etmelisiniz?"
    },
    "Not sure whether to start with the mountains of Kyrgyzstan, canyons of Kazakhstan, or Silk Road capitals of Uzbekistan? Our destination specialists will help design the best route.": {
        "ru": "Не знаете, с чего начать — с гор Кыргызстана, каньонов Казахстана или древних столиц Узбекистана? Наши эксперты помогут составить лучший маршрут.",
        "ky": "Кыргызстандын тоолорунан, Казакстандын каньондорунан же Өзбекстандын Жибек жолу шаарларынан баштоону билбей жатасызбы? Биздин адистер мыкты маршрут түзүүгө жардам берет.",
        "tr": "Kırgızistan dağlarından mı, Kazakistan kanyonlarından mı yoksa Özbekistan'ın İpek Yolu başkentlerinden mi başlayacağınıza emin değil misiniz? Uzmanlarımız en iyi rotayı tasarlamaya yardımcı olur."
    },
    "Instant WhatsApp Advice": {
        "ru": "Консультация в WhatsApp",
        "ky": "WhatsApp аркылуу кеңеш",
        "tr": "Anında WhatsApp Danışmanlığı"
    },
    "Bishkek, Kyrgyzstan / Central Asia Hub": {
        "ru": "Бишкек, Кыргызстан / Хаб Центральной Азии",
        "ky": "Бишкек, Кыргызстан / Борбордук Азия хабы",
        "tr": "Bişkek, Kırgızistan / Orta Asya Merkezi"
    },
    "Free Travel Advice": {
        "ru": "Бесплатная консультация",
        "ky": "Акысыз саякат кеңеши",
        "tr": "Ücretsiz Seyahat Danışmanlığı"
    },
    "Ask A Central Asia Expert": {
        "ru": "Спросите эксперта по Центральной Азии",
        "ky": "Борбордук Азия боюнча эксперттен сураңыз",
        "tr": "Orta Asya Uzmanına Sorun"
    },
    "Leave your contact details and destination questions. We will reply with recommendations within 15 minutes.": {
        "ru": "Оставьте ваши контакты и вопросы по направлениям. Мы ответим с персональными рекомендациями в течение 15 минут.",
        "ky": "Байланыш маалыматыңызды жана багыттар боюнча суроолоруңузду калтырыңыз. Биз 15 мүнөттүн ичинде сунуштар менен жооп беребиз.",
        "tr": "İletişim bilgilerinizi ve destinasyon sorularınızı bırakın. 15 dakika içinde önerilerle yanıt verelim."
    },
    "WhatsApp / Phone or Email": {
        "ru": "WhatsApp / Телефон или Email",
        "ky": "WhatsApp / Телефон же Email",
        "tr": "WhatsApp / Telefon veya E-posta"
    },
    "Preferred Country": {
        "ru": "Интересующая страна",
        "ky": "Тандалган өлкө",
        "tr": "Tercih Edilen Ülke"
    },
    "Combined Multi-Country Tour": {
        "ru": "Комбинированный тур (несколько стран)",
        "ky": "Айкалышкан тур (бир нече өлкө)",
        "tr": "Kombine Çok Ülkeli Tur"
    },
    "Your Questions": {
        "ru": "Ваши вопросы",
        "ky": "Сиздин суроолоруңуз",
        "tr": "Sorularınız"
    },
    "100% Free consultation · No spam · Instant reply via WhatsApp": {
        "ru": "100% бесплатная консультация · Без спама · Быстрый ответ в WhatsApp",
        "ky": "100% акысыз консультация · Спам жок · WhatsApp аркылуу ыкчам жооп",
        "tr": "%100 Ücretsiz danışmanlık · Spam yok · WhatsApp'тан anında yanıt"
    },
    "Send Destination Inquiry": {
        "ru": "Отправить запрос по направлению",
        "ky": "Багыт боюнча суроо жөнөтүү",
        "tr": "Destinasyon Talebi Gönder"
    },
    "🌊 Lakes & Water": {
        "ru": "🌊 Озёра и водопады",
        "ky": "🌊 Көлдөр жана суулар",
        "tr": "🌊 Göller ve Su"
    },
    "🏔️ Mountains & Canyons": {
        "ru": "🏔️ Горы и каньоны",
        "ky": "🏔️ Тоолор жана каньондор",
        "tr": "🏔️ Dağlar ve Kanyonlar"
    },
    "🕌 Silk Road Heritage": {
        "ru": "🕌 Наследие Шёлкового пути",
        "ky": "🕌 Жибек жолунун мурасы",
        "tr": "🕌 İpek Yolu Mirası"
    },
    "Valley of Castles": {
        "ru": "Долина Замков",
        "ky": "Сепилдер өрөөнү",
        "tr": "Kaleler Vadisi"
    },
    "Almaty Region, Kazakhstan": {
        "ru": "Алматинская область, Казахстан",
        "ky": "Алматы облусу, Казакстан",
        "tr": "Almatı Bölgesi, Kazakistan"
    },
    "Central Asia's Grand Canyon stretching 154 km along the Charyn River. Towering sedimentary pillars resemble fantastical fortress towers.": {
        "ru": "Гранд-Каньон Центральной Азии, протянувшийся на 154 км вдоль реки Чарын. Величественные скальные колонны напоминают башни древних замков.",
        "ky": "Чарын дарыясы боюнча 154 чакырымга созулган Борбордук Азиянын Гранд-Каньону. Бийик аска мамылары байыркы чеп мунараларын элестетет.",
        "tr": "Çarın Nehri boyunca 154 km uzanan Orta Asya'nın Büyük Kanyonu. Yükselen tortul sütunlar fantastik kale kulelerini andırır."
    },
    "Sunken Forest": {
        "ru": "Затопленный лес",
        "ky": "Суу астындагы токой",
        "tr": "Batık Orman"
    },
    "Kungey Alatau (2,000 m)": {
        "ru": "Кунгей Алатау (2 000 м)",
        "ky": "Күнгөй Ала-Тоо (2 000 м)",
        "tr": "Küngöy Ala-Too (2.000 m)"
    },
    "Kungey Alatau, Kazakhstan (2,000 m)": {
        "ru": "Кунгей Алатау, Казахстан (2 000 м)",
        "ky": "Күнгөй Ала-Тоо, Казакстан (2 000 м)",
        "tr": "Küngöy Ala-Too, Kazakistan (2.000 m)"
    },
    "Created by an earthquake in 1911, this mystical turquoise lake features preserved Schrenk spruce trunks rising straight up from the crystal mountain water.": {
        "ru": "Образованное землетрясением 1911 года мистическое бирюзовое озеро, из прозрачной воды которого прямо к небу возвышаются стволы тянь-шаньских елей.",
        "ky": "1911-жылкы жер титирөөдөн пайда болгон бул сырдуу көгүлтүр көлдүн тунук суусунан Тянь-Шань карагайларынын сөңгөктөрү тик көтөрүлүп турат.",
        "tr": "1911'deki bir depremle oluşan bu mistik turkuaz göl, kristal dağ suyundan прямо yükselen korunmuş ladin gövdelerine sahiptir."
    },
    "Created by an earthquake in 1911, this mystical turquoise lake features preserved Schrenk spruce trunks rising straight up from crystal mountain water.": {
        "ru": "Образованное землетрясением 1911 года мистическое бирюзовое озеро, из прозрачной воды которого возвышаются стволы вековых елей.",
        "ky": "1911-жылкы жер титирөөдөн пайда болгон бул сырдуу көгүлтүр көлдүн тунук суусунан карагай сөңгөктөрү тик көтөрүлүп турат.",
        "tr": "1911'deki bir depremle oluşan bu mistik turkuaz göl, kristal dağ suyundan yükselen korunmuş ladin gövdelerine sahiptir."
    },
    "UNESCO World Heritage": {
        "ru": "Всемирное наследие ЮНЕСКО",
        "ky": "ЮНЕСКО Бүткүл дүйнөлүк мурасы",
        "tr": "UNESCO Dünya Mirası"
    },
    "Silk Road Capital": {
        "ru": "Столица Шёлкового пути",
        "ky": "Жибек жолунун борбору",
        "tr": "İpek Yolu Başkenti"
    },
    "Historic Bukhara & Kalyan": {
        "ru": "Историческая Бухара и Калян",
        "ky": "Тарыхый Бухара жана Калян",
        "tr": "Tarihi Buhara ve Kalon"
    },
    "Bukhara, Uzbekistan": {
        "ru": "Бухара, Узбекистан",
        "ky": "Бухара, Өзбекстан",
        "tr": "Buhara, Özbekistan"
    },
    "An open-air medieval museum with the 45m Kalyan Minaret that Genghis Khan spared, the Ark Fortress, and centuries-old domed silk bazaars.": {
        "ru": "Средневековый город-музей под открытым небом с 45-метровым минаретом Калян, который пощадил сам Чингисхан, крепостью Арк и купольными базарами.",
        "ky": "Чыңгыз хан өзү сактап калган 45 метрлик Калян мунарасы, Арк чеби жана кылымдарды карыткан куполдуу базарлары бар ачык асман алдындагы музей.",
        "tr": "Cengiz Han'ın yıkmaya kıyamadığı 45 metrelik Kalon Minaresi, Ark Kalesi ve asırlık kubbeli ipek pazarlarıyla açık hava ortaçağ müzesi."
    },
    "Red Cliffs": {
        "ru": "Красные скалы",
        "ky": "Кызыл аскалар",
        "tr": "Kızıl Kayalıklar"
    },
    "Jeti-Oguz (Seven Bulls)": {
        "ru": "Джети-Огуз (Семь Быков)",
        "ky": "Жети-Өгүз капчыгайы",
        "tr": "Jeti-Oguz (Yedi Öküz)"
    },
    "Issyk-Kul Region, near Karakol": {
        "ru": "Иссык-Кульская обл., близ Каракола",
        "ky": "Ысык-Көл облусу, Караколго жакын",
        "tr": "Issık Göl Bölgesi, Karakol yakını"
    },
    "Striking ridge of deep-red sandstone cliffs named for their resemblance to seven laying bulls, accompanied by the famous Broken Heart rock and alpine fir forest.": {
        "ru": "Впечатляющая гряда тёмно-красных скал, напоминающих семь лежащих быков, скала «Разбитое сердце» и густые тянь-шаньские ельники.",
        "ky": "Жети жаткан өгүздү элестеткен кочкул-кызыл аскалар тизмеги, атактуу «Жарылган жүрөк» аскасы жана бийик тоолуу карагай токою.",
        "tr": "Yatan yedi boğaya benzerliğiyle adlandırılan koyu kızıl kumtaşı kayalıklar, ünlü 'Kırık Kalp' kayası ve alp çam ormanı."
    },
    "UNESCO-protected alpine paradise nestled inside ancient relict walnut forests and sheer limestone precipices with crystalline turquoise waters.": {
        "ru": "Охраняемый ЮНЕСКО горный рай среди реликтовых ореховых лесов и отвесных известняковых скал с кристально чистой бирюзовой водой.",
        "ky": "Байыркы жаңгак токойлорунун жана тик аскалардын арасында жайгашкан, тунук көгүлтүр суусу бар ЮНЕСКО коргоосундагы тоо бейиши.",
        "tr": "Antik ceviz ormanları ve sarp kireçtaşı kayalıkları arasında yer alan, kristal turkuaz sulara sahip UNESCO korumalı alp cenneti."
    },
    "Fjord Lake": {
        "ru": "Озеро-фьорд",
        "ky": "Фьорд көлү",
        "tr": "Fiyort Gölü"
    },
    "Glacial Fjord Lake": {
        "ru": "Ледниковое озеро-фьорд",
        "ky": "Мөңгүлүү фьорд көлү",
        "tr": "Buzul Fiyort Gölü"
    },
    "At-Bashi, Naryn (3,514 m)": {
        "ru": "Ат-Баши, Нарын (3 514 м)",
        "ky": "Ат-Башы, Нарын (3 514 м)",
        "tr": "At-Başı, Narın (3.514 m)"
    },
    "Naryn Region, Kakshaal-Too (3,514 m)": {
        "ru": "Нарынская обл., Какшаал-Тоо (3 514 м)",
        "ky": "Нарын облусу, Какшаал-Тоо (3 514 м)",
        "tr": "Narın Bölgesi, Kakşaal-Too (3.514 m)"
    },
    "Surreal emerald fjord lake wedged between sheer limestone walls near the Chinese border, accessible only by off-road 4WD and horseback.": {
        "ru": "Фантастическое изумрудное озеро-фьорд, зажатое между отвесными скалами у границы с Китаем, куда можно добраться только на джипах 4x4 и лошадях.",
        "ky": "Кытай чек арасына жакын тик аскалардын ортосунда жайгашкан, 4x4 жол тандабас жана ат менен гана жетүүгө мүмкүн болгон зумруд фьорд көлү.",
        "tr": "Çin sınırı yakınında sarp kireçtaşı duvarlar arasına sıkışmış, yalnızca 4x4 arazi aracı ve at sırtında ulaşılabilen gerçeküstü zümrüt fiyort gölü."
    },
    "A mystical high-altitude glacial lake snaking through towering vertical limestone canyons near the Chinese border in the wild Kakshaal-Too range.": {
        "ru": "Мистическое высокогорное ледниковое озеро, извивающееся среди вертикальных каньонов хребта Какшаал-Тоо у границы с Китаем.",
        "ky": "Кытай чек арасына жакын жапайы Какшаал-Тоо кыркасындагы тик аскалуу каньондордун арасында созулуп жаткан сырдуу бийик тоолуу мөңгү көлү.",
        "tr": "Vahşi Kakşaal-Too dağlarında Çin sınırı yakınındaki дикey kireçtaşı kanyonları arasında kıvrılan mistik yüksek irtifa buzul gölü."
    },
    "15th Century Fortress": {
        "ru": "Каменная крепость XV века",
        "ky": "XV кылымдагы таш чеп",
        "tr": "15. Yüzyıl Kalesi"
    },
    "Silk Road Stone Fortress": {
        "ru": "Каменный караван-сарай Шёлкового пути",
        "ky": "Жибек жолундагы таш кербен сарай",
        "tr": "İpek Yolu Taş Kalesi"
    },
    "Tash-Rabat Caravanserai": {
        "ru": "Караван-сарай Таш-Рабат",
        "ky": "Таш-Рабат кербен сарайы",
        "tr": "Taş-Rabat Kervansarayı"
    },
    "At-Bashi Gorge, Naryn (3,200 m)": {
        "ru": "Ущелье Ат-Баши, Нарын (3 200 м)",
        "ky": "Ат-Башы капчыгайы, Нарын (3 200 м)",
        "tr": "At-Başı Vadisi, Narın (3.200 m)"
    },
    "Naryn Region, At-Bashi (3,200 m)": {
        "ru": "Нарынская обл., Ат-Баши (3 200 м)",
        "ky": "Нарын облусу, Ат-Башы (3 200 м)",
        "tr": "Narın Bölgesi, At-Başı (3.200 m)"
    },
    "15th-century stone fortress and Silk Road inn with 31 domed chambers, built deep into a mountain valley to shelter caravans crossing the Torugart pass.": {
        "ru": "Каменный караван-сарай XV века с 31 купольной комнатой, построенный в горном ущелье для купцов и караванов Великого Шёлкового пути на перевале Торугарт.",
        "ky": "Торугарт ашуусу аркылуу өткөн кербендерди калкалоо үчүн тоо өрөөнүндө курулган 31 куполдуу бөлмөсү бар XV кылымдагы таш чеп жана кербен сарай.",
        "tr": "Torugart geçidini aşan kervanları barındırmak için derin bir dağ vadisine inşa edilmiş, 31 kubbeli odaya sahip 15. yüzyıl taş kalesi ve İpek Yolu hanı."
    },
    "15th-century stone fortress and Silk Road caravan shelter nestled in a secluded mountain valley on the ancient trade route to Kashgar.": {
        "ru": "Каменная крепость XV века и приют караванов Великого Шёлкового пути в уединённой горной долине на древнем пути в Кашгар.",
        "ky": "Кашкарга кеткен байыркы соода жолундагы тоо өрөөнүндө жайгашкан XV кылымдагы таш чеп жана Жибек жолунун кербен сарайы.",
        "tr": "Kaşgar'a giden antik ticaret yolu üzerindeki tenha bir dağ vadisinde yer alan 15. yüzyıl taş kalesi ve İpek Yolu kervan sığınağı."
    },
    "Want to combine": {
        "ru": "Хотите объединить",
        "ky": "Бул көрүнүктүү",
        "tr": "Bu gezilecek yerleri"
    },
    "these attractions": {
        "ru": "эти локации",
        "ky": "жерлерди бир саякатка",
        "tr": "tek bir turda"
    },
    "in one trip?": {
        "ru": "в одном туре?",
        "ky": "бириктергиңиз келеби?",
        "tr": "birleştirmek ister misiniz?"
    },
    "Our trip designers can link any of these highlights into a seamless group or private itinerary with comfortable transport and local expert guides.": {
        "ru": "Наши организаторы объединят любые из этих локаций в продуманный групповой или индивидуальный маршрут с комфортным транспортом и гидом.",
        "ky": "Биздин уюштуруучулар бул кооз жерлерди ыңгайлуу унаа жана жергиликтүү гид менен бирдиктүү тайпалык же жеке маршрутка бириктирип беришет.",
        "tr": "Seyahat tasarımcılarımız bu öne çıkan yerlerden herhangi birini konforlu ulaşım ve yerel uzman rehberlerle kusursuz bir grup veya özel rotada birleştirebilir."
    },
    "Custom Itinerary Inquiry": {
        "ru": "Запрос на индивидуальный маршрут",
        "ky": "Жеке маршрут боюнча суроо",
        "tr": "Özel Rota Sorgusu"
    },
    "Tell us which attractions you dream of seeing. We will prepare an optimized route schedule with drive times and pricing.": {
        "ru": "Напишите, какие места вы мечтаете увидеть. Мы подготовим оптимальный график маршрута с расчётом времени в пути и стоимости.",
        "ky": "Кайсы кооз жерлерди көргүңүз келерин жазыңыз. Биз жол убактысы жана баасы көрсөтүлгөн ыңгайлуу маршрут графигин даярдап беребиз.",
        "tr": "Hangi yerleri görmeyi hayal ettiğinizi bize söyleyin. Sürüş süreleri ve fiyatlandırma ile optimize edilmiş bir rota programı hazırlayalım."
    },
    "Attractions on your Wishlist": {
        "ru": "Локации, которые вы хотите посетить",
        "ky": "Сиз көргүңүз келген жерлер",
        "tr": "Görmek İstediğiniz Yerler"
    },
    "Target Month or Questions": {
        "ru": "Планируемый месяц или вопросы",
        "ky": "Пландалган ай же суроолор",
        "tr": "Hedeflenen Ay veya Sorularınız"
    },
    "100% Free consultation · No obligation · Instant reply via WhatsApp": {
        "ru": "100% бесплатная консультация · Без обязательств · Быстрый ответ в WhatsApp",
        "ky": "100% акысыз консультация · Милдеттенмесиз · WhatsApp аркылуу ыкчам жооп",
        "tr": "%100 Ücretsiz danışmanlık · Taahhüt yok · WhatsApp'tan anında yanıt"
    },
    "Submit Attractions Inquiry": {
        "ru": "Отправить запрос по маршруту",
        "ky": "Билдирмени жөнөтүү",
        "tr": "Gezilecek Yerler Talebini Gönder"
    },
    "Read Story & Photos": {
        "ru": "Подробнее",
        "ky": "Кененирээк",
        "tr": "Detaylar"
    },
    "Details": {
        "ru": "Подробнее",
        "ky": "Кененирээк",
        "tr": "Detaylar"
    },
    "✨ Key Highlights": {
        "ru": "✨ Главные особенности",
        "ky": "✨ Негизги өзгөчөлүктөр",
        "tr": "✨ Öne Çıkan Özellikler"
    },
    "Ask on WhatsApp": {
        "ru": "Спросить в WhatsApp",
        "ky": "WhatsApp аркылуу суроо",
        "tr": "WhatsApp'tan Sorun"
    },
    "Location": {
        "ru": "Локация",
        "ky": "Жайгашкан жери",
        "tr": "Konum"
    },
    "Elevation": {
        "ru": "Высота",
        "ky": "Бийиктиги",
        "tr": "Rakım"
    },
    "Distance": {
        "ru": "Расстояние",
        "ky": "Аралыгы",
        "tr": "Mesafe"
    },
    "About this Landmark": {
        "ru": "Об этой достопримечательности",
        "ky": "Бул жер тууралуу маалымат",
        "tr": "Bu Yer Hakkında"
    },
    "Explore in Available Tours →": {
        "ru": "Смотреть доступные туры сюда →",
        "ky": "Бул жерге жеткиликтүү турларды көрүү →",
        "tr": "Mevcut Turlarda Keşfet →"
    },
    "Close": {
        "ru": "Закрыть",
        "ky": "Жабуу",
        "tr": "Kapat"
    },
    "✨ Custom Itinerary Builder": {
        "ru": "✨ Конструктор индивидуального тура",
        "ky": "✨ Жеке маршрут конструктору",
        "tr": "✨ Özel Rota Oluşturucu"
    },
    "Build Your Dream Tour": {
        "ru": "Создайте тур своей мечты",
        "ky": "Кыялыңыздагы турду түзүңүз",
        "tr": "Hayalinizdeki Turu Oluşturun"
    },
    "Answer 8 simple questions to create your personalized journey. In under 2 minutes, get a tailored quote and instant itinerary consultation.": {
        "ru": "Ответьте на 8 простых вопросов, чтобы создать своё идеальное путешествие. Менее чем за 2 минуты вы получите индивидуальный расчёт и консультацию.",
        "ky": "Жеке саякатыңызды түзүү үчүн 8 жөнөкөй суроого жооп бериңиз. 2 мүнөттүн ичинде жеке баа сунушун жана маршрут боюнча кеңеш алыңыз.",
        "tr": "Kişiselleştirilmiş yolculuğunuzu oluşturmak için 8 basit soruyu yanıtlayın. 2 dakikadan kısa sürede özel fiyat teklifi ve rota danışmanlığı alın."
    },
    "Where would you like to travel?": {
        "ru": "Куда бы вы хотели отправиться?",
        "ky": "Кайсы өлкөгө саякаттагыңыз келет?",
        "tr": "Nereye seyahat etmek istersiniz?"
    },
    "Alpine lakes, Tian Shan peaks & yurt stays": {
        "ru": "Горные озёра, пики Тянь-Шаня и юрты",
        "ky": "Тоо көлдөрү, Тянь-Шань чокулары жана боз үйлөр",
        "tr": "Alp gölleri, Tanrı Dağları zirveleri & yurtlar"
    },
    "Charyn Canyon, Kaindy & Almaty mountains": {
        "ru": "Чарынский каньон, Каинды и горы Алматы",
        "ky": "Чарын каньону, Кайыңды жана Алматы тоолору",
        "tr": "Çarın Kanyonu, Kayındı & Almatı dağları"
    },
    "Samarkand, Bukhara & Silk Road heritage": {
        "ru": "Самарканд, Бухара и наследие Шёлкового пути",
        "ky": "Самарканд, Бухара жана Жибек жолунун мурасы",
        "tr": "Semerkant, Buhara & İpek Yolu mirası"
    },
    "Grand Silk Road": {
        "ru": "Большой Шёлковый путь",
        "ky": "Улуу Жибек жолу",
        "tr": "Büyük İpek Yolu"
    },
    "Combined journey (KG + KZ + UZ)": {
        "ru": "Комбинированный тур (КГ + КЗ + УЗ)",
        "ky": "Биргелешкен тур (КГ + КЗ + ӨЗ)",
        "tr": "Kombine yolculuk (KG + KZ + UZ)"
    },
    "What kind of travel format do you prefer?": {
        "ru": "Какой формат путешествия вы предпочитаете?",
        "ky": "Саякаттын кайсы форматын тандайсыз?",
        "tr": "Hangi seyahat formatını tercih edersiniz?"
    },
    "Private Tailor-Made Tour": {
        "ru": "Индивидуальный авторский тур",
        "ky": "Жеке автордук тур",
        "tr": "Kişiye Özel Tasarım Tur"
    },
    "100% flexibility with private 4x4 SUV and personal local guide": {
        "ru": "100% гибкость, личный внедорожник 4x4 и персональный местный гид",
        "ky": "100% ийкемдүүлүк, жеке 4x4 жол тандабас жана жеке гид",
        "tr": "Özel 4x4 SUV ve kişisel yerel rehber ile %100 esneklik"
    },
    "Small Group Adventure": {
        "ru": "Приключение в мини-группе",
        "ky": "Чакан топтогу саякат",
        "tr": "Küçük Grup Macerası"
    },
    "Join like-minded international travelers (8-14 guests)": {
        "ru": "Присоединяйтесь к дружной группе путешественников (8–14 человек)",
        "ky": "Пикирлеш эл аралык саякатчылар тобуна кошулуңуз (8–14 конок)",
        "tr": "Kafa dengi uluslararası gezginlere katılın (8-14 мисафир)"
    },
    "Family & Kids Friendly Trip": {
        "ru": "Семейный тур (с детьми)",
        "ky": "Үй-бүлөлүк жана балдар менен саякат",
        "tr": "Aile ve Çocuk Dostu Gezi"
    },
    "Comfortable pacing, gentle hikes, and safe family activities": {
        "ru": "Комфортный темп, лёгкие прогулки и безопасные семейные активности",
        "ky": "Ыңгайлуу темп, жеңил сейилдөөлөр жана коопсуз үй-бүлөлүк эс алуу",
        "tr": "Rahat tempo, hafif yürüyüşler ve güvenli aile aktiviteleri"
    },
    "Photography & Nature Expedition": {
        "ru": "Фотоэкспедиция и дикая природа",
        "ky": "Фотоэкспедиция жана жаратылыш",
        "tr": "Fotoğrafçılık ve Doğa Ekspedisyonu"
    },
    "Golden hours, drone-friendly viewpoints, and untamed spots": {
        "ru": "Рассветы и закаты, лучшие точки для дрона и нетронутые уголки природы",
        "ky": "Алтын сааттар, дрон тартууга ыңгайлуу панорамалар жана кол тийбеген табият",
        "tr": "Altın saatler, drone dostu seyir noktaları ve бакир doğa"
    },
    "How many days do you plan for your journey?": {
        "ru": "На сколько дней вы планируете поездку?",
        "ky": "Саякатыңызды канча күнгө пландап жатасыз?",
        "tr": "Yolculuğunuz için kaç gün planlıyorsunuz?"
    },
    "Express escape / weekend trip": {
        "ru": "Экспресс-выезд / тур выходного дня",
        "ky": "Экспресс-сапар / дем алыш туру",
        "tr": "Ekspres kaçamak / hafta sonu gezisi"
    },
    "Classic essential highlights": {
        "ru": "Классический маршрут по главным местам",
        "ky": "Негизги жерлер боюнча классикалык маршрут",
        "tr": "Klasik temel öne çıkanlar"
    },
    "8 – 12 Days": {
        "ru": "8 – 12 дней",
        "ky": "8 – 12 күн",
        "tr": "8 – 12 Gün"
    },
    "Comprehensive deep dive": {
        "ru": "Полное глубокое погружение в регион",
        "ky": "Аймак менен терең таанышуу",
        "tr": "Kapsamlı derinlemesine keşif"
    },
    "13+ Days": {
        "ru": "13+ дней",
        "ky": "13+ күн",
        "tr": "13+ Gün"
    },
    "Grand multi-country expedition": {
        "ru": "Большая экспедиция по нескольким странам",
        "ky": "Бир нече өлкө боюнча чоң экспедиция",
        "tr": "Büyük çok ülkeli ekspedisyon"
    },
    "When are you planning to visit?": {
        "ru": "Когда вы планируете приехать?",
        "ky": "Кайсы мезгилде келүүнү пландап жатасыз?",
        "tr": "Ne zaman ziyaret etmeyi planlıyorsunuz?"
    },
    "Spring (Apr – May)": {
        "ru": "Весна (Апр – Май)",
        "ky": "Жаз (Апр – Май)",
        "tr": "İlkbahar (Nis – May)"
    },
    "Wild blooming tulips & green valleys": {
        "ru": "Цветущие горные тюльпаны и зелёные долины",
        "ky": "Гүлдөгөн тоо жоогазындары жана жашыл өрөөндөр",
        "tr": "Çiçek açan yabani laleler & yeşil vadiler"
    },
    "Summer (Jun – Aug)": {
        "ru": "Лето (Июн – Авг)",
        "ky": "Жай (Июн – Авг)",
        "tr": "Yaz (Haz – Ağu)"
    },
    "High alpine passes, Son-Kul & warm lakes": {
        "ru": "Высокогорные перевалы, Сон-Куль и тёплые озёра",
        "ky": "Бийик тоо ашуулары, Соң-Көл жана жылуу көлдөр",
        "tr": "Yüksek alp geçitleri, Song-Kul & sıcak göller"
    },
    "Autumn (Sep – Oct)": {
        "ru": "Осень (Сен – Окт)",
        "ky": "Күз (Сен – Окт)",
        "tr": "Sonbahar (Eyl – Eki)"
    },
    "Golden foliage, pleasant weather & harvest": {
        "ru": "Золотая осень, мягкая погода и сезон урожая",
        "ky": "Алтын күз, жагымдуу аба ырайы жана түшүм маалы",
        "tr": "Altın yapraklar, ılıman hava & hasat mevsimi"
    },
    "Winter (Nov – Mar)": {
        "ru": "Зима (Ноя – Мар)",
        "ky": "Кыш (Ноя – Мар)",
        "tr": "Kış (Kas – Mar)"
    },
    "Ski resort Karakol, hot springs & ice lakes": {
        "ru": "Горнолыжный Каракол, горячие источники и зимние озёра",
        "ky": "Каракол лыжа базасы, ысык булактар жана муз көлдөр",
        "tr": "Karakol kayak merkezi, kaplıcalar & buz gölleri"
    },
    "Question 5 (Multiple Choices)": {
        "ru": "Вопрос 5 (Можно выбрать несколько)",
        "ky": "5-суроо (Бир нечесин тандоого болот)",
        "tr": "Soru 5 (Çoklu Seçim)"
    },
    "What activities excite you most?": {
        "ru": "Какие активности нравятся вам больше всего?",
        "ky": "Кайсы активдүүлүктөр сизге көбүрөөк жагат?",
        "tr": "Hangi aktiviteler sizi en çok heyecanlandırıyor?"
    },
    "Alpine Trekking": {
        "ru": "Горный треккинг",
        "ky": "Тоодо жөө жүрүш (Треккинг)",
        "tr": "Alp Doğa Yürüyüşü"
    },
    "Scenic trails & gorges": {
        "ru": "Живописные тропы и ущелья",
        "ky": "Кооз чыйырлар жана капчыгайлар",
        "tr": "Manzaralı patikalar & vadiler"
    },
    "Horseback Riding": {
        "ru": "Конные прогулки",
        "ky": "Ат минүү",
        "tr": "At Binme"
    },
    "Across high-altitude pastures": {
        "ru": "По высокогорным джайлоо",
        "ky": "Бийик тоолуу жайлоолордо",
        "tr": "Yüksek irtifa yaylalarında"
    },
    "Nomadic Yurt Stay": {
        "ru": "Ночёвка в кочевых юртах",
        "ky": "Көчмөн боз үйдө түнөө",
        "tr": "Göçebe Yurt Konaklaması"
    },
    "Authentic hospitality & fires": {
        "ru": "Настоящее гостеприимство и костры под звёздами",
        "ky": "Нукура меймандостук жана от жагуу",
        "tr": "Otantik misafirperverlik & kamp ateşi"
    },
    "UNESCO madrasahs & mosques": {
        "ru": "Медресе и мечети ЮНЕСКО",
        "ky": "ЮНЕСКО медреселери жана мечиттери",
        "tr": "UNESCO medreseleri & camileri"
    },
    "Nomad Gastronomy": {
        "ru": "Кочевая гастрономия",
        "ky": "Көчмөндөр ашканасы",
        "tr": "Göçebe Gastronomisi"
    },
    "Beshbarmak, plov & masterclasses": {
        "ru": "Бешбармак, плов и кулинарные мастер-классы",
        "ky": "Бешбармак, палоо жана мастер-класстар",
        "tr": "Beşbarmak, pilav & yemek atölyeleri"
    },
    "4x4 Off-Road Safari": {
        "ru": "Джип-сафари 4x4",
        "ky": "4x4 жол тандабас сафариси",
        "tr": "4x4 Off-Road Safari"
    },
    "Expeditions to remote mountain lakes": {
        "ru": "Экспедиции к труднодоступным горным озёрам",
        "ky": "Алыскы тоо көлдөрүнө экспедициялар",
        "tr": "Uzak dağ göllerine ekspedisyonlar"
    },
    "Who is traveling with you?": {
        "ru": "Кто путешествует вместе с вами?",
        "ky": "Сиз менен бирге ким саякаттайт?",
        "tr": "Sizinle kim seyahat ediyor?"
    },
    "Solo Traveler": {
        "ru": "Один путешественник",
        "ky": "Жалгыз саякатчы",
        "tr": "Yalnız Gezgin"
    },
    "Just me": {
        "ru": "Только я",
        "ky": "Мен гана",
        "tr": "Sadece ben"
    },
    "Couple / Two Friends": {
        "ru": "Пара / Два друга",
        "ky": "Түгөйлөр / Эки дос",
        "tr": "Çift / İki Arkadaş"
    },
    "2 travelers": {
        "ru": "2 человека",
        "ky": "2 саякатчы",
        "tr": "2 gezgin"
    },
    "Family / Friends (3–5)": {
        "ru": "Семья / Друзья (3–5 чел.)",
        "ky": "Үй-бүлө / Достор (3–5 адам)",
        "tr": "Aile / Arkadaşlar (3–5)"
    },
    "3 to 5 travelers": {
        "ru": "от 3 до 5 человек",
        "ky": "3төн 5ке чейин саякатчы",
        "tr": "3 ila 5 gezgin"
    },
    "Large Group (6+)": {
        "ru": "Большая группа (6+ чел.)",
        "ky": "Чоң топ (6+ адам)",
        "tr": "Büyük Grup (6+)"
    },
    "6 or more travelers": {
        "ru": "6 и более человек",
        "ky": "6 же андан көп саякатчы",
        "tr": "6 veya daha fazla gezgin"
    },
    "What level of comfort do you prefer?": {
        "ru": "Какой уровень комфорта вы предпочитаете?",
        "ky": "Ыңгайлуулуктун кайсы деңгээлин тандайсыз?",
        "tr": "Hangi konfor seviyesini tercih edersiniz?"
    },
    "Authentic Nomadic Experience": {
        "ru": "Аутентичный кочевой опыт",
        "ky": "Нукура көчмөн тажрыйбасы",
        "tr": "Otantik Göçebe Deneyimi"
    },
    "Traditional yurt camps, eco-lodges, and family guesthouses": {
        "ru": "Традиционные юрточные лагеря, эко-лоджи и семейные гостевые дома",
        "ky": "Салттуу боз үй лагерлери, эко-лодждор жана үй-бүлөлүк конок үйлөрү",
        "tr": "Geleneksel yurt kampları, eko-localar ve aile konukevleri"
    },
    "Balanced Comfort (Most Popular)": {
        "ru": "Оптимальный комфорт (Самый популярный)",
        "ky": "Балансталган ыңгайлуулук (Эң популярдуу)",
        "tr": "Dengeli Konfor (En Popüler)"
    },
    "Quality 3★-4★ hotels in cities & upgraded private yurts with heating": {
        "ru": "Качественные отели 3★–4★ в городах и улучшенные тёплые юрты с удобствами",
        "ky": "Шаарларда сапаттуу 3★–4★ мейманканалар жана жылытуучу жеке боз үйлөр",
        "tr": "Şehirlerde kaliteli 3★-4★ oteller & ısıtmalı özel konforlu yurtlar"
    },
    "Luxury & Boutique": {
        "ru": "Люкс и бутик-отели",
        "ky": "Люкс жана бутик-мейманканалар",
        "tr": "Lüks & Butik"
    },
    "Handpicked 4★-5★ boutique hotels, luxury glamping & VIP transport": {
        "ru": "Избранные бутик-отели 4★–5★, люкс-глэмпинги и VIP-транспорт",
        "ky": "Тандалган 4★–5★ бутик-мейманканалар, люкс глэмпинг жана VIP унаа",
        "tr": "Özenle seçilmiş 4★-5★ butik oteller, lüks glamping & VIP ulaşım"
    },
    "Final Step": {
        "ru": "Финальный шаг",
        "ky": "Акыркы кадам",
        "tr": "Son Adım"
    },
    "Your Custom Itinerary Summary": {
        "ru": "Сводка вашего индивидуального маршрута",
        "ky": "Сиздин жеке маршрутуңуздун жыйынтыгы",
        "tr": "Özel Rota Özetiniz"
    },
    "Selected Travel Preferences:": {
        "ru": "Выбранные параметры поездки:",
        "ky": "Тандалган саякат параметрлери:",
        "tr": "Seçilen Seyahat Tercihleri:"
    },
    "Country of Residence": {
        "ru": "Страна проживания",
        "ky": "Жашаган өлкөңүз",
        "tr": "İkamet Ettiğiniz Ülke"
    },
    "Special Requests or Dietary Requirements (Optional)": {
        "ru": "Особые пожелания или диетические требования (необязательно)",
        "ky": "Өзгөчө каалоолор же тамактануу талаптары (милдеттүү эмес)",
        "tr": "Özel İstekler veya Diyet Gereksinimleri (İsteğe Bağlı)"
    },
    "Send Itinerary via WhatsApp (Instant Reply)": {
        "ru": "Отправить маршрут в WhatsApp (Мгновенный ответ)",
        "ky": "Маршрутту WhatsApp аркылуу жөнөтүү (Ыкчам жооп)",
        "tr": "Rotayı WhatsApp ile Gönder (Anında Yanıt)"
    },
    "✉️ Submit Itinerary Request via Email": {
        "ru": "✉️ Отправить запрос на расчёт по Email",
        "ky": "✉️ Маршрут билдирмесин Email аркылуу жөнөтүү",
        "tr": "✉️ Rota Talebini E-posta ile Gönder"
    },
    "Thank You! Your Request Has Been Received": {
        "ru": "Спасибо! Ваша заявка успешно получена",
        "ky": "Рахмат! Сиздин билдирмеңиз кабыл алынды",
        "tr": "Teşekkürler! Talebiniz Alındı"
    },
    "Our travel specialist will contact you within 2 hours with a bespoke itinerary and transparent pricing. You can also message us directly on WhatsApp anytime!": {
        "ru": "Наш специалист свяжется с вами в течение 2 часов с персональной программой и точным расчётом. Вы также можете написать нам в WhatsApp в любое время!",
        "ky": "Биздин адис 2 сааттын ичинде жеке маршрут жана ачык баа сунушу менен сизге байланышат. Ошондой эле каалаган убакта WhatsApp аркылуу жазсаңыз болот!",
        "tr": "Seyahat uzmanımız 2 saat içinde size özel rota ve şeffaf fiyatlandırma ile dönüş yapacaktır. Bize istediğiniz zaman WhatsApp'tan da yazabilirsiniz!"
    },
    "Next Step": {
        "ru": "Далее",
        "ky": "Кийинки кадам",
        "tr": "Sonraki Adım"
    },
    "Our Commitment": {
        "ru": "Наши гарантии",
        "ky": "Биздин милдеттенме",
        "tr": "Taahhüdümüz"
    },
    "Why Plan With Elaman Travel?": {
        "ru": "Почему планируют с Elaman Travel?",
        "ky": "Эмне үчүн Elaman Travel менен пландашат?",
        "tr": "Neden Elaman Travel ile Planlamalısınız?"
    },
    "We are local Kyrgyz adventurers who design authentic, safe, and truly unforgettable journeys.": {
        "ru": "Мы — команда местных экспертов из Кыргызстана, создающая аутентичные, безопасные и по-настоящему незабываемые путешествия.",
        "ky": "Биз нукура, коопсуз жана чындап унутулгус саякаттарды түзгөн жергиликтүү кыргызстандык саякат эксперттерибиз.",
        "tr": "Otantik, güvenli ve gerçekten unutulmaz yolculuklar tasarlayan yerel Kırgız maceracılarız."
    },
    "100% Tailored Routes": {
        "ru": "100% индивидуальные маршруты",
        "ky": "100% жекече түзүлгөн маршруттар",
        "tr": "%100 Kişiye Özel Rotalar"
    },
    "Every detail is shaped around your interests, timeline, fitness level, and accommodation preferences.": {
        "ru": "Каждая деталь создаётся под ваши интересы, даты, физическую подготовку и пожелания к проживанию.",
        "ky": "Ар бир деталь сиздин кызыкчылыгыңызга, убактыңызга, даярдыгыңызга жана жатакана тандооңузга жараша түзүлөт.",
        "tr": "Her detay ilgi alanlarınıza, takviminize, kondisyon seviyenize ve konaklama tercihlerinize göre şekillendirilir."
    },
    "Our guides are fluent in English, deeply knowledgeable about nomad lore, flora, history, and mountain safety.": {
        "ru": "Наши гиды свободно владеют языками, глубоко знают кочевые традиции, историю, природу и правила горной безопасности.",
        "ky": "Биздин гиддер чет тилдерде эркин сүйлөйт жана көчмөн салттарын, тарыхты, табиятты жана тоо коопсуздугун терең билишет.",
        "tr": "Rehberlerimiz yabancı dillerde akıcıdır; göçebe kültürü, flora, tarih ve dağ güvenliği konusunda derin bilgiye sahiptir."
    },
    "Reliable 4x4 Transport": {
        "ru": "Надёжный транспорт 4x4",
        "ky": "Ишенимдүү 4x4 унаалар",
        "tr": "Güvenilir 4x4 Ulaşım"
    },
    "Comfortable Toyota Land Cruiser and Lexus SUVs equipped for high-altitude passes, rough gorges, and safety.": {
        "ru": "Комфортные внедорожники Toyota Land Cruiser и Lexus, подготовленные для высокогорных перевалов и бездорожья.",
        "ky": "Бийик тоо ашууларына, татаал капчыгайларга жана коопсуздукка ылайыкталган ыңгайлуу Toyota Land Cruiser жана Lexus унаалары.",
        "tr": "Yüksek irtifa geçitleri, engebeli vadiler ve güvenlik için donatılmış konforlu Toyota Land Cruiser ve Lexus SUV'lar."
    },
    "24/7 Dedicated Support": {
        "ru": "Персональная поддержка 24/7",
        "ky": "24/7 Жеке колдоо",
        "tr": "7/24 Özel Destek"
    },
    "From your very first inquiry until you board your flight home, our Bishkek team is on WhatsApp 24/7.": {
        "ru": "От вашей первой заявки до посадки на обратный рейс наша команда в Бишкеке на связи в WhatsApp 24/7.",
        "ky": "Алгачкы билдирмеңизден баштап үйүңүзгө учуп кеткенге чейин биздин Бишкектеги команда WhatsApp'та 24/7 байланышта.",
        "tr": "İlk talebinizden dönüş uçağınıza binene kadar Bişkek ekibimiz WhatsApp'ta 7/24 yanınızdadır."
    },
    "Speak directly with our local Central Asia expedition leaders. We help with custom itineraries, dates, visas, packing checklists, and bespoke small group requests.": {
        "ru": "Пообщайтесь напрямую с нашими руководителями экспедиций. Поможем с индивидуальным маршрутом, датами, визами и списком вещей.",
        "ky": "Биздин Борбордук Азия боюнча экспедиция жетекчилери менен түз сүйлөшүңүз. Жеке маршрут, даталар, виза жана даярдык тизмеси боюнча жардам беребиз.",
        "tr": "Yerel Orta Asya sefer liderlerimizle doğrudan konuşun. Özel rotalar, tarihler, vizeler ve hazırlık listeleri konusunda yardımcı oluyoruz."
    },
    "Request a Free Consultation": {
        "ru": "Запросить бесплатную консультацию",
        "ky": "Акысыз консультация суроо",
        "tr": "Ücretsiz Danışmanlık İste"
    },
    "Submit your inquiry and our trip coordinator will contact you with answers within 15 minutes.": {
        "ru": "Оставьте заявку, и наш координатор свяжется с вами в течение 15 минут и ответит на все вопросы.",
        "ky": "Билдирме калтырыңыз, биздин координатор 15 мүнөттүн ичинде сиз менен байланышып, бардык суроолорго жооп берет.",
        "tr": "Talebinizi gönderin, seyahat koordinatörümüz 15 dakika içinde yanıtlarla sizinle iletişime geçsin."
    },
    "Questions or Travel Dates": {
        "ru": "Вопросы или планируемые даты",
        "ky": "Суроолор же саякат даталары",
        "tr": "Sorular veya Seyahat Tarihleri"
    },
    "100% Free consultation · No spam · Instant reply on WhatsApp": {
        "ru": "100% бесплатная консультация · Без спама · Быстрый ответ в WhatsApp",
        "ky": "100% акысыз консультация · Спам жок · WhatsApp'та ыкчам жооп",
        "tr": "%100 Ücretsiz danışmanlık · Spam yok · WhatsApp'tan anında yanıt"
    },
    "Tour Details": {
        "ru": "Детали тура",
        "ky": "Турдун деталдары",
        "tr": "Tur Detayları"
    },
    "🔥 SPECIAL OFFER": {
        "en": "🔥 Special offer",
        "ru": "🔥 Спецпредложение",
        "ky": "🔥 Атайын сунуш",
        "tr": "🔥 Özel fırsat"
    },
    "🔥 Special offer": {
        "en": "🔥 Special offer",
        "ru": "🔥 Спецпредложение",
        "ky": "🔥 Атайын сунуш",
        "tr": "🔥 Özel fırsat"
    },
    "Active promotion! Save": {
        "ru": "Акция действует! Экономия",
        "ky": "Акция жүрүүдө! Үнөмдөө:",
        "tr": "Aktif kampanya! Tasarrufunuz:"
    },
    "per person.": {
        "ru": "на человека.",
        "ky": "адам башына.",
        "tr": "kişi başı."
    },
    "Loading Tour...": {
        "ru": "Загрузка тура...",
        "ky": "Тур жүктөлүүдө...",
        "tr": "Tur Yükleniyor..."
    },
    "WhatsApp Chat": {
        "ru": "Чат в WhatsApp",
        "ky": "WhatsApp чат",
        "tr": "WhatsApp Sohbeti"
    },
    "Warm / Summer": {
        "ru": "Тёплый / Лето",
        "ky": "Жылуу / Жай",
        "tr": "Sıcak / Yaz"
    },
    "Welcome to the Tour!": {
        "ru": "Добро пожаловать в тур!",
        "ky": "Турга кош келиңиз!",
        "tr": "Tura Hoş Geldiniz!"
    },
    "Loading detailed overview...": {
        "ru": "Загрузка подробного описания...",
        "ky": "Толук маалымат жүктөлүүдө...",
        "tr": "Detaylı özet yükleniyor..."
    },
    "May – Oct": {
        "ru": "Май – Окт",
        "ky": "Май – Окт",
        "tr": "May – Eki"
    },
    "Click on each day to reveal the full plan, activities, and photos.": {
        "ru": "Нажмите на любой день, чтобы открыть подробный план, активности и фотографии.",
        "ky": "Толук планды, активдүүлүктөрдү жана сүрөттөрдү көрүү үчүн ар бир күндү басыңыз.",
        "tr": "Tam planı, aktiviteleri ve fotoğrafları görmek için her güne tıklayın."
    },
    "Explore More": {
        "ru": "Смотреть ещё",
        "ky": "Дагы көрүү",
        "tr": "Daha Fazla Keşfet"
    },
    "You May Also Like": {
        "ru": "Вам также может понравиться",
        "ky": "Сизге дагы жагышы мүмкүн",
        "tr": "Bunlar da Hoşunuza Gidebilir"
    },
    "Discover other available tours from our catalogue.": {
        "ru": "Откройте другие доступные туры из нашего каталога.",
        "ky": "Биздин каталогдон башка жеткиликтүү турларды көрүңүз.",
        "tr": "Kataloğumuzdaki diğer mevcut turları keşfedin."
    },
    "Loading tours…": {
        "ru": "Загрузка туров…",
        "ky": "Турлар жүктөлүүдө…",
        "tr": "Turlar yükleniyor…"
    },
    "Roadmap": {
        "ru": "Карта маршрута",
        "ky": "Жол картасы",
        "tr": "Yol Haritası"
    },
    "Tour Route": {
        "ru": "Маршрут тура",
        "ky": "Турдун маршруту",
        "tr": "Tur Rotası"
    },
    "Interactive expedition roadmap & journey milestones": {
        "ru": "Интерактивная карта экспедиции и ключевые точки маршрута",
        "ky": "Интерактивдүү экспедиция картасы жана маршруттун негизги чекиттери",
        "tr": "İnteraktif sefer yol haritası ve yolculuk durakları"
    },
    "Price from": {
        "ru": "Цена от",
        "ky": "Баштапкы баасы",
        "tr": "Başlangıç fiyatı"
    },
    "Regular price:": {
        "ru": "Обычная цена:",
        "ky": "Кадимки баасы:",
        "tr": "Normal fiyat:"
    },
    "🎉 You save": {
        "ru": "🎉 Вы экономите",
        "ky": "🎉 Сиз үнөмдөйсүз:",
        "tr": "🎉 Kazancınız:"
    },
    "per person / all inclusive": {
        "ru": "за человека / всё включено",
        "ky": "адам башына / баары кошулган",
        "tr": "kişi başı / her şey dahil"
    },
    "Included in Price": {
        "ru": "Включено в стоимость",
        "ky": "Баага кирет",
        "tr": "Fiyata Dahil"
    },
    "Add-Ons": {
        "ru": "Опции",
        "ky": "Кошумчалар",
        "tr": "Ekstralar"
    },
    "Extra Services": {
        "ru": "Дополнительные услуги",
        "ky": "Кошумча кызматтар",
        "tr": "Ekstra Hizmetler"
    },
    "Review features before checkout or add them directly to your booking": {
        "ru": "Ознакомьтесь с дополнительными опциями или добавьте их прямо к бронированию",
        "ky": "Брондоодон мурун кошумча кызматтар менен таанышып, буйрутмаңызга түз кошуп алыңыз",
        "tr": "Rezervasyon öncesinde ek hizmetleri inceleyin veya doğrudan rezervasyonunuza ekleyin"
    },
    "Need to Know": {
        "ru": "Важная информация",
        "ky": "Билип алуу маанилүү",
        "tr": "Bilmeniz Gerekenler"
    },
    "What is included in the package price?": {
        "ru": "Что входит в стоимость пакетного тура?",
        "ky": "Пакеттик турдун баасына эмнелер кирет?",
        "tr": "Paket fiyatına neler dahildir?"
    },
    "The price includes: comfortable 4x4 or Mercedes Sprinter transport, professional English-speaking guide, accommodation in boutique hotels/traditional heated yurts, meals (3 times daily), park entry permits, and drinking water.": {
        "ru": "В стоимость включено: комфортный транспорт 4x4 или Mercedes Sprinter, профессиональный гид, проживание в бутик-отелях и отапливаемых юртах, 3-разовое питание, билеты в нацпарки и питьевая вода.",
        "ky": "Баага төмөнкүлөр кирет: ыңгайлуу 4x4 же Mercedes Sprinter унаасы, кесипкөй гид, бутик-мейманканаларда жана жылуу боз үйлөрдө жашоо, күнүнө 3 маал тамактануу, парктарга кирүү билеттери жана таза суу.",
        "tr": "Fiyata dahil olanlar: konforlu 4x4 veya Mercedes Sprinter ulaşım, profesyonel rehber, butik otellerde/ısıtmalı geleneksel yurtlarda konaklama, günde 3 öğün yemek, milli park giriş izinleri ve içme suyu."
    },
    "When is the best season for this tour?": {
        "ru": "Какой сезон лучше всего подходит для этого тура?",
        "ky": "Бул тур үчүн эң ыңгайлуу мезгил кайсы?",
        "tr": "Bu tur için en iyi sezon ne zamandır?"
    },
    "The optimal season runs from May through late September. Summer months (June to August) offer the warmest swimming temperatures in lakes and ideal weather for high-altitude passes.": {
        "ru": "Оптимальный сезон длится с мая по конец сентября. Летние месяцы (июнь–август) дарят самую тёплую воду в озёрах и идеальную погоду на высокогорных перевалах.",
        "ky": "Эң ыңгайлуу сезон май айынан сентябрдын аягына чейин созулат. Жай айлары (июнь–август) көлгө түшүүгө жана бийик тоо ашууларына чыгууга мыкты аба ырайын тартуулайт.",
        "tr": "En uygun сезон Mayıs'tan Eylül sonuna kadar sürer. Yaz ayları (Haziran-Ağustos) göllerde yüzmek için en sıcak suları ve yüksek geçitler için ideal havayı sunar."
    },
    "Can I join with children or as a solo traveler?": {
        "ru": "Можно ли поехать с детьми или одному (соло)?",
        "ky": "Балдар менен же жалгыз саякатчы катары кошулсам болобу?",
        "tr": "Çocuklarla veya yalnız gezgin olarak katılabilir miyim?"
    },
    "Yes! Solo travelers are warmly welcomed and paired with fellow adventurers or provided a private room/yurt. Most itineraries are suitable for children aged 6 and older.": {
        "ru": "Да! Мы с радостью принимаем соло-путешественников (с подселением того же пола или отдельным размещением). Большинство маршрутов отлично подходят для детей от 6 лет.",
        "ky": "Ооба! Жалгыз саякатчыларды жылуу тосуп алабыз (башка саякатчылар менен же өзүнчө бөлмө/боз үй берилет). Маршруттардын көбү 6 жаштан жогорку балдар үчүн ылайыктуу.",
        "tr": "Evet! Yalnız gezginleri memnuniyetle karşılıyoruz; grup arkadaşlarıyla eşleştirilir veya özel oda/yurt sağlanır. Rotaların çoğu 6 yaş ve üzeri çocuklar için uygundur."
    },
    "How does booking and payment work?": {
        "ru": "Как происходит бронирование и оплата?",
        "ky": "Брондоо жана төлөө кантип жүргүзүлөт?",
        "tr": "Rezervasyon ve ödeme nasıl çalışır?"
    },
    "You can reserve with a 20% advance deposit via credit card, wire transfer, or cash upon arrival. The remaining balance is paid before the tour starts. Free cancellation is available up to 14 days before departure.": {
        "ru": "Забронировать место можно с предоплатой 20% картой или переводом. Остаток оплачивается перед началом тура. Бесплатная отмена возможна за 14 дней до выезда.",
        "ky": "Орунду банк картасы же которуу аркылуу 20% алдын ала төлөм менен брондой аласыз. Калган сумма тур башталар алдында төлөнөт. Чыгууга 14 күн калганга чейин акысыз жокко чыгарууга болот.",
        "tr": "Kredi kartı veya havale ile %20 ön kapora ödeyerek резерваasyon yapabilirsiniz. Kalan bakiye tur başlamadan önce ödenir. Hareket tarihinden 14 gün öncesine kadar ücretsiz iptal mümkündür."
    },
    "Ready to Book this Tour?": {
        "ru": "Готовы забронировать этот тур?",
        "ky": "Бул турду брондоого даярсызбы?",
        "tr": "Bu Turu Rezerve Etmeye Hazır mısınız?"
    },
    "Submit your details below or chat with our team directly on WhatsApp for an immediate response.": {
        "ru": "Оставьте заявку ниже или напишите нашей команде напрямую в WhatsApp для мгновенного ответа.",
        "ky": "Төмөнкү форманы толтуруңуз же дароо жооп алуу үчүн WhatsApp аркылуу биздин командага жазыңыз.",
        "tr": "Bilgilerinizi aşağıdan gönderin veya anında yanıt için WhatsApp üzerinden ekibimizle doğrudan sohbet edin."
    },
    "Chat on WhatsApp (+996 700 123 456)": {
        "ru": "Написать в WhatsApp (+996 700 123 456)",
        "ky": "WhatsApp аркылуу жазуу (+996 700 123 456)",
        "tr": "WhatsApp'tan Yazın (+996 700 123 456)"
    },
    "✓ Thank you! Your request has been sent. We will get back to you within 15 minutes.": {
        "ru": "✓ Спасибо! Ваша заявка отправлена. Мы свяжемся с вами в течение 15 минут.",
        "ky": "✓ Рахмат! Билдирмеңиз жөнөтүлдү. Биз 15 мүнөттүн ичинде сиз менен байланышабыз.",
        "tr": "✓ Teşekkürler! Talebiniz gönderildi. 15 dakika içinde size dönüş yapacağız."
    },
    "All Group Tours": {
        "ru": "Все групповые туры",
        "ky": "Бардык тайпалык турлар",
        "tr": "Tüm Grup Turları"
    },
    "Book Group Tour:": {
        "ru": "Бронирование группового тура:",
        "ky": "Топтук турду брондоо:",
        "tr": "Grup Turu Rezervasyonu:"
    },
    "\"Oriental bazaars of Uzbekistan\"": {
        "ru": "«Восточные базары Узбекистана»",
        "ky": "«Өзбекстандын чыгыш базарлары»",
        "tr": "\"Özbekistan'ın Şark Pazarları\""
    },
    "After receiving your request, we will contact you to confirm the details. Your spot will be confirmed after a 30% deposit is made.": {
        "ru": "После получения заявки мы свяжемся с вами для уточнения деталей. Место закрепляется после внесения 30% предоплаты.",
        "ky": "Билдирмеңизди алгандан кийин деталдарды тактоо үчүн сиз менен байланышабыз. 30% алдын ала төлөмдөн кийин ордуңуз тастыкталат.",
        "tr": "Talebinizi aldıktan sonra detayları onaylamak için sizinle iletişime geçeceğiz. %30 kapora ödendiğinde yeriniz kesinleşir."
    },
    "Tour date": {
        "ru": "Дата тура",
        "ky": "Турдун датасы",
        "tr": "Tur tarihi"
    },
    "Select tour dates": {
        "ru": "Выберите даты тура",
        "ky": "Турдун даталарын тандаңыз",
        "tr": "Tur tarihlerini seçin"
    },
    "Adults": {
        "ru": "Взрослые",
        "ky": "Чоңдор",
        "tr": "Yetişkinler"
    },
    "Children": {
        "ru": "Дети",
        "ky": "Балдар",
        "tr": "Çocuklar"
    },
    "Phone number": {
        "ru": "Номер телефона",
        "ky": "Телефон номери",
        "tr": "Telefon numarası"
    },
    "Additional services": {
        "ru": "Дополнительные услуги",
        "ky": "Кошумча кызматтар",
        "tr": "Ek hizmetler"
    },
    "Before selecting additional services, please review their features in the Extra Services section on the tour page.": {
        "ru": "Перед выбором дополнительных услуг ознакомьтесь с их описанием в разделе «Дополнительные услуги» на странице тура.",
        "ky": "Кошумча кызматтарды тандоодон мурун тур баракчасындагы «Кошумча кызматтар» бөлүмүнөн алардын шарттары менен таанышып чыгыңыз.",
        "tr": "Ek hizmetleri seçmeden önce lütfen tur sayfasındaki Ekstra Hizmetler bölümünden özelliklerini inceleyin."
    },
    "Any questions or comments?": {
        "ru": "Вопросы или комментарии?",
        "ky": "Суроолор же комментарийлер барбы?",
        "tr": "Sorularınız veya yorumlarınız var mı?"
    },
    "Estimated Total": {
        "ru": "Итого к оплате",
        "ky": "Болжолдуу жалпы сумма",
        "tr": "Tahmini Toplam"
    },
    "Booking Request Received!": {
        "ru": "Заявка на бронирование принята!",
        "ky": "Брондоо билдирмеси кабыл алынды!",
        "tr": "Rezervasyon Talebi Alındı!"
    },
    "Thank you! Our tour coordinator will contact you shortly to confirm your departure dates and process the 30% reservation deposit.": {
        "ru": "Спасибо! Наш координатор скоро свяжется с вами для подтверждения дат выезда и оформления 30% депозита.",
        "ky": "Рахмат! Биздин координатор чыгуу даталарын тастыктоо жана 30% депозитти рacмийлештирүү үчүн жакын арада сиз менен байланышат.",
        "tr": "Teşekkürler! Tur koordinatörümüz hareket tarihlerinizi onaylamak ve %30 kapora işlemini tamamlamak için kısa süre içinde sizinle iletişime geçecektir."
    },
    "Confirm on WhatsApp Instantly": {
        "ru": "Подтвердить сразу в WhatsApp",
        "ky": "WhatsApp аркылуу дароо тастыктоо",
        "tr": "WhatsApp'ta Anında Onayla"
    },
    "Done": {
        "ru": "Готово",
        "ky": "Даяр",
        "tr": "Tamam"
    },
    "260 km from Bishkek (3.5 – 4 hours drive)": {
        "ru": "260 км от Бишкека (3,5 – 4 часа в пути)",
        "ky": "Бишкектен 260 км (3,5 – 4 сааттык жол)",
        "tr": "Bişkek'ten 260 km (3,5 – 4 saat sürüş)"
    },
    "June – September (Beach & Swimming) · Year-round for scenery": {
        "ru": "Июнь – Сентябрь (пляж и купание) · Круглый год (пейзажи)",
        "ky": "Июнь – Сентябрь (пляж жана сууга түшүү) · Жыл бою (жаратылыш)",
        "tr": "Haziran – Eylül (Plaj & Yüzme) · Manzara için yıl boyu"
    },
    "360 km from Bishkek via Kalmak-Ashuu pass": {
        "ru": "360 км от Бишкека через перевал Калмак-Ашуу",
        "ky": "Калмак-Ашуу ашуусу аркылуу Бишкектен 360 км",
        "tr": "Kalmak-Aşuu geçidi üzerinden Bişkek'ten 360 km"
    },
    "June – September (Jailoo summer pastures open)": {
        "ru": "Июнь – Сентябрь (сезон летних пастбищ джайлоо)",
        "ky": "Июнь – Сентябрь (жайкы жайлоо сезону)",
        "tr": "Haziran – Eylül (Yaz yaylaları açık)"
    },
    "40 km south of central Bishkek": {
        "ru": "40 км к югу от центра Бишкека",
        "ky": "Бишкектин борборунан түштүктү карай 40 км",
        "tr": "Bişkek merkezinin 40 km güneyi"
    },
    "Year-round (Summer for trekking, winter for snowy valleys)": {
        "ru": "Круглый год (летом — треккинг, зимой — заснеженные ущелья)",
        "ky": "Жыл бою (жайында — треккинг, кышында — карлуу капчыгай)",
        "tr": "Yıl boyu (Yazın yürüyüş, kışın karlı vadiler)"
    },
    "Jalal-Abad Region (Chatkal Range)": {
        "ru": "Джалал-Абадская обл. (Чаткальский хребет)",
        "ky": "Жалал-Абад облусу (Чаткал тоо кыркасы)",
        "tr": "Celal-Abad Bölgesi (Çatkal Sıradağları)"
    },
    "500 km from Bishkek / 300 km from Osh": {
        "ru": "500 км от Бишкека / 300 км от Оша",
        "ky": "Бишкектен 500 км / Оштон 300 км",
        "tr": "Bişkek'ten 500 km / Oş'tan 300 km"
    },
    "May – October (Spring blooms & autumn golden walnut forests)": {
        "ru": "Май – Октябрь (весеннее цветение и золотая осень в ореховых лесах)",
        "ky": "Май – Октябрь (жазгы гүлдөө жана алтын күздөгү жаңгак токою)",
        "tr": "Mayıs – Ekim (Bahar çiçekleri ve sonbaharda altın ceviz ormanları)"
    },
    "310 km from Bishkek, near Tosor village": {
        "ru": "310 км от Бишкека, близ села Тосор",
        "ky": "Бишкектен 310 км, Тосор айылына жакын",
        "tr": "Bişkek'ten 310 km, Tosor köyü yakını"
    },
    "Year-round (Golden hour sunset delivers mind-blowing red glows)": {
        "ru": "Круглый год (на закате скалы сияют огненно-красным цветом)",
        "ky": "Жыл бою (күн батканда аскалар укмуштуудай кызыл түскө боёлот)",
        "tr": "Yıl boyu (Gün batımında büyüleyici kızıl parıltılar)"
    },
    "215 km east of Almaty (approx 3 hours)": {
        "ru": "215 км к востоку от Алматы (около 3 часов)",
        "ky": "Алматыдан чыгышты карай 215 км (болжол менен 3 саат)",
        "tr": "Almatı'nın 215 km doğusu (yaklaşık 3 saat)"
    },
    "March – May / September – November (Pleasant desert temperatures)": {
        "ru": "Март – Май / Сентябрь – Ноябрь (комфортная температура)",
        "ky": "Март – Май / Сентябрь – Ноябрь (жагымдуу жылуу аба ырайы)",
        "tr": "Mart – Mayıs / Eylül – Kasım (Keyifli ılıman hava)"
    },
    "Central Samarkand": {
        "ru": "Центр Самарканда",
        "ky": "Самарканддын борбору",
        "tr": "Semerkant Merkezi"
    },
    "March – June / September – November": {
        "ru": "Март – Июнь / Сентябрь – Ноябрь",
        "ky": "Март – Июнь / Сентябрь – Ноябрь",
        "tr": "Mart – Haziran / Eylül – Kasım"
    },
    "280 km east of Almaty near Saty village": {
        "ru": "280 км к востоку от Алматы, близ села Саты",
        "ky": "Алматыдан чыгышты карай 280 км, Саты айылына жакын",
        "tr": "Almatı'nın 280 km doğusu, Satı köyü yakını"
    },
    "Central Bukhara": {
        "ru": "Центр Бухары",
        "ky": "Бухаранын борбору",
        "tr": "Buhara Merkezi"
    },
    "March – May / September – November": {
        "ru": "Март – Май / Сентябрь – Ноябрь",
        "ky": "Март – Май / Сентябрь – Ноябрь",
        "tr": "Mart – Mayıs / Eylül – Kasım"
    },
    "25 km south of Karakol / 400 km from Bishkek": {
        "ru": "25 км к югу от Каракола / 400 км от Бишкека",
        "ky": "Караколдон 25 км түштүктө / Бишкектен 400 км",
        "tr": "Karakol'un 25 km güneyi / Bişkek'ten 400 km"
    },
    "550 km from Bishkek near the border zone": {
        "ru": "550 км от Бишкека, приграничная зона Нарына",
        "ky": "Бишкектен 550 км, чек ара аймагына жакын",
        "tr": "Bişkek'ten 550 km, sınır bölgesi yakını"
    },
    "July – August (Expedition 4x4 transport required)": {
        "ru": "Июль – Август (требуется экспедиционный внедорожник 4x4)",
        "ky": "Июль – Август (4x4 экспедициялык жол тандабас талап кылынат)",
        "tr": "Temmuz – Ağustos (4x4 ekspedisyon aracı gereklidir)"
    },
    "520 km from Bishkek on route to Torugart pass": {
        "ru": "520 км от Бишкека по дороге к перевалу Торугарт",
        "ky": "Торугарт ашуусуна кеткен жолдо Бишкектен 520 км",
        "tr": "Torugart geçidi yolunda Bişkek'ten 520 km"
    },
    "June – September": {
        "ru": "Июнь – Сентябрь",
        "ky": "Июнь – Сентябрь",
        "tr": "Haziran – Eylül"
    },
    "Crystal-clear warm waters with sandy beaches against snow peaks": {
        "ru": "Кристально чистая тёплая вода и песчаные пляжи на фоне снежных вершин",
        "ky": "Ак карлуу чокулардын фонундагы тунук жылуу суу жана кумдуу пляждар",
        "tr": "Karlı zirvelere karşı kumsalları ve kristal berraklığında ılık suları"
    },
    "Ruh Ordo Cultural Center & ancient Bronze Age petroglyphs": {
        "ru": "Культурный центр Рух Ордо и древние петроглифы бронзового века",
        "ky": "Рух Ордо маданий борбору жана коло доорундагы байыркы петроглифтер",
        "tr": "Ruh Ordo Kültür Merkezi & антик Tunç Çağı kaya yazıtları"
    },
    "Natural mineral thermal hot springs in Ak-Suu and Chong-Kemin": {
        "ru": "Природные термальные минеральные источники в Ак-Суу и Чон-Кемине",
        "ky": "Ак-Суу жана Чоң-Кеминдеги табигый минералдык ысык булактар",
        "tr": "Ak-Suu ve Çon-Kemin'deki doğal минералли термал kaplıcalar"
    },
    "Traditional eagle hunting and felt carpet craft workshops on South Shore": {
        "ru": "Традиционная охота с беркутом и мастер-классы по войлочным коврам на Южном берегу",
        "ky": "Түштүк жээкте салбуурун (бүркүт салуу) жана шырдак жасоо мастер-класстары",
        "tr": "Güney Sahili'nde geleneksel kartal avı ve keçe halı atölyeleri"
    },
    "Authentic traditional yurt stay with hospitable nomadic families": {
        "ru": "Ночёвка в настоящих войлочных юртах в гостях у семей кочевников",
        "ky": "Меймандос көчмөн үй-бүлөлөрдүн салттуу боз үйлөрүндө конок болуу",
        "tr": "Misafirperver göçebe ailelerle otantik geleneksel yurt konaklaması"
    },
    "Horseback riding expeditions across boundless wildflower pastures": {
        "ru": "Конные прогулки по бескрайним альпийским лугам",
        "ky": "Чексиз гүлдүү жайлоолордо ат үстүндө сейилдөө",
        "tr": "Uçsuz bucaksız kır çiçekli yaylalarda atlı geziler"
    },
    "Unparalleled stargazing with zero light pollution": {
        "ru": "Невероятное звёздное небо и Млечный Путь без городской засветки",
        "ky": "Шаар жарыгы жок жердеги укмуштуудай жылдыздуу асман",
        "tr": "Sıfır ışık kirliliği ile eşsiz yıldız gözlemi"
    },
    "Scenic mountain passes (33 Parrots Pass, Kalmak-Ashuu)": {
        "ru": "Живописные горные перевалы («33 попугая» и Калмак-Ашуу)",
        "ky": "Кооз тоо ашуулары («33 тоту куш» Тескей-Торпок жана Калмак-Ашуу)",
        "tr": "Manzaralı dağ geçitleri (33 Papağan Geçidi, Kalmak-Aşuu)"
    },
    "Convenient 45-minute drive from central Bishkek hotels": {
        "ru": "Всего 45 минут езды от отелей в центре Бишкека",
        "ky": "Бишкектин борборунан болгону 45 мүнөттүк жол",
        "tr": "Bişkek merkez otellerinden sadece 45 dakikalık sürüş mesafesi"
    },
    "Trekking to Ak-Sai glacial waterfall and Ratsek mountain cabin": {
        "ru": "Треккинг к ледниковому водопаду Ак-Сай и хижине Рацека",
        "ky": "Ак-Сай шаркыратмасына жана Рацек альплагерине жөө жүрүш",
        "tr": "Ak-Say buzul şelalesine ve Ratsek dağ evine doğa yürüyüşü"
    },
    "Rich wildlife: Siberian ibex, eagles, marmots, and wild juniper": {
        "ru": "Богатая фауна: горные козлы, беркуты, сурки и арчовые леса",
        "ky": "Бай жаратылыш: тоо эчкилери, бүркүттөр, суурлар жана арча токою",
        "tr": "Zengin yaban hayatı: dağ keçileri, kartallar, dağ sıçanları ve ardıçlar"
    },
    "Spectacular glaciated mountain panorama suitable for all skill levels": {
        "ru": "Панорамы ледников и вершин, доступные для любого уровня подготовки",
        "ky": "Ар кандай даярдыктагы адамдарга ылайыктуу мөңгүлүү тоо панорамасы",
        "tr": "Her seviyeye uygun muhteşem buzullu dağ panoraması"
    },
    "Chain of 7 interconnected pristine alpine lakes": {
        "ru": "Ожерелье из 7 взаимосвязанных чистейших горных озёр",
        "ky": "Бири-бири менен туташкан 7 тунук тоо көлүнүн тизмеги",
        "tr": "Birbirine bağlı 7 el değmemiş alp gölü zinciri"
    },
    "Ancient wild walnut and apple forests with golden autumn colors": {
        "ru": "Древние дикие ореховые и яблоневые леса с золотыми осенними красками",
        "ky": "Күзүндө алтын түскө боёлгон байыркы жапайы жаңгак жана алма токойлору",
        "tr": "Altın sonbahar renkleriyle антик yabani ceviz ve elma ormanları"
    },
    "Limestone cliffs rising hundreds of meters above mirror-clear water": {
        "ru": "Известняковые скалы, взмывающие на сотни метров над зеркальной водой",
        "ky": "Күзгүдөй тунук суунун үстүнөн жүздөгөн метрге көтөрүлгөн аскалар",
        "tr": "Ayna berraklığındaki suyun yüzlerce metre üzerinde yükselen kayalıklar"
    },
    "Silent electric boat cruises across untouched mountain waters": {
        "ru": "Тихие прогулки на катере по нетронутой глади горного озера",
        "ky": "Кол тийбеген тоо көлүндө кайык менен тынч сейилдөө",
        "tr": "El değmemiş dağ sularında sessiz tekne gezintileri"
    },
    "Natural sandstone labyrinth reminiscent of Mars or the Great Wall": {
        "ru": "Природный лабиринт из песчаника, напоминающий Марс и Великую стену",
        "ky": "Марс планетасын же Улуу Кытай сепилин элестеткен табигый лабиринт",
        "tr": "Mars'ı veya Çin Seddi'ni andıran doğal kumtaşı labirenti"
    },
    "Vibrant red, orange, ochre, and violet mineral layers": {
        "ru": "Яркие красные, оранжевые, охристые и фиолетовые слои минералов",
        "ky": "Кызыл, кызгылт сары жана кочкул минералдык катмарлар",
        "tr": "Canlı kızıl, turuncu, toprak sarısı ve mor mineral katmanları"
    },
    "Spectacular panoramic view of Lake Issyk-Kul from high canyon ridge": {
        "ru": "Захватывающий панорамный вид на озеро Иссык-Куль с гребня каньона",
        "ky": "Каньондун кырынан Ысык-Көлгө ачылган укмуштуудай панорама",
        "tr": "Yüksek kanyon sırtından Issık Göl'ün muhteşem panoramik manzarası"
    },
    "Accessible walking paths suitable for families and photographers": {
        "ru": "Удобные прогулочные тропы, подходящие для семей и фотографов",
        "ky": "Үй-бүлөлөр жана фотографтар үчүн ыңгайлуу жөө чыйырлар",
        "tr": "Aileler ve fotoğrafçılar için uygun yürüyüş паркурları"
    },
    "Scenic 3-kilometer walking trek through the Valley of Castles": {
        "ru": "Живописный 3-километровый маршрут по Долине Замков",
        "ky": "Сепилдер өрөөнү боюнча 3 чакырымдык кооз жөө маршрут",
        "tr": "Kaleler Vadisi boyunca manzaralı 3 kilometrelik yürüyüş"
    },
    "Ancient relict Sogdian ash tree forest on the river bank": {
        "ru": "Древняя реликтовая роща согдийского ясеня на берегу реки Чарын",
        "ky": "Чарын дарыясынын жээгиндеги байыркы реликт ясен токою",
        "tr": "Nehir kıyısında antik Soğd dişbudak ağacı ormanı"
    },
    "Dramatic cliff-edge viewpoints overlooking the canyon depths": {
        "ru": "Захватывающие смотровые площадки на краю пропасти каньона",
        "ky": "Каньондун тереңдигине көз салган бийик панорамалык аянтчалар",
        "tr": "Kanyon derinliklerine bakan etkileyici uçurum kenarı seyir noktaları"
    },
    "Included on cross-border Kazakhstan and Kyrgyzstan loop tours": {
        "ru": "Входит в комбинированные кольцевые туры по Казахстану и Кыргызстану",
        "ky": "Казакстан жана Кыргызстан боюнча биргелешкен турларга кирет",
        "tr": "Kazakistan ve Kırgızistan sınır ötesi tur rotalarına dahildir"
    },
    "Three world-renowned 15th–17th century medieval Islamic academies": {
        "ru": "Три всемирно известных средневековых медресе XV–XVII веков",
        "ky": "Дүйнөгө таанымал XV–XVII кылымдардагы үч орто кылымдык медресе",
        "tr": "Dünyaca ünlü 15.–17. yüzyıldan kalma üç ortaçağ medresesi"
    },
    "Tilya-Kori interior dome coated in pure gold leaf gilding": {
        "ru": "Внутренний купол медресе Тилля-Кори, покрытый сусальным золотом",
        "ky": "Таза алтын менен капталган Тилля-Кори медресесинин ички куполу",
        "tr": "Saf altın varakla kaplı Tilla-Kari iç kubbesi"
    },
    "Unique zoomorphic animal mosaics on the Sher-Dor facade": {
        "ru": "Уникальная мозаика с тиграми и солнцем на портале медресе Шердор",
        "ky": "Шердор медресесинин фасадындагы жолборстор менен күндүн уникалдуу мозаикасы",
        "tr": "Şir-Dor cephesindeki benzersiz kaplan ve güneş mozaikleri"
    },
    "Spectacular evening light and sound illumination shows": {
        "ru": "Грандиозное вечернее световое и музыкальное 3D-шоу",
        "ky": "Кечкисин өтүүчү укмуштуудай жарык жана музыкалык шоу",
        "tr": "Muhteşem akşam ışık ve ses gösterileri"
    },
    "Submerged century-old spruce trunks standing upright in turquoise water": {
        "ru": "Столетние стволы елей, вертикально стоящие в бирюзовой воде",
        "ky": "Көгүлтүр суунун ичинде тик турган кылымдык карагайлар",
        "tr": "Turkuaz suda dik duran asırlık batık ladin gövdeleri"
    },
    "Dramatic Tien Shan alpine scenery and limestone cliffs": {
        "ru": "Величественные горные пейзажи Тянь-Шаня и известняковые скалы",
        "ky": "Тянь-Шандын кооз тоо табияты жана аска-зоолору",
        "tr": "Etkileyici Tanrı Dağları manzarası ve kireçtaşı kayalıkları"
    },
    "Underwater visibility exceeding 15 meters on sunny days": {
        "ru": "Прозрачность воды свыше 15 метров в солнечные дни",
        "ky": "Күн ачык күндөрү суунун асты 15 метрге чейин даана көрүнөт",
        "tr": "Güneşli günlerde 15 metreyi aşan su altı görüş mesafesi"
    },
    "Easily combined with the nearby Kolsai Lakes": {
        "ru": "Удобно совмещается с посещением соседних озёр Кольсай",
        "ky": "Жанындагы Көлсай көлдөрү менен оңой айкалышат",
        "tr": "Yakındaki Kolsay Gölleri ile kolayca birleştirilebilir"
    },
    "45-meter Kalyan Minaret surviving since the 12th century": {
        "ru": "45-метровый минарет Калян, сохранившийся с XII века",
        "ky": "XII кылымдан бери сакталып турган 45 метрлик Калян мунарасы",
        "tr": "12. yüzyıldan günümüze ulaşan 45 metrelik Kalon Minaresi"
    },
    "Ark of Bukhara — colossal fortress city of the Bukharan Emirs": {
        "ru": "Крепость Арк — величественная цитадель бухарских эмиров",
        "ky": "Бухара Аркы — Бухара эмирлеринин гиганттык чеп-шаары",
        "tr": "Buhara Arkı — Buhara Emirlerinin devasa kale şehri"
    },
    "Centuries-old active domed trading bazaars and silk carpet weavers": {
        "ru": "Многовековые купольные базары и мастерские шёлковых ковров",
        "ky": "Кылымдарды карыткан куполдуу базарлар жана жибек килем токуучулар",
        "tr": "Asırlık kubbeli чарşılar ve ipek halı dokuma atölyeleri"
    },
    "Peaceful Lyabi-Hauz pool surrounded by ancient mulberry trees": {
        "ru": "Уютный ансамбль Ляби-Хауз в тени вековых тутовых деревьев",
        "ky": "Байыркы тыт дарактары курчаган кооз Ляби-Хауз ансамбли",
        "tr": "Asırlık dut ağaçlarıyla çevrili huzurlu Leb-i Havuz külliyesi"
    },
    "Photogenic Seven Bulls crimson sandstone ridge": {
        "ru": "Фотогеничная гряда багровых скал «Семь Быков»",
        "ky": "Сүрөткө тартууга эң кооз «Жети-Өгүз» кызыл аскалары",
        "tr": "Fotojenik Yedi Öküz kızıl kumtaşı kayalıkları"
    },
    "Famous \"Broken Heart\" rock and ancient Kyrgyz folklore": {
        "ru": "Знаменитая скала «Разбитое сердце» и древние кыргызские легенды",
        "ky": "Атактуу «Жарылган жүрөк» аскасы жана байыркы кыргыз уламыштары",
        "tr": "Ünlü 'Kırık Kalp' kayası ve antik Kırgız efsaneleri"
    },
    "Kok-Jaiyk Valley of Flowers with horse riding and yurt camps": {
        "ru": "Долина цветов Кок-Жайык с конными прогулками и юртами",
        "ky": "Ат минүү жана боз үйлөр бар Көк-Жайык гүлдөр өрөөнү",
        "tr": "At binme ve yurt kamplarıyla Kök-Cayık Çiçekler Vadisi"
    },
    "Short hike to the Maiden's Tears mountain waterfall": {
        "ru": "Лёгкий треккинг к горному водопаду «Девичьи слёзы»",
        "ky": "«Кыздын көз жашы» шаркыратмасына жеңил жөө сейилдөө",
        "tr": "'Kızın Gözyaşları' dağ şelalesine kısa doğa yürüyüşü"
    },
    "Colossal vertical limestone canyon walls rising 200m+ from the water": {
        "ru": "Колоссальные вертикальные стены каньона высотой более 200 м над водой",
        "ky": "Суу үстүнөн 200 метрден бийик көтөрүлгөн тик аскалуу каньон",
        "tr": "Sudan 200 metreden fazla yükselen devasa dikey kanyon duvarları"
    },
    "Motorboat exploration into deep rock caves and narrow channels": {
        "ru": "Прогулка на моторной лодке по узким фьордам и скальным гротам",
        "ky": "Моторлуу кайык менен кууш булуңдарды жана үңкүрлөрдү изилдөө",
        "tr": "Motorlu tekneyle derin kaya mağaraları ve dar kanallarda keşif"
    },
    "True wilderness expedition across the remote Ak-Sai high plateau": {
        "ru": "Настоящая экспедиция через высокогорное плато Ак-Сай",
        "ky": "Алыскы Ак-Сай бийик тоолуу өрөөнү аркылуу чыныгы экспедиция",
        "tr": "Uzak Ak-Say yüksek platosu boyunca gerçek vahşi doğa seferi"
    },
    "Stargazing and yak-herder culture near the Chinese frontier": {
        "ru": "Звёздное небо и быт пастухов яков у границы с Китаем",
        "ky": "Кытай чек арасына жакын топозчулардын жашоосу жана жылдыздуу асман",
        "tr": "Çin sınırı yakınında yıldız gözlemi ve yak çobanları kültürü"
    },
    "Authentic 15th-century stone architecture and domed labyrinth": {
        "ru": "Подлинная каменная архитектура XV века и купольный лабиринт",
        "ky": "XV кылымдагы нукура таш архитектурасы жана куполдуу лабиринт",
        "tr": "Otantik 15. yüzyıl taş mimarisi ve kubbeli labirent"
    },
    "Historic gateway on the ancient Great Silk Road to China": {
        "ru": "Исторические ворота на древнем Великом Шёлковом пути в Китай",
        "ky": "Кытайга кеткен байыркы Улуу Жибек жолундагы тарыхый дарбаза",
        "tr": "Çin'e uzanan antik Büyük İpek Yolu üzerindeki tarihi каpı"
    },
    "Secluded mountain valley with grazing yaks and yurt camps": {
        "ru": "Уединённая горная долина со стадами яков и юрточными лагерями",
        "ky": "Топоздор жайылган жана боз үйлөр тигилген тынч тоо өрөөнү",
        "tr": "Otlayan yaklar ve yurt kamplarıyla tenha dağ vadisi"
    },
    "Horseback riding routes to alpine Lake Chatyr-Kul": {
        "ru": "Конные маршруты к высокогорному озеру Чатыр-Куль",
        "ky": "Бийик тоолуу Чатыр-Көлгө ат менен жүрүү маршруттары",
        "tr": "Yüksek irtifa Çatır-Göl'e atlı yürüyüş rotaları"
    },
    "Issyk-Kul, which means \"Warm Lake\" in Kyrgyz, is an endorheic mountain lake in the northern Tien Shan mountains. Measuring 182 kilometers long and 60 kilometers wide with a maximum depth of 668 meters, it is the seventh-deepest lake on Earth and the second-largest alpine lake after Lake Titicaca.": {
        "ru": "Иссык-Куль, что в переводе с кыргызского означает «Тёплое озеро», — бессточное высокогорное озеро в Северном Тянь-Шане. Протянувшись на 182 км в длину и 60 км в ширину при глубине до 668 метров, оно занимает седьмое место среди самых глубоких озёр мира и второе по площади среди высокогорных озёр после Титикаки.",
        "ky": "Ысык-Көл («Жылуу көл») — Түндүк Тянь-Шань тоолорунун койнунда жайгашкан туюк тоо көлү. Узундугу 182 км, туурасы 60 км жана тереңдиги 668 метрге жетип, дүйнөдөгү эң терең көлдөрдүн арасында жетинчи, ал эми тоо көлдөрүнүн ичинен Титикакадан кийинки экинчи орунда турат.",
        "tr": "Kırgızca'da 'Sıcak Göl' anlamına gelen Issık Göl, Kuzey Tanrı Dağları'nda yer alan kapalı havzalı bir dağ gölüdür. 182 km uzunluğu, 60 km genişliği ve 668 metre derinliğiyle dünyanın en derin yedinci gölü ve Titicaca Gölü'nden sonra ikinci en büyük alp gölüdür."
    },
    "Despite being surrounded by glaciers and freezing winter temperatures, the lake never freezes over due to deep thermal circulation and slight salinity. Its north shore is famous for sandy beaches, the open-air petroglyph museum in Cholpon-Ata, and thermal mineral springs. The tranquil south shore is known for wild apricot orchards, the surreal red clay formations of Skazka Canyon, and eagle hunting traditions in Bokonbaevo.": {
        "ru": "Несмотря на окружение ледников и зимние морозы, озеро никогда не замерзает благодаря большой глубине и лёгкой минерализации. Северный берег славится песчаными пляжами, музеем петроглифов в Чолпон-Ате и горячими источниками, а дикий Южный берег — абрикосовыми садами, каньоном Сказка и традициями беркутчи в Боконбаево.",
        "ky": "Мөңгүлөр жана кышкы суук курчап турганына карабастан, тереңдигинен жана бир аз туздуулугунан улам көл эч качан тоңбойт. Түндүк жээги кумдуу пляждары, Чолпон-Атадагы петроглифтер музейи жана ысык булактары менен таанымал болсо, түштүк жээги өрүк бактары, «Сказка» каньону жана Бөкөнбаевдеги бүркүтчүлөр салты менен белгилүү.",
        "tr": "Buzullarla çevrili olmasına rağmen derin termal sirkülasyon ve hafif tuzluluk nedeniyle göl kışın asla donmaz. Kuzey kıyısı kumsalları, Çolpon-Ata açık hava petroglif müzesi ve kaplıcalarıyla; sakin güney kıyısı ise kayısı bahçeleri, Masal Kanyonu ve Bokonbayevo'daki kartal avı gelenekleriyle ünlüdür."
    },
    "At an elevation of 3,016 meters above sea level, Son-Kul is a secluded alpine paradise encircled by velvet-green summer pastures known as jailoo. Accessible only from late spring to early autumn, the lake is the beating heart of genuine Kyrgyz nomadic culture.": {
        "ru": "Расположенное на высоте 3 016 метров над уровнем моря озеро Сон-Куль — это уединённый горный рай, окружённый бархатными зелёными пастбищами-джайлоо. Доступное только с конца весны до начала осени, озеро является живым сердцем кыргызской кочевой культуры.",
        "ky": "Деңиз деңгээлинен 3 016 метр бийиктикте жайгашкан Соң-Көл — баркыттай жашыл жайлоолор менен курчалган тоо бейиши. Жаздын аягынан күздүн башына чейин гана ачык болгон бул көл чыныгы кыргыз көчмөн маданиятынын согуп турган жүрөгү болуп саналат.",
        "tr": "Deniz seviyesinden 3.016 metre yükseklikteki Song-Kul, 'cayloo' olarak bilinen kadife yeşili yaz yaylalarıyla çevrili tenha bir alp cennetidir. Yalnızca ilkbahar sonundan sonbahar başına kadar ulaşılabilen göl, gerçek Kırgız göçebe kültürünün kalbidir."
    },
    "Every summer, local shepherd families migrate up from Kochkor, Naryn, and At-Bashi to graze their herds of horses, cows, and sheep. Travelers are welcomed into authentic felt yurts heated by wood-burning stoves, treated to warm round boorsok breads, fresh kymyz (traditional fermented mare's milk), and homemade jams. At night, the lack of city lights reveals the Milky Way in breath-taking, crystal-clear brilliance.": {
        "ru": "Каждое лето семьи чабанов поднимаются сюда из Кочкора, Нарына и Ат-Баши со своими табунами. Путешественников встречают в тёплых войлочных юртах, угощают горячими боорсоками, свежим кумысом и домашним вареньем. А ночью вдали от огней городов над озером сияет потрясающий Млечный Путь.",
        "ky": "Жай сайын Кочкор, Нарын жана Ат-Башыдан чабан үй-бүлөлөрү мал-жаны менен жайлоого көчүп чыгышат. Саякатчыларды жылуу боз үйлөрдө тосуп алып, ысык боорсок, жаңы кымыз жана каймак менен сыйлашат. Түнкүсүн болсо шаар жарыгы жок асманда Саманчынын жолу алаканга салгандай жаркырап көрүнөт.",
        "tr": "Her yaz çoban aileleri at ve koyun sürülerini otlatmak için Koçkor, Narın ve At-Başı'ndan buraya göç eder. Gezginler sobayla ısıtılan keçe yurtlarda ağırlanır; sıcak boorsok ekmeği, taze kımız ve ev yapımı reçeller ikram edilir. Geceleri ise Samanyolu kristal berraklığında parıldar."
    },
    "Established in 1976, Ala-Archa National Park encompasses over 200 square kilometers of the Kyrgyz Ala-Too range. The name \"Ala-Archa\" refers to the colorful juniper shrubs that carpet the mountain slopes, traditionally burned in Kyrgyz households to cleanse energy.": {
        "ru": "Основанный в 1976 году национальный парк Ала-Арча охватывает более 200 кв. км Кыргызского хребта. Название «Ала-Арча» переводится как «Пёстрая арча» (можжевельник), покрывающая склоны ущелья — у кыргызов её веточки традиционно используют для окуривания и очищения дома.",
        "ky": "1976-жылы негизделген Ала-Арча улуттук паркы Кыргыз Ала-Тоо кыркасынын 200 чарчы километрден ашык аянтын ээлейт. «Ала-Арча» деген аталыш тоо боорлорун каптаган жыпар жыттуу арча токойлорунан келип чыккан.",
        "tr": "1976 yılında kurulan Ala-Arça Milli Parkı, Kırgız Ala-Too sıradağlarının 200 kilometrekareden fazla alanını kapsar. 'Ala-Arça' adı, dağ yamaçlarını kaplayan renkli ardıç ağaçlarından gelir."
    },
    "The park offers everything from gentle riverside strolls along the roaring Ala-Archa river to strenuous mountaineering ascents. The most famous day-hike leads to the 35-meter Ak-Sai waterfall (2,660 m) and continues to the Ratsek mountain cabin at 3,300 meters, a staging ground for scaling peaks like Corona, Free Korea, and Semenov-Tian-Shansky (4,895 m).": {
        "ru": "Парк предлагает маршруты на любой вкус: от лёгких прогулок вдоль бурной реки Ала-Арча до серьёзных альпинистских восхождений. Самый популярный трек ведёт к 35-метровому водопаду Ак-Сай (2 660 м) и хижине Рацека (3 300 м), откуда восходят на пики Корона и Семёнова-Тян-Шанского (4 895 м).",
        "ky": "Паркта шаркырап аккан Ала-Арча суусунун боюндагы жеңил сейилдөөдөн баштап бийик чокуларга чыгууга чейинки маршруттар бар. Эң популярдуу чыйыр 35 метрлик Ак-Сай шаркыратмасына (2 660 м) жана Рацек альплагерине (3 300 м), андан ары Корона жана Семёнов-Тян-Шанский (4 895 м) чокуларына алып барат.",
        "tr": "Park, coşkulu Ala-Arça nehri kıyısındaki sakin yürüyüşlerden zorlu dağcılık tırmanışlarına kadar her şeyi sunar. En ünlü günübirlik yürüyüş 35 metrelik Ak-Say şelalesine (2.660 m) ve 3.300 metredeki Ratsek dağ evine uzanır."
    },
    "Sary-Chelek, meaning \"Yellow Bowl\" in Kyrgyz, is widely celebrated as one of the most picturesque natural sanctuaries in Eurasia. Designated as a UNESCO Biosphere Reserve in 1978, the lake was formed over 10,000 years ago when a catastrophic landslide dammed the Kojo-Ata River.": {
        "ru": "Сары-Челек («Жёлтая чаша») по праву считается одним из самых живописных природных заповедников Евразии. Включённое в список биосферных резерватов ЮНЕСКО в 1978 году озеро образовалось более 10 000 лет назад, когда мощный горный обвал перекрыл реку Кожо-Ата.",
        "ky": "Сары-Челек («Сары чөйчөк») — Евразиядагы эң кооз табигый коруктардын бири. 1978-жылы ЮНЕСКОнун биосфералык коругу макамын алган бул көл 10 000 жыл мурун Кожо-Ата дарыясын тоо көчкүсү бөгөп калганда пайда болгон.",
        "tr": "Kırgızca'da 'Sarı Kase' anlamına gelen Sarı-Çelek, Avrasya'nın en pitoresk doğal koruma alanlarından biridir. 1978'de UNESCO Biyosfer Rezervi ilan edilen göl, 10.000 yıl önce büyük bir heyelanın Koco-Ata Nehrini kapatmasıyla oluşmuştur."
    },
    "The reserve protects seven interconnected lakes, extensive wild walnut and apple forests, and diverse fauna including brown bears, lynx, and wild boars. The water in Sary-Chelek is so pure and transparent that fish can be seen swimming dozens of meters below the surface, reflecting vertical limestone bluffs that plunge straight into the turquoise depths.": {
        "ru": "Заповедник охраняет семь взаимосвязанных озёр, реликтовые орехово-плодовые леса и редких животных. Вода в Сары-Челеке настолько чистая и прозрачная, что в её бирюзовой глубине отражаются отвесные известняковые утёсы и видны стаи рыб.",
        "ky": "Корукта бири-бири менен байланышкан жети көл, жапайы жаңгак-жемиш токойлору жана сейрек кездешүүчү жаныбарлар коргоого алынган. Сары-Челектин суусу ушунчалык тунук болгондуктан, көгүлтүр тереңдигинде тик аскалардын чагылышы жана сүзүп жүргөн балыктар даана көрүнөт.",
        "tr": "Rezerv, birbirine bağlı yedi gölü, yabani ceviz ve elma ormanlarını ve zengin yaban hayatını korur. Sarı-Çelek'in suyu o kadar saf ve berraktır ki, turkuaz derinliklere inen dikey kireçtaşı kayalıklarını ayna gibi yansıtır."
    },
    "Skazka, meaning \"Fairy Tale\" in Russian, is an otherworldly natural canyon on the southern shore of Lake Issyk-Kul. Millenniums of erosion by wind, rain, and subterranean frost have carved soft multi-colored sandstone and clay into surreal shapes that evoke medieval castles, mythical dragons, and serpents.": {
        "ru": "Каньон «Сказка» — удивительный природный памятник на южном берегу озера Иссык-Куль. Тысячелетия ветров и дождей выточили из разноцветной глины и песчаника фантастические фигуры, напоминающие средневековые замки и мифических драконов.",
        "ky": "«Сказка» (Жомок) каньону — Ысык-Көлдүн түштүк жээгиндеги кереметтүү табигый жай. Миңдеген жылдар бою шамал менен жамгыр түркүн түстүү чопо жана кумдук тектерден орто кылымдагы сепилдерди жана ажыдаарларды элестеткен фигураларды чегип чыккан.",
        "tr": "Rusça'da 'Masal' anlamına gelen Skazka, Issık Göl'ün güney kıyısında yer alan büyüleyici bir doğal kanyondur. Binlerce yıllık rüzgar ve yağmur erozyonu, renkli kil ve kumtaşlarını ortaçağ kalelerini ve ejderhaları andıran şekillere dönüştürmüştür."
    },
    "Because the clay is malleable, the canyon subtly reshapes with every winter and heavy rain. A 10-minute climb to the canyon's main ridge rewards travelers with a staggering visual contrast: blazing crimson and golden desert spires in the foreground, with the deep sapphire expanse of Lake Issyk-Kul and distant snowy peaks beyond.": {
        "ru": "Поскольку порода пластична, после каждого дождя оттенки и очертания каньона слегка меняются. Всего 10 минут подъёма на гребень открывают потрясающий контраст: огненно-красные скалы на переднем плане и сапфировая гладь Иссык-Куля со снежными пиками вдали.",
        "ky": "Чопо жумшак болгондуктан, ар бир жамгырдан кийин каньондун өңү жана формасы кубулуп өзгөрүп турат. Каньондун кырына 10 мүнөттүк чыгуу укмуштуудай контрастты ачат: алдыңкы планда жалындаган кызыл аскалар, ал эми ары жакта көпкөк Ысык-Көл жана ак карлуу чокулар.",
        "tr": "Kil yumuşak olduğu için kanyon her yağmurda hafifçe yeniden şekillenir. Ana sırta 10 dakikalık bir tırmanış muazzam bir контраст sunar: ön planda kızıl ve altın kuleler, arkada ise Issık Göl'ün safir mavisi ve karlı zirveler."
    },
    "Carved over 12 million years by the relentless rush of the Charyn River through the Kazakh steppe, Charyn Canyon is often called the little brother of Arizona's Grand Canyon. The canyon spans roughly 154 kilometers and plunges up to 300 meters deep in parts.": {
        "ru": "Прорезанный за 12 миллионов лет бурным течением реки Чарын в казахской степи, Чарынский каньон часто называют младшим братом американского Гранд-Каньона. Он тянется на 154 км, а глубина его отвесных обрывов достигает 300 метров.",
        "ky": "Казак талаасында Чарын дарыясынын агымы менен 12 миллион жыл бою жешилип пайда болгон Чарын каньону Аризонадагы Гранд-Каньондун иниси деп аталат. Каньон 154 чакырымга созулуп, тереңдиги 300 метрге чейин жетет.",
        "tr": "Çarın Nehri'nin Kazak bozkırlarında 12 milyon년 boyunca oluşturduğu Çarın Kanyonu, Arizona'daki Büyük Kanyon'un küçük kardeşi olarak anılır. Kanyon 154 kilometre boyunca uzanır ve 300 metre derinliğe ulaşır."
    },
    "The most renowned section is the \"Valley of Castles\" (Dolina Zamkov), a 3-kilometer dry gorge surrounded by natural sandstone and limestone spires that resemble Gothic cathedrals and fortress walls. At the bottom of the canyon, the cool waters of the Charyn River sustain a prehistoric relict ash grove that survived the Quaternary ice ages.": {
        "ru": "Самая известная часть каньона — «Долина Замков», 3-километровое ущелье среди скальных башен, напоминающих готические соборы и крепостные стены. А на дне каньона у прохладной реки Чарын шумит реликтовая ясеневая роща, пережившая ледниковый период.",
        "ky": "Каньондун эң атактуу бөлүгү — «Сепилдер өрөөнү» (Долина Замков). Бул 3 чакырымдык капчыгай готикалык храмдарды жана чеп дубалдарын элестеткен аска мунаралары менен курчалган. Ал эми дарыя жээгинде муз доорунан бери сакталган реликт ясен токою өсөт.",
        "tr": "En ünlü bölümü, gotik katedralleri ve kale duvarlarını andıran doğal kumtaşı kulelerle çevrili 3 kilometrelik 'Kaleler Vadisi'dir. Kanyonun tabanında ise Çarın Nehri kıyısında buzul çağından kalma антик dişbudak korusu yer alır."
    },
    "Registan, meaning \"Sandy Place\" in Persian, is the beating heart of ancient Samarkand and the most iconic architectural ensemble in Central Asia. It was the public center where town criers proclaimed royal decrees to sound of enormous brass pipes and public executions were held.": {
        "ru": "Регистан («Песчаное место») — сердце древнего Самарканда и самый знаменитый архитектурный ансамбль Центральной Азии. На протяжении веков эта парадная площадь была центром общественной, торговой и научной жизни империи Тимуридов.",
        "ky": "Регистан («Кумдуу жер») — байыркы Самарканддын жүрөгү жана Борбордук Азиядагы эң атактуу архитектуралык ансамбль. Кылымдар бою бул аянт Тимуриддер империясынын коомдук, соода жана илимий борбору болгон.",
        "tr": "Farsça'da 'Kumlu Yer' anlamına gelen Registan, antik Semerkant'ın kalbi ve Orta Asya'nın en ikonik mimari комплексиdir. Yüzyıllar boyunca Timur İmparatorluğu'nun kamusal, ticari ve bilimsel merkezi olmuştur."
    },
    "The square is enclosed on three sides by towering, breathtaking madrassas: the Ulugh Beg Madrassa (1420) built by Timur's astronomer grandson; the Sher-Dor Madrassa (1636) famously decorated with roaring tigers pursuing deer beneath a solar face; and the Tilya-Kori Madrassa (1660) celebrated for its blinding gold-leaf dome and turquoise prayer hall.": {
        "ru": "Площадь обрамляют три величественных медресе: медресе Улугбека (1420 г.), построенное внуком Тамерлана — великим астрономом; медресе Шердор (1636 г.) с знаменитыми тиграми и солнечным ликом на портале; и медресе Тилля-Кори (1660 г.), прославленное своим золотым куполом.",
        "ky": "Аянтты үч тарабынан монументалдуу медреселер курчап турат: Темирландын небереси, улуу астроном курган Улугбек медресеси (1420-ж.); жолборстор менен күндүн сүрөтү түшүрүлгөн Шердор медресеси (1636-ж.); жана алтын жалатылган куполу менен даңазаланган Тилля-Кори медресеси (1660-ж.).",
        "tr": "Meydan üç طرفından görkemli medreselerle çevrilidir: Timur'un astronom torunu tarafından yaptırılan Uluğ Bey Medresesi (1420); kaplan ve güneş motifleriyle ünlü Şir-Dor Medresesi (1636); ve altın varaklı kubbesiyle tanınan Tilla-Kari Medresesi (1660)."
    },
    "Hidden high in the Kungey Alatau mountains at 2,000 meters altitude, Kaindy Lake was formed after the catastrophic 1911 Chon-Kemin earthquake triggered a limestone landslide that blocked the gorge, filling it with glacier water.": {
        "ru": "Скрытое в горах Кунгей Алатау на высоте 2 000 метров озеро Каинды образовалось после разрушительного Чон-Кеминского землетрясения 1911 года, когда обвал перекрыл ущелье и наполнил его ледниковой водой.",
        "ky": "Күнгөй Ала-Тоо тоолорунда 2 000 метр бийиктикте жашырынган Кайыңды көлү 1911-жылкы катуу жер титирөөдөн кийин тоо көчкүсү капчыгайды бөгөп, мөңгү суусу толгондо пайда болгон.",
        "tr": "Küngöy Ala-Too dağlarında 2.000 metre rakımda gizlenen Kayındı Gölü, 1911'deki büyük deprem sonrasında meydana gelen heyelanın vadiyi kapatıp buzul sularıyla dolmasıyla oluşmuştur."
    },
    "The submerged Asian spruce trees did not decay because the mountain water temperature rarely exceeds 6°C (43°F). Above water, their bleached dry trunks resemble the mastheads of ghost ships. Underneath the clear turquoise water, however, their green needles and branches are remarkably preserved, creating a surreal underwater forest.": {
        "ru": "Затопленные тянь-шаньские ели не сгнили, так как температура ледяной воды редко превышает +6°C. Над водой их белые стволы напоминают мачты затонувших кораблей, а под бирюзовой гладью сохранились ветви и хвоя, образуя сказочный подводный лес.",
        "ky": "Суунун температурасы +6°Cден ашпагандыктан, суу астында калган карагайлар чириген эмес. Суу үстүндө алардын агарган сөңгөктөрү кеме мачталарын элестетсе, тунук көгүлтүр суунун астында бутактары сакталып, суу астындагы токойду түзөт.",
        "tr": "Dağ suyunun sıcaklığı nadiren 6°C'yi aştığı için су altında kalan ladin ağaçları çürümemiştir. Suyun üstünde беyaz говделери hayalet gemi direklerini andırırken, berrak turkuaz suyun altında dalları korunarak gerçeküstü bir su altı ormanı oluşturur."
    },
    "Bukhara is one of the most complete and evocative medieval cities in the Islamic world. For centuries it stood as an intellectual, trade, and spiritual hub along the Silk Road, producing legendary philosophers like Avicenna (Ibn Sina).": {
        "ru": "Бухара — один из наиболее цельных и атмосферных средневековых городов Востока. Веками она служила духовным, торговым и научным центром Великого Шёлкового пути, подарившим миру Ибн Сину (Авиценну).",
        "ky": "Бухара — Чыгыш дүйнөсүндөгү эң толук сакталган орто кылымдык шаарлардын бири. Кылымдар бою ал Улуу Жибек жолундагы илимдин, сооданын жана руханияттын борбору болуп, Ибн Сина (Авиценна) сыяктуу улуу ойчулдарды чыгарган.",
        "tr": "Buhara, İslam dünyasının en iyi korunmuş ortaçağ şehirlerinden biridir. Yüzyıllar boyunca İpek Yolu üzerinde İbn-i Sina gibi efsanevi bilginler yetiştiren bir bilim, ticaret ve maneviyat merkezi olmuştur."
    },
    "Its crowning landmark is the 45-meter-high Kalyan Minaret, erected in 1127 with intricate baked brick patterns so breathtaking that even Genghis Khan was said to have looked up in awe and ordered it spared from destruction. Surrounding it are domed trading centers (Toqi Zargaron, Toqi Telpak Furushon) where craftspeople still weave ikat silks, hammer copper, and forge damascus knives.": {
        "ru": "Главная доминанта города — 45-метровый минарет Калян (1127 г.), чья кирпичная кладка настолько поразила Чингисхана, что он приказал сохранить башню. Вокруг него раскинулись старинные торговые купола, где мастера до сих пор ткут хан-атлас и чеканят медь.",
        "ky": "Шаардын башкы символу — 1127-жылы курулган 45 метрлик Калян мунарасы. Анын кооздугуна суктанган Чыңгыз хан мунараны бузбоого буйрук берген. Анын айланасында усталар бүгүнкү күнгө чейин жибек кездеме токуп, жез чегелеген байыркы соода куполдору жайгашкан.",
        "tr": "Şehrin taçlandıran simgesi, 1127 yılında inşa edilen ve Cengiz Han'ın bile hayran kalarak korunmasını emrettiği 45 metrelik Kalon Minaresi'dir. Çevresinde ustaların hala ipek dokuduğu ve bakır işlediği tarihi kubbeli çarşılar yer alır."
    },
    "Jeti-Oguz is one of the most iconic natural wonders in eastern Kyrgyzstan. Rising dramatically at the entrance of a dense conifer canyon, the crimson sandstone cliffs resemble seven resting bulls. Just before them stands the \"Broken Heart\" rock, associated with classic romantic nomadic legends.": {
        "ru": "Ущелье Джети-Огуз («Семь быков») — одно из самых узнаваемых чудес природы восточного Кыргызстана. У входа в хвойный каньон возвышается гряда багровых скал, очертаниями напоминающая семерых быков, а напротив стоит знаменитая скала «Разбитое сердце».",
        "ky": "Жети-Өгүз капчыгайы — чыгыш Кыргызстандын эң атактуу жаратылыш кереметтеринин бири. Карагайлуу капчыгайдын кире беришинде жети өгүздү элестеткен кызыл аскалар жана романтикалуу уламыштарга бай «Жарылган жүрөк» аскасы турат.",
        "tr": "Jeti-Oguz ('Yedi Öküz'), doğu Kırgızistan'ın en ikonik doğa harikalarından biridir. Çam ormanlarıyla kaplı vadi girişinde yükselen kızıl kayalıklar yedi boğayı andırır; hemen önünde ise göçebe efsanelerine konu olan 'Kırık Kalp' kayası yer alır."
    },
    "Past the red rocks, the canyon opens into Kok-Jaiyk (\"Valley of Flowers\"), where meadows filled with edelweiss and wild roses give way to traditional yurt camps, cascading mountain waterfalls, and hiking routes up to high glaciated passes.": {
        "ru": "За красными скалами ущелье переходит в долину Кок-Жайык («Долину цветов»), где на зелёных лугах среди эдельвейсов стоят юрточные лагеря, шумят горные водопады и начинаются тропы к ледниковым перевалам.",
        "ky": "Кызыл аскалардан өткөндөн кийин капчыгай Көк-Жайык жайлоосуна ачылат. Ал жерде гүлдүү шалбааларда боз үйлөр тигилип, «Кыздын көз жашы» шаркыратмасына жана бийик мөңгүлүү ашууларга жөө маршруттар башталат.",
        "tr": "Kızıl kayalıkların ilerisinde vadi, geleneksel yurt kamplarının, dağ şelalelerinin ve buzul geçitlerine uzanan yürüyüş паркурlarının bulunduğu Kök-Cayık ('Çiçekler Vadisi') yaylasına açılır."
    },
    "Hidden in the remote Kurumduk valley of the At-Bashi district at 3,514 meters altitude, Kel-Suu is perhaps the most sensational and enigmatic body of water in Kyrgyzstan. The lake was created when an earthquake dislodged a mountain flank, forming a narrow 9-kilometer-long fjord surrounded by sheer limestone cliffs hundreds of meters high.": {
        "ru": "Скрытое в отдалённой долине Курумдук Ат-Башинского района на высоте 3 514 метров озеро Кель-Суу — пожалуй, самое загадочное и впечатляющее озеро Кыргызстана. Оно представляет собой узкий 9-километровый фьорд в окружении отвесных скал высотой в сотни метров.",
        "ky": "Ат-Башы районунун Курумдук өрөөнүндө 3 514 метр бийиктикте жашырынган Кел-Суу — Кыргызстандагы эң табышмактуу жана кооз көл. Ал жүздөгөн метрлик тик аскалардын ортосунда 9 чакырымга созулган кууш фьорд түрүндө жайгашкан.",
        "tr": "At-Başı bölgesinin uzak Kurumduk vadisinde 3.514 metre rakımda gizlenen Kel-Suu, Kırgızistan'ın en gizemli ve etkileyici gölüdür. Yüzlerce metre yüksekliğindeki dikey kireçtaşı kayalıklarla çevrili 9 kilometre uzunluğunda dar bir fiyorttur."
    },
    "Because the lake drains through subterranean karstic caves during dry winters, some years it empties completely, only to fill again with electric-turquoise glacial meltwater in summer. Exploring the lake by small motorboat between the colossal vertical cliffs is a once-in-a-lifetime expedition.": {
        "ru": "Из-за подземных карстовых пещер в отдельные зимы вода уходит,ことから название «Кель-Суу» («Приходящая вода»), а летом каньон вновь наполняется ярко-бирюзовой ледниковой водой. Прогулка на лодке между гигантскими скалами оставляет незабываемые впечатления.",
        "ky": "Жер астындагы карст үңкүрлөрүнөн улам кээ бир жылдары суу тартылып кетип, жайында кайрадан мөңгүнүн көгүлтүр суусуна толот (ошондуктан «Кел-Суу» деп аталат). Тик аскалардын ортосунда кайык менен сүзүү өмүр бою эстен кеткис таасир калтырат.",
        "tr": "Yeraltı karstik mağaraları nedeniyle bazı kışlarda su çekilir ve yazın parlak turkuaz buzul sularıyla yeniden dolar. Devasa dikey kayalıklar arasında tekneyle gezinmek hayatta bir kez yaşanacak bir deneyimdir."
    },
    "Tash-Rabat is the best-preserved Silk Road stone caravanserai in Central Asia. Nestled deep inside a narrow canyon of the At-Bashi range at 3,200 meters altitude, this solid stone fortress features 31 vaulted rooms, an impressive central dome, and underground dungeons.": {
        "ru": "Таш-Рабат — лучше всего сохранившийся каменный караван-сарай Великого Шёлкового пути в Центральной Азии. Расположенная в ущелье хребта Ат-Баши на высоте 3 200 метров каменная крепость насчитывает 31 сводчатую комнату и величественный центральный купол.",
        "ky": "Таш-Рабат — Борбордук Азиядагы Улуу Жибек жолунан эң жакшы сакталып калган таш кербен сарай. Ат-Башы тоо кыркасында 3 200 метр бийиктикте жайгашкан бул бекем таш чеп 31 бөлмөдөн жана борбордук куполдон турат.",
        "tr": "Taş-Rabat, Orta Asya'da en iyi korunmuş İpek Yolu taş kervansarayıdır. At-Başı dağlarında 3.200 metre rakımda dar bir vadide yer alan bu taş kale, 31 tonozlu odaya ve etkileyici bir merkezi kubbeye sahiptir."
    },
    "Constructed in the 15th century atop a much older 9th-century monastery, Tash-Rabat served as an essential sanctuary for traveling merchants, ambassadors, and camel caravans crossing the high Tian Shan passes between the Fergana Valley and Kashgar (China).": {
        "ru": "Возведённый в XV веке на фундаменте древнего монастыря IX–X веков, Таш-Рабат служил надёжным укрытием для купцов, послов и верблюжьих караванов, пересекавших суровые перевалы Тянь-Шаня на пути из Ферганской долины в Кашгар.",
        "ky": "IX–X кылымдардагы байыркы курулуштун ордуна XV кылымда тургузулган Таш-Рабат Фергана өрөөнү менен Кашкардын (Кытай) ортосундагы Тянь-Шань ашууларын ашып өткөн көпөстөр, элчилер жана кербендер үчүн ишенимдүү баш калкалоочу жай болгон.",
        "tr": "9. yüzyıldan kalma daha eski bir yapının üzerine 15. yüzyılda inşa edilen Taş-Rabat, Fergana Vadisi ile Kaşgar (Çin) arasındaki yüksek Tanrı Dağları geçitlerini aşan tüccarlar, elçiler ve kervanlar için güvenli bir sığınak olmuştur."
    },
    "The programme for this tour has not been added yet.": {
        "ru": "Программа для этого тура ещё не добавлена.",
        "ky": "Бул турдун программасы азырынча кошула элек.",
        "tr": "Bu turun programı henüz eklenmemiştir."
    },
    "Photos for this day have not been added yet.": {
        "ru": "Фотографии для этого дня ещё не добавлены.",
        "ky": "Бул күндүн сүрөттөрү азырынча кошула элек.",
        "tr": "Bu güne ait fotoğraflar henüz eklenmemiştir."
    },
    "No extra services are currently available for this tour.": {
        "ru": "Для этого тура пока нет дополнительных услуг.",
        "ky": "Бул тур үчүн азырынча кошумча кызматтар жок.",
        "tr": "Bu tur için şu anda ek hizmet bulunmamaktadır."
    },
    "Optional extra service for this tour.": {
        "ru": "Дополнительная опция для этого тура.",
        "ky": "Бул тур үчүн кошумча кызмат.",
        "tr": "Bu tur için isteğe bağlı ek hizmet."
    },
    "+ Add to Booking": {
        "ru": "+ Добавить к бронированию",
        "ky": "+ Брондоого кошуу",
        "tr": "+ Rezervasyona Ekle"
    },
    "Qty": {
        "ru": "Кол-во",
        "ky": "Саны",
        "tr": "Adet"
    },
    "No other tours are available right now.": {
        "ru": "Другие туры сейчас недоступны.",
        "ky": "Азырынча башка турлар жок.",
        "tr": "Şu anda başka tur bulunmamaktadır."
    },
    "Explore another available tour with us.": {
        "ru": "Откройте для себя ещё один доступный тур вместе с нами.",
        "ky": "Биз менен дагы бир жеткиликтүү турду ачыңыз.",
        "tr": "Bizimle mevcut bir başka turu keşfedin."
    },
    "Explore this tour": {
        "ru": "Подробнее о туре",
        "ky": "Тур тууралуу",
        "tr": "Bu turu incele"
    },
    "View tour →": {
        "ru": "Смотреть тур →",
        "ky": "Турду көрүү →",
        "tr": "Turu İncele →"
    },
    "Loading available dates...": {
        "ru": "Загрузка доступных дат...",
        "ky": "Жеткиликтүү даталар жүктөлүүдө...",
        "tr": "Müsait tarihler yükleniyor..."
    },
    "No dates currently available": {
        "ru": "Сейчас нет доступных дат",
        "ky": "Азырынча бош даталар жок",
        "tr": "Şu anda müsait tarih yok"
    },
    "No dates available. Please contact us.": {
        "ru": "Нет доступных дат. Пожалуйста, свяжитесь с нами.",
        "ky": "Жеткиликтүү даталар жок. Биз менен байланышыңыз.",
        "tr": "Müsait tarih yok. Lütfen bizimle iletişime geçin."
    },
    "Not specified": {
        "ru": "Не указано",
        "ky": "Көрсөтүлгөн эмес",
        "tr": "Belirtilmemiş"
    },
    "Discover this tour with Elaman Travel.": {
        "ru": "Откройте для себя этот тур вместе с Elaman Travel.",
        "ky": "Бул турду Elaman Travel менен бирге ачыңыз.",
        "tr": "Bu turu Elaman Travel ile keşfedin."
    },
    "Sary-Chelek biosphere exploration": {
        "ru": "Исследование биосферного заповедника Сары-Челек: 7 горных озёр, реликтовые ореховые леса и панорамы Тянь-Шаня.",
        "ky": "Сары-Челек биосфералык коругун изилдөө: 7 тоо көлү, реликт жаңгак токойлору жана Тянь-Шань панорамалары.",
        "tr": "Sarı-Çelek Biyosfer Rezervi keşfi: 7 dağ gölü, antik ceviz ormanları ve Tanrı Dağları manzaraları."
    },
    "Altitude:": {
        "ru": "Высота:",
        "ky": "Бийиктиги:",
        "tr": "Rakım:"
    },
    "Walking:": {
        "ru": "Пешком:",
        "ky": "Жөө басуу:",
        "tr": "Yürüyüş:"
    },
    "By vehicle:": {
        "ru": "На авто:",
        "ky": "Унаа менен:",
        "tr": "Araçla:"
    },
    "Stay:": {
        "ru": "Проживание:",
        "ky": "Түнөө:",
        "tr": "Konaklama:"
    },
    "Sending…": {
        "ru": "Отправка…",
        "ky": "Жөнөтүлүүдө…",
        "tr": "Gönderiliyor…"
    },
    "Submit": {
        "ru": "Отправить",
        "ky": "Жөнөтүү",
        "tr": "Gönder"
    },
    "Your booking request was saved. The team will contact you to confirm availability and price.": {
        "ru": "Ваша заявка на бронирование сохранена. Наша команда свяжется с вами для подтверждения мест и стоимости.",
        "ky": "Брондоо өтүнүчүңүз сакталды. Биздин команда орундарды жана бааны ырастоо үчүн сиз менен байланышат.",
        "tr": "Rezervasyon talebiniz kaydedildi. Ekibimiz müsaitlik ve fiyat onayı için sizinle iletişime geçecektir."
    },
    "Карта жүктөлүүдө...": {
        "en": "Loading map...",
        "ru": "Загрузка карты...",
        "ky": "Карта жүктөлүүдө...",
        "tr": "Harita yükleniyor..."
    },
    "Токтоочу жай": {
        "en": "Stopover Point",
        "ru": "Точка остановки",
        "ky": "Токтоочу жай",
        "tr": "Durak Noktası"
    },
    "Жол картасы": {
        "en": "Road Map",
        "ru": "Карта дорог",
        "ky": "Жол картасы",
        "tr": "Yol Haritası"
    },
    "Тоо рельефи (Топо)": {
        "en": "Mountain Terrain (Topo)",
        "ru": "Горный рельеф (Топо)",
        "ky": "Тоо рельефи (Топо)",
        "tr": "Dağ Rölyefi (Topo)"
    },
    "А чекити (Башталышы)": {
        "en": "Point A (Start)",
        "ru": "Точка А (Старт)",
        "ky": "А чекити (Башталышы)",
        "tr": "A Noktası (Başlangıç)"
    },
    "Б чекити (Аякташы)": {
        "en": "Point B (Finish)",
        "ru": "Точка Б (Финиш)",
        "ky": "Б чекити (Аякташы)",
        "tr": "B Noktası (Bitiş)"
    },
    "Кооз тоо жолдору": {
        "en": "Scenic mountain roads",
        "ru": "Живописные горные дороги",
        "ky": "Кооз тоо жолдору",
        "tr": "Manzaralı dağ yolları"
    },
    "350+ км": {
        "en": "350+ km",
        "ru": "350+ км",
        "ky": "350+ км",
        "tr": "350+ km"
    },
    "Ош шаары (Башталышы)": {
        "en": "Osh City (Start)",
        "ru": "г. Ош (Старт)",
        "ky": "Ош шаары (Башталышы)",
        "tr": "Oş Şehri (Başlangıç)"
    },
    "Сулайман-Тоо жана байыркы Ош базары": {
        "en": "Sulaiman-Too Sacred Mountain & ancient Osh Bazaar",
        "ru": "Священная гора Сулайман-Тоо и древний Ошский базар",
        "ky": "Сулайман-Тоо жана байыркы Ош базары",
        "tr": "Süleyman Dağı ve antik Oş Pazarı"
    },
    "Жалал-Абад минералдык суулары": {
        "en": "Jalal-Abad Mineral Springs",
        "ru": "Минеральные источники Джалал-Абада",
        "ky": "Жалал-Абад минералдык суулары",
        "tr": "Celal-Abad Mineral Kaynakları"
    },
    "Дарылык булактар жана түштүк тоолорунун этеги": {
        "en": "Healing mineral springs and southern mountain foothills",
        "ru": "Целебные источники и предгорья южных хребтов",
        "ky": "Дарылык булактар жана түштүк тоолорунун этеги",
        "tr": "Şifalı kaynaklar ve güney dağ etekleri"
    },
    "Сары-Челек биосфералык коругу": {
        "en": "Sary-Chelek Biosphere Reserve",
        "ru": "Биосферный заповедник Сары-Челек",
        "ky": "Сары-Челек биосфералык коругу",
        "tr": "Sarı-Çelek Biyosfer Rezervi"
    },
    "ЮНЕСКОнун биосфералык мурасы жана кооз көлдөр": {
        "en": "UNESCO Biosphere Heritage and pristine alpine lakes",
        "ru": "Биосферное наследие ЮНЕСКО и живописные озёра",
        "ky": "ЮНЕСКОнун биосфералык мурасы жана кооз көлдөр",
        "tr": "UNESCO Biyosfer Mirası ve eşsiz dağ gölleri"
    },
    "Аксы району": {
        "en": "Aksy District",
        "ru": "Аксыйский район",
        "ky": "Аксы району",
        "tr": "Aksı İlçesi"
    },
    "Ош шаары": {
        "en": "Osh City",
        "ru": "г. Ош",
        "ky": "Ош шаары",
        "tr": "Oş Şehri"
    },
    "Ош облусу": {
        "en": "Osh Region",
        "ru": "Ошская область",
        "ky": "Ош облусу",
        "tr": "Oş Bölgesi"
    },
    "Жалал-Абад": {
        "en": "Jalal-Abad",
        "ru": "Джалал-Абад",
        "ky": "Жалал-Абад",
        "tr": "Celal-Abad"
    },
    "Сары-Челек көлү": {
        "en": "Sary-Chelek Lake",
        "ru": "Озеро Сары-Челек",
        "ky": "Сары-Челек көлү",
        "tr": "Sarı-Çelek Gölü"
    },
    "Биосфералык корук": {
        "en": "Biosphere Reserve",
        "ru": "Биосферный заповедник",
        "ky": "Биосфералык корук",
        "tr": "Biyosfer Rezervi"
    },
    "Бишкек шаары": {
        "en": "Bishkek City",
        "ru": "г. Бишкек",
        "ky": "Бишкек шаары",
        "tr": "Bişkek Şehri"
    },
    "Бурана мунарасы": {
        "en": "Burana Tower",
        "ru": "Башня Бурана",
        "ky": "Бурана мунарасы",
        "tr": "Burana Kulesi"
    },
    "Кочкор айылы": {
        "en": "Kochkor Village",
        "ru": "Село Кочкор",
        "ky": "Кочкор айылы",
        "tr": "Koçkor Köyü"
    },
    "Сон-Көл жайлоосу": {
        "en": "Song-Kul Jailoo",
        "ru": "Джайлоо Сон-Куль",
        "ky": "Сон-Көл жайлоосу",
        "tr": "Song-Kul Yaylası"
    },
    "Ташкент": {
        "en": "Tashkent",
        "ru": "Ташкент",
        "ky": "Ташкент",
        "tr": "Taşkent"
    },
    "Самарканд": {
        "en": "Samarkand",
        "ru": "Самарканд",
        "ky": "Самарканд",
        "tr": "Semerkant"
    },
    "Бухара": {
        "en": "Bukhara",
        "ru": "Бухара",
        "ky": "Бухара",
        "tr": "Buhara"
    },
    "Бишкек": {
        "en": "Bishkek",
        "ru": "Бишкек",
        "ky": "Бишкек",
        "tr": "Bişkek"
    },
    "Чолпон-Ата": {
        "en": "Cholpon-Ata",
        "ru": "Чолпон-Ата",
        "ky": "Чолпон-Ата",
        "tr": "Çolpon-Ata"
    },
    "Каракол": {
        "en": "Karakol",
        "ru": "Каракол",
        "ky": "Каракол",
        "tr": "Karakol"
    },
    "Жети-Өгүз": {
        "en": "Jeti-Oguz",
        "ru": "Джети-Огуз",
        "ky": "Жети-Өгүз",
        "tr": "Ceti-Ögüz"
    },
    "Чүй": {
        "en": "Chuy Region",
        "ru": "Чуйская область",
        "ky": "Чүй",
        "tr": "Çuy Bölgesi"
    },
    "Токмок": {
        "en": "Tokmok",
        "ru": "Токмок",
        "ky": "Токмок",
        "tr": "Tokmok"
    },
    "Нарын": {
        "en": "Naryn",
        "ru": "Нарын",
        "ky": "Нарын",
        "tr": "Narın"
    },
    "Сон-Көл": {
        "en": "Song-Kul",
        "ru": "Сон-Куль",
        "ky": "Сон-Көл",
        "tr": "Song-Kul"
    },
    "Өзбекстан": {
        "en": "Uzbekistan",
        "ru": "Узбекистан",
        "ky": "Өзбекстан",
        "tr": "Özbekistan"
    },
    "Регистан аянты": {
        "en": "Registan Square",
        "ru": "Площадь Регистан",
        "ky": "Регистан аянты",
        "tr": "Registan Meydanı"
    },
    "Эски шаар": {
        "en": "Old Town",
        "ru": "Старый город",
        "ky": "Эски шаар",
        "tr": "Eski Şehir"
    },
    "Ысык-Көл": {
        "en": "Issyk-Kul",
        "ru": "Иссык-Куль",
        "ky": "Ысык-Көл",
        "tr": "Issık Göl"
    },
    "Турдун башталышы": {
        "en": "Start of the tour",
        "ru": "Начало тура",
        "ky": "Турдун башталышы",
        "tr": "Turun başlangıcı"
    },
    "Минералдык булактар жана түштүк тоолор": {
        "en": "Mineral springs and southern mountains",
        "ru": "Минеральные источники и южные горы",
        "ky": "Минералдык булактар жана түштүк тоолор",
        "tr": "Mineral kaynaklar ve güney dağları"
    },
    "Коруктун эң кооз жери": {
        "en": "Crown jewel of the biosphere reserve",
        "ru": "Жемчужина биосферного заповедника",
        "ky": "Коруктун эң кооз жери",
        "tr": "Biyosfer rezervinin en güzel noktası"
    },
    "Улуу Жибек Жолунун тарыхый мурасы": {
        "en": "Historical heritage of the Great Silk Road",
        "ru": "Историческое наследие Великого Шёлкового пути",
        "ky": "Улуу Жибек Жолунун тарыхый мурасы",
        "tr": "Büyük İpek Yolu'nun tarihi mirası"
    },
    "Улуттук шырдак өнөрканасы": {
        "en": "Traditional shyrdak felt carpet workshop",
        "ru": "Мастерская национальных войлочных ковров шырдак",
        "ky": "Улуттук шырдак өнөрканасы",
        "tr": "Geleneksel şırdak keçe halı atölyesi"
    },
    "3016 метр бийиктиктеги боз үй шаарчасы": {
        "en": "Yurt camp at 3,016 meters altitude",
        "ru": "Юрточный лагерь на высоте 3016 метров",
        "ky": "3016 метр бийиктиктеги боз үй шаарчасы",
        "tr": "3.016 metre rakımda yurt kampı"
    },
    "Чорсу базары жана метро": {
        "en": "Chorsu Bazaar & Tashkent Metro",
        "ru": "Базар Чорсу и метро Ташкента",
        "ky": "Чорсу базары жана метро",
        "tr": "Çorsu Pazarı ve Taşkent Metrosu"
    },
    "Улуу Жибек Жолунун бермети": {
        "en": "Pearl of the Great Silk Road",
        "ru": "Жемчужина Великого Шёлкового пути",
        "ky": "Улуу Жибек Жолунун бермети",
        "tr": "Büyük İpek Yolu'nun İncisi"
    },
    "Орто кылымдагы соода куполдору": {
        "en": "Medieval trading domes",
        "ru": "Средневековые торговые купола",
        "ky": "Орто кылымдагы соода куполдору",
        "tr": "Ortaçağ ticaret kubbeleri"
    },
    "Түндүк жээк жана петроглифтер": {
        "en": "Northern shore & ancient petroglyphs",
        "ru": "Северный берег и древние петроглифы",
        "ky": "Түндүк жээк жана петроглифтер",
        "tr": "Kuzey kıyısı ve antik petroglifler"
    },
    "Дунган мечити жана Ыйык Троица чиркөөсү": {
        "en": "Dungan Mosque & Holy Trinity Cathedral",
        "ru": "Дунганская мечеть и Свято-Троицкий собор",
        "ky": "Дунган мечити жана Ыйык Троица чиркөөсү",
        "tr": "Dungan Camii ve Kutsal Üçlü Katedrali"
    },
    "Кызыл аскалар жана Жарган жүрөк": {
        "en": "Red cliffs & Broken Heart rock",
        "ru": "Красные скалы и скала Разбитое сердце",
        "ky": "Кызыл аскалар жана Жарган жүрөк",
        "tr": "Kızıl kayalar ve Kırık Kalp kayası"
    },
    "Trekking": {
        "ru": "Треккинг",
        "ky": "Треккинг",
        "tr": "Doğa Yürüyüşü (Trekking)"
    },
    "Moderate": {
        "ru": "Средний",
        "ky": "Орточо",
        "tr": "Orta"
    },
    "Moderate / Challenging": {
        "ru": "Средний / Сложный",
        "ky": "Орточо / Татаал",
        "tr": "Orta / Zorlu"
    },
    "Easy / Moderate": {
        "ru": "Лёгкий / Средний",
        "ky": "Жеңил / Орточо",
        "tr": "Kolay / Orta"
    },
    "Warm (May – Oct)": {
        "ru": "Тёплый сезон (Май – Окт)",
        "ky": "Жылуу сезон (Май – Окт)",
        "tr": "Sıcak Sezon (May – Eki)"
    },
    "Spring & Autumn (Best: Sep–Nov)": {
        "ru": "Весна и Осень (Сен–Ноя)",
        "ky": "Жаз жана Күз (Сен–Ноя)",
        "tr": "İlkbahar & Sonbahar (Eyl–Kas)"
    },
    "All Year": {
        "ru": "Круглый год",
        "ky": "Жыл бою",
        "tr": "Yıl Boyu"
    },
    "Year Round": {
        "ru": "Круглый год",
        "ky": "Жыл бою",
        "tr": "Yıl Boyu"
    },
    "Тур по Сары-Челек (Sary-Chelek Biosphere Reserve)": {
        "en": "Sary-Chelek Biosphere Reserve Tour",
        "ru": "Тур по Сары-Челек (Sary-Chelek Biosphere Reserve)",
        "ky": "Сары-Челек биосфералык коругуна тур",
        "tr": "Sarı-Çelek Biyosfer Rezervi Turu"
    },
    "Issyk-Kul Lake & Canyons Explorer": {
        "ru": "Озеро Иссык-Куль и каньоны",
        "ky": "Ысык-Көл жана каньондор туру",
        "tr": "Issık Göl ve Kanyonlar Keşfi"
    },
    "Ala-Kul Alpine Lake Trekking Expedition": {
        "ru": "Треккинг-экспедиция к высокогорному озеру Ала-Куль",
        "ky": "Ала-Көл бийик тоолуу көлүнө треккинг-экспедиция",
        "tr": "Ala-Kul Dağ Gölü Trekking Ekspedisyonu"
    },
    "Classic Samarkand": {
        "ru": "Классический Самарканд",
        "ky": "Классикалык Самарканд",
        "tr": "Klasik Semerkant"
    },
    "Astana for the weekend": {
        "ru": "Астана на выходные",
        "ky": "Дем алыш күндөрү Астанага саякат",
        "tr": "Hafta Sonu Astana Turu"
    },
    "Kolsai and Kaindy": {
        "ru": "Озёра Кольсай и Каинды",
        "ky": "Көлсай жана Кайыңды көлдөрү",
        "tr": "Kolsay ve Kayındı Gölleri"
    },
    "Almaty and Charyn Canyon": {
        "ru": "Алматы и Чарынский каньон",
        "ky": "Алматы жана Чарын каньону",
        "tr": "Almatı ve Çarın Kanyonu"
    },
    "Son-Kul and the life of nomads": {
        "ru": "Сон-Куль и жизнь кочевников",
        "ky": "Соң-Көл жана көчмөндөр жашоосу",
        "tr": "Son-Göl ve Göçebe Yaşamı"
    },
    "Issyk-Kul and the Tien Shan mountains": {
        "ru": "Иссык-Куль и горы Тянь-Шаня",
        "ky": "Ысык-Көл жана Тянь-Шань тоолору",
        "tr": "Issık Göl ve Tanrı Dağları"
    },
    "Classic tour of Kyrgyzstan": {
        "ru": "Классический тур по Кыргызстану",
        "ky": "Кыргызстан боюнча классикалык тур",
        "tr": "Klasik Kırgızistan Turu"
    },
    "Sary-Chelek Biosphere Reserve is one of Central Asia’s most sacred and pristine ecological sanctuaries. Enclosed by the Chatkal mountain range, this alpine paradise is famed for its 7 sapphire lakes, ancient walnut forests, and rare flora and fauna.": {
        "ru": "Биосферный заповедник Сары-Челек — один из самых нетронутых и священных природных уголков Центральной Азии. Окружённый Чаткальским хребтом, этот горный рай славится 7 сапфировыми озёрами, реликтовыми ореховыми лесами и редкой флорой и фауной.",
        "ky": "Сары-Челек биосфералык коругу — Борбордук Азиядагы эң таза жана ыйык жаратылыш жайларынын бири. Чаткал тоо кыркасы менен курчалган бул тоо бейиши 7 көгілдір көлү, байыркы жаңгак токойлору жана сейрек кездешүүчү флора-фаунасы менен даңкталат.",
        "tr": "Sarı-Çelek Biyosfer Rezervi, Orta Asya'nın en el değmemiş ve kutsal ekolojik alanlarından biridir. Çatkal sıradağlarıyla çevrili bu dağ cenneti, 7 safir gölü, antik ceviz ormanları ve nadir flora ve faunasıyla ünlüdür."
    },
    "Known as the \"Pearl of Tien Shan\", Issyk-Kul is the second-largest alpine lake in the world. This circular journey combines northern shore resorts, crimson red sandstone canyons, alpine spruce gorges, and authentic nomadic eagle hunting traditions.": {
        "ru": "Известный как «Жемчужина Тянь-Шаня», Иссык-Куль — второе по величине высокогорное озеро в мире. Этот круговой маршрут сочетает курорты северного берега, красные каньоны, еловые ущелья и древние традиции охоты с беркутом.",
        "ky": "«Тянь-Шандын бермети» деп аталган Ысык-Көл — дүйнөдөгү чоңдугу боюнча экинчи бийик тоолуу көл. Бул айланма саякат түндүк жээктеги эс алуу жайларын, кызыл каньондорду, карагайлуу капчыгайларды жана мүнүшкөрлүк салтын камтыйт.",
        "tr": "\"Tanrı Dağları'nın İncisi\" olarak bilinen Issık Göl, dünyanın en büyük ikinci dağ gölüdür. Bu dairesel rota, kuzey kıyısı tatil beldelerini, kızıl kumtaşı kanyonlarını, ladin vadilerini ve otantik kartal avı geleneklerini birleştirir."
    },
    "Ascend to the world-famous Ala-Kul glacial lake perched at 3,560 meters altitude in the Terskey Alatau range. Cross a 3,914m mountain pass and reward yourself with natural thermal hot spring pools in the idyllic Altyn-Arashan valley.": {
        "ru": "Поднимитесь к всемирно известному ледниковому озеру Ала-Куль на высоте 3560 метров в хребте Терскей Ала-Тоо. Преодолейте перевал 3914 м и отдохните в природных горячих источниках живописной долины Алтын-Арашан.",
        "ky": "Терскей Ала-Тоо кыркасындагы 3560 метр бийиктикте жайгашкан атактуу Ала-Көл мөңгү көлүнө чыгыңыз. 3914 м ашуудан өтүп, кооз Алтын-Арашан өрөөнүндөгү табигый ысык булактарда эс алыңыз.",
        "tr": "Terskey Ala-Too sıradağlarında 3.560 metre rakımda yer alan dünyaca ünlü Ala-Kul buzul gölüne tırmanın. 3.914 metrelik dağ geçidini aşın ve huzurlu Altın-Araşan vadisindeki doğal termal sıcak su havuzlarında dinlenin."
    },
    "⭐ 100% Private Tour": {
        "ru": "⭐ 100% Индивидуальный тур",
        "ky": "⭐ 100% Жеке тур",
        "tr": "⭐ %100 Özel Tur"
},
    "⭐ 100% Private": {
        "ru": "⭐ 100% Индивидуальный",
        "ky": "⭐ 100% Жеке",
        "tr": "⭐ %100 Özel"
},
    "Book Private Tour:": {
        "ru": "Забронировать индивидуальный тур:",
        "ky": "Жеке турду ээлөө:",
        "tr": "Özel Tur Rezervasyonu Yap:"
},
    "Book Group Tour:": {
        "ru": "Забронировать групповой тур:",
        "ky": "Топтук турду ээлөө:",
        "tr": "Grup Turu Rezervasyonu Yap:"
},
    "⭐ Private Tour Reservation": {
        "ru": "⭐ Индивидуальная бронь",
        "ky": "⭐ Жеке тур брондоо",
        "tr": "⭐ Özel Tur Rezervasyonu"
},
    "Group Reservation": {
        "ru": "Групповая бронь",
        "ky": "Топтук брондоо",
        "tr": "Grup Rezervasyonu"
},
    "Preferred start date": {
        "ru": "Желаемая дата начала",
        "ky": "Башталуучу дата",
        "tr": "Tercih edilen başlangıç tarihi"
},
    "Flexible Dates": {
        "ru": "Гибкие даты",
        "ky": "Ыңгайлуу даталар",
        "tr": "Esnek Tarihler"
},
    "🚙 4x4 Included": {
        "ru": "🚙 Внедорожник 4x4 включен",
        "ky": "🚙 4x4 унаасы камтылган",
        "tr": "🚙 4x4 Araç Dahil"
},
    "per person / 4x4 & guide included": {
        "ru": "за человека / 4x4 и гид включены",
        "ky": "адам башына / 4x4 жана гид камтылган",
        "tr": "kişi başı / 4x4 ve rehber dahil"
},
    "From (group of 4+):": {
        "ru": "От (группа от 4 чел):",
        "ky": "Баасы (4+ адам):",
        "tr": "Fiyat (4+ kişilik grup):"
},
    "Have Questions?": {
        "en": "Have Questions?",
        "ru": "Есть вопросы?",
        "ky": "Суроолоруңуз барбы?",
        "tr": "Sorularınız mı var?"
    },
    "Let's Plan Your Journey Together.": {
        "en": "Let's Plan Your Journey Together.",
        "ru": "Давайте спланируем ваше путешествие вместе.",
        "ky": "Келиңиз, чогуу саякатыңызды пландайлы.",
        "tr": "Gelin birlikte seyahatinizi planlayalım."
    },
    "Duo (2 pers):": {
        "ru": "Вдвоем (2 чел):",
        "ky": "Эки адамга (2 киши):",
        "tr": "İki kişi (2 kişi):"
    },
    "/ pers · Solo:": {
        "en": "/ pers · Solo:",
        "ru": "/ чел · Соло:",
        "ky": "/ адам · Жалгыз:",
        "tr": "/ kişi · Tek kişi:"
    },
    "All Tours — Elaman Travel | Complete Central Asia Catalog": {
        "en": "All Tours — Elaman Travel | Complete Central Asia Catalog",
        "ru": "Все туры — Elaman Travel | Полный каталог туров по Центральной Азии",
        "ky": "Бардык турлар — Elaman Travel | Борбордук Азия боюнча толук турлар каталогу",
        "tr": "Tüm Turlar — Elaman Travel | Eksiksiz Orta Asya Tur Kataloğu"
    },
    "%100 Ücretsiz danışmanlık · İstenmeyen e-posta yok · WhatsApp ile anında yanıt": {
        "en": "100% Free consultation · No spam · Instant reply on WhatsApp",
        "ru": "100% бесплатная консультация · Без спама · Быстрый ответ в WhatsApp",
        "ky": "100% акысыз консультация · Спам жок · WhatsApp'та ыкчам жооп",
        "tr": "%100 Ücretsiz danışmanlık · Spam yok · WhatsApp ile anında yanıt"
    },
    "Choose your custom start date and group size. We will arrange dedicated 4x4 transport and a private guide exclusively for your party.": {
        "ru": "Выберите удобную дату старта и количество участников. Мы организуем персональный внедорожник 4x4 и опытного гида только для вашей компании.",
        "ky": "Өзүңүзгө ыңгайлуу баштоо күнүн жана адам санын тандаңыз. Биз сиздер үчүн атайын 4x4 унаасын жана жеке гидди даярдайбыз.",
        "tr": "Size özel başlangıç tarihini ve kişi sayısını seçin. Grubunuza özel 4x4 araç ve kişisel rehber tahsis edeceğiz."
    },
    "All Expeditions & Routes": {
            "en": "All Expeditions & Routes",
            "ru": "Все экспедиции и маршруты",
            "ky": "Бардык экспедициялар жана маршруттар",
            "tr": "Tüm Seferler ve Rotalar"
    },
    "All Tours & Expeditions": {
            "en": "All Tours & Expeditions",
            "ru": "Все туры и экспедиции",
            "ky": "Бардык турлар жана экспедициялар",
            "tr": "Tüm Turlar ve Seferler"
    },
    "Every route features certified expert guides, handpicked stays, and unforgettable Central Asian experiences": {
            "en": "Every route features certified expert guides, handpicked stays, and unforgettable Central Asian experiences",
            "ru": "Каждый маршрут включает сертифицированных гидов-экспертов, проверенные отели и незабываемые впечатления от Центральной Азии",
            "ky": "Ар бир маршрут сертификатталган эксперт гиддерди, тандалган конок үйлөрдү жана унутулгус Борбордук Азия тажрыйбасын камтыйт",
            "tr": "Her rota sertifikalı uzman rehberler, özenle seçilmiş konaklamalar ve unutulmaz Orta Asya deneyimleri sunar"
    },
    "Hard (Trekking & High peaks)": {
            "en": "Hard (Trekking & High peaks)",
            "ru": "Сложный (треккинг и горные вершины)",
            "ky": "Оор (Треккинг жана бийик чокулар)",
            "tr": "Zor (Doğa yürüyüşü ve yüksek zirveler)"
    },
    "all departures · Fixed dates & bespoke journeys": {
            "en": "all departures · Fixed dates & bespoke journeys",
            "ru": "все отправления · Фиксированные даты и индивидуальные маршруты",
            "ky": "бардык чыгуулар · Такталган даталар жана жеке саякаттар",
            "tr": "tüm çıkışlar · Sabit tarihler ve özel seyahatler"
    },
    "💡 Tip: Groups of 4+ save 25% per person! Includes private 4x4 & personal guide.": {
            "en": "💡 Tip: Groups of 4+ save 25% per person! Includes private 4x4 & personal guide.",
            "ru": "💡 Совет: Группы от 4 человек экономят 25% на человека! Включает личный внедорожник 4x4 и персонального гида.",
            "ky": "💡 Кеңеш: 4 адамдан турган топтор ар бир кишиге 25% үнөмдөшөт! Жеке 4x4 унаасы жана жеке гид камтылган.",
            "tr": "💡 İpucu: 4+ kişilik gruplar kişi başı %25 tasarruf eder! Özel 4x4 ve kişisel rehber dahildir."
    },
    "🚙 Duo (2 travelers)": {
            "en": "🚙 Duo (2 travelers)",
            "ru": "🚙 Дуэт (2 путешественника)",
            "ky": "🚙 Жуп (2 саякатчы)",
            "tr": "🚙 İkili (2 gezgin)"
    },
    "🚐 Small Group (3–4 travelers)": {
            "en": "🚐 Small Group (3–4 travelers)",
            "ru": "🚐 Малая группа (3–4 путешественника)",
            "ky": "🚐 Чакан топ (3–4 саякатчы)",
            "tr": "🚐 Küçük Grup (3–4 gezgin)"
    },
    "🚐 Standard Group (5–6 travelers)": {
            "en": "🚐 Standard Group (5–6 travelers)",
            "ru": "🚐 Стандартная группа (5–6 путешественников)",
            "ky": "🚐 Стандарттык топ (5–6 саякатчы)",
            "tr": "🚐 Standart Grup (5–6 gezgin)"
    },
    "🚐 Max Comfort (7–8 travelers)": {
            "en": "🚐 Max Comfort (7–8 travelers)",
            "ru": "🚐 Максимум комфорта (7–8 путешественников)",
            "ky": "🚐 Максималдуу ыңгайлуулук (7–8 саякатчы)",
            "tr": "🚐 Maksimum Konfor (7–8 gezgin)"
    },
    "🚙 Solo Explorer (1 traveler)": {
            "en": "🚙 Solo Explorer (1 traveler)",
            "ru": "🚙 Соло-путешественник (1 человек)",
            "ky": "🚙 Жалгыз саякатчы (1 адам)",
            "tr": "🚙 Tek Başına Gezgin (1 kişi)"
    },
    "Preferred start date": {
            "en": "Preferred start date",
            "ru": "Желаемая дата начала",
            "ky": "Каалаган баштоо күнү",
            "tr": "Tercih edilen başlangıç tarihi"
    },
    "Tour date": {
            "en": "Tour date",
            "ru": "Дата тура",
            "ky": "Турдун датасы",
            "tr": "Tur tarihi"
    },
    "Sending…": {
            "en": "Sending…",
            "ru": "Отправка…",
            "ky": "Жөнөтүлүүдө…",
            "tr": "Gönderiliyor…"
    },
    "Submitting...": {
            "en": "Submitting...",
            "ru": "Отправка...",
            "ky": "Жөнөтүлүүдө...",
            "tr": "Gönderiliyor..."
    },
    "✓ Request Submitted Successfully!": {
            "en": "✓ Request Submitted Successfully!",
            "ru": "✓ Заявка успешно отправлена!",
            "ky": "✓ Билдирме ийгиликтүү жөнөтүлдү!",
            "tr": "✓ Talep Başarıyla Gönderildi!"
    },
    "✓ Request Sent!": {
            "en": "✓ Request Sent!",
            "ru": "✓ Заявка отправлена!",
            "ky": "✓ Билдирме жөнөтүлдү!",
            "tr": "✓ Talep Gönderildi!"
    },
    "Price from": {
            "en": "Price from",
            "ru": "Цена от",
            "ky": "Баштапкы баасы",
            "tr": "Başlangıç fiyatı"
    },
    "per person / all inclusive": {
            "en": "per person / all inclusive",
            "ru": "на человека / все включено",
            "ky": "бир адамга / баары камтылган",
            "tr": "kişi başı / her şey dahil"
    },
    "per person / 4x4 & guide included": {
            "en": "per person / 4x4 & guide included",
            "ru": "на человека / 4x4 и гид включены",
            "ky": "бир адамга / 4x4 жана гид камтылган",
            "tr": "kişi başı / 4x4 ve rehber dahil"
    },
    "From (group of 4+):": {
            "en": "From (group of 4+):",
            "ru": "От (группа от 4 чел.):",
            "ky": "Баасы (4+ адамдан турган топ үчүн):",
            "tr": "Fiyat (4+ kişilik grup için):"
    },
    "1 – 8 people (Custom)": {
            "en": "1 – 8 people (Custom)",
            "ru": "1 – 8 человек (Индивидуально)",
            "ky": "1 – 8 адам (Жеке тандоо)",
            "tr": "1 – 8 kişi (Özel)"
    },
    "Кооз тоо жолдору": {
            "en": "Scenic Mountain Roads",
            "ru": "Живописные горные дороги",
            "ky": "Кооз тоо жолдору",
            "tr": "Manzaralı Dağ Yolları"
    },
    "Güncel tur bilgileri yüklenemedi. Eski kayıt gösteriliyor; backend sunucusunu kontrol edin.": {
            "en": "Could not load updated tour details. Showing cached data; please check backend server.",
            "ru": "Не удалось загрузить обновленные данные тура. Показаны сохраненные данные; проверьте сервер бэкенда.",
            "ky": "Турдун жаңы маалыматтары жүктөлбөй калды. Сакталган маалымат көрсөтүлүүдө; бэкенд серверин текшериңиз.",
            "tr": "Güncel tur bilgileri yüklenemedi. Eski kayıt gösteriliyor; backend sunucusunu kontrol edin."
    },
    "✨ 100% Match Ready!": {
            "en": "✨ 100% Match Ready!",
            "ru": "✨ 100% совпадение готово!",
            "ky": "✨ 100% туура келген тур даяр!",
            "tr": "✨ %100 Eşleşme Hazır!"
    },
    "Инстаграмдан көрүү ↗": {
            "en": "View on Instagram ↗",
            "ru": "Смотреть в Instagram ↗",
            "ky": "Инстаграмдан көрүү ↗",
            "tr": "Instagram'da Gör ↗"
    },
    "Есть вопросы?": {
            "en": "Have questions?",
            "ru": "Есть вопросы?",
            "ky": "Суроолоруңуз барбы?",
            "tr": "Sorularınız mı var?"
    },
    "Давайте спланируем": {
            "en": "Let's plan",
            "ru": "Давайте спланируем",
            "ky": "Келиңиз, чогуу",
            "tr": "Gelin birlikte"
    },
    "ваше": {
            "en": "your",
            "ru": "ваше",
            "ky": "сиздин",
            "tr": "hayalinizdeki"
    },
    "путешествие вместе.": {
            "en": "journey together.",
            "ru": "путешествие вместе.",
            "ky": "саякатыңызды пландайлы.",
            "tr": "seyahati planlayalım."
    },
    "Свяжитесь с нами": {
            "en": "Contact Us",
            "ru": "Свяжитесь с нами",
            "ky": "Биз менен байланышыңыз",
            "tr": "Bize Ulaşın"
    },
    "Написать сейчас": {
            "en": "Chat Now",
            "ru": "Написать сейчас",
            "ky": "Азыр жазуу",
            "tr": "Şimdi Yazın"
    },
    "Запросить расчет тура": {
            "en": "Request Tour Quote",
            "ru": "Запросить расчет тура",
            "ky": "Турдун баасын суроо",
            "tr": "Tur Fiyatı Talep Et"
    },
    "Заполните ваши пожелания к поездке, и наш старший координатор свяжется с вами в течение 15 минут.": {
            "en": "Fill in your trip preferences, and our senior coordinator will contact you within 15 minutes.",
            "ru": "Заполните ваши пожелания к поездке, и наш старший координатор свяжется с вами в течение 15 минут.",
            "ky": "Саякатка болгон каалоолоруңузду жазыңыз, биздин улук координатор сиз менен 15 мүнөттүн ичинде байланышат.",
            "tr": "Seyahat tercihlerinizi doldurun, kıdemli koordinatörümüz 15 dakika içinde sizinle iletişime geçsin."
    },
    "Полное имя": {
            "en": "Full Name",
            "ru": "Полное имя",
            "ky": "Толук аты-жөнүңүз",
            "tr": "Adınız Soyadınız"
    },
    "Ваш Email": {
            "en": "Your Email",
            "ru": "Ваш Email",
            "ky": "Сиздин Email",
            "tr": "E-postanız"
    },
    "Сообщение (необязательно)": {
            "en": "Message (optional)",
            "ru": "Сообщение (необязательно)",
            "ky": "Билдирүү (милдеттүү эмес)",
            "tr": "Mesaj (isteğe bağlı)"
    },
    "✓ Заявка успешно отправлена! Мы свяжемся с вами в течение 15 минут.": {
            "en": "✓ Request submitted successfully! We will contact you within 15 minutes.",
            "ru": "✓ Заявка успешно отправлена! Мы свяжемся с вами в течение 15 минут.",
            "ky": "✓ Билдирүү ийгиликтүү жөнөтүлдү! Биз сиз менен 15 мүнөттүн ичинде байланышабыз.",
            "tr": "✓ Talebiniz başarıyla alındı! 15 dakika içinde sizinle iletişime geçeceğiz."
    },
    "Отправить заявку": {
            "en": "Submit Request",
            "ru": "Отправить заявку",
            "ky": "Билдирмени жөнөтүү",
            "tr": "Talebi Gönder"
    },
    "Бишкек шаары, Чүй проспектиси 124": {
            "en": "Bishkek, 124 Chuy Avenue",
            "ru": "г. Бишкек, пр. Чуй 124",
            "ky": "Бишкек шаары, Чүй проспектиси 124",
            "tr": "Bişkek, Çüy Caddesi 124"
    },
    "Дүйшөмбү - Ишемби: 09:00 - 19:00": {
            "en": "Monday - Saturday: 09:00 - 19:00",
            "ru": "Понедельник - Суббота: 09:00 - 19:00",
            "ky": "Дүйшөмбү - Ишемби: 09:00 - 19:00",
            "tr": "Pazartesi - Cumartesi: 09:00 - 19:00"
    },
    "Мгновенный чат в WhatsApp": {
            "en": "Instant WhatsApp Chat",
            "ru": "Мгновенный чат в WhatsApp",
            "ky": "WhatsApp аркылуу ыкчам чат",
            "tr": "Anında WhatsApp Sohbeti"
    },
    "7/24 Seyahat Desteği": {
            "en": "24/7 Travel Support",
            "ru": "Круглосуточная поддержка 24/7",
            "ky": "24/7 Саякат колдоосу",
            "tr": "7/24 Seyahat Desteği"
    },
    "Bu gezilecek yerleri": {
            "en": "Want to combine",
            "ru": "Хотите объединить",
            "ky": "Бул кооз жерлерди",
            "tr": "Bu gezilecek yerleri"
    },
    "tek bir turda": {
            "en": "these attractions",
            "ru": "эти достопримечательности",
            "ky": "бир турга",
            "tr": "tek bir turda"
    },
    "birleştirmek ister misiniz?": {
            "en": "into a single tour?",
            "ru": "в один незабываемый тур?",
            "ky": "бириктирүүнү каалайсызбы?",
            "tr": "birleştirmek ister misiniz?"
    },
    "Seyahat tasarımcılarımız bu öne çıkan yerlerden herhangi birini konforlu ulaşım ve yerel uzman rehberlerle kusursuz bir grup veya özel rotada birleştirebilir.": {
            "en": "Our travel designers can combine any of these highlights into a seamless group or private itinerary with comfortable 4x4 transport and local expert guides.",
            "ru": "Наши дизайнеры путешествий могут объединить любые из этих локаций в идеальный групповой или индивидуальный маршрут с комфортным транспортом 4x4 и местными опытными гидами.",
            "ky": "Биздин саякат адистерибиз бул кооз жерлердин каалаганын ыңгайлуу 4x4 унаасы жана жергиликтүү тажрыйбалуу гиддер менен бир кемчиликсиз топто же жеке маршрутта бириктирип бере алышат.",
            "tr": "Seyahat tasarımcılarımız bu öne çıkan yerlerden herhangi birini konforlu ulaşım ve yerel uzman rehberlerle kusursuz bir grup veya özel rotada birleştirebilir."
    },
    "Anında WhatsApp Yardımı": {
            "en": "Instant WhatsApp Advice",
            "ru": "Мгновенная помощь в WhatsApp",
            "ky": "WhatsApp аркылуу ыкчам жардам",
            "tr": "Anında WhatsApp Yardımı"
    },
    "Şimdi Yazın": {
            "en": "Chat Now",
            "ru": "Написать сейчас",
            "ky": "Азыр жазуу",
            "tr": "Şimdi Yazın"
    },
    "Doğrudan iletişim": {
            "en": "Direct contacts",
            "ru": "Прямые контакты",
            "ky": "Түз байланыштар",
            "tr": "Doğrudan iletişim"
    },
    "Bişkek, Kırgızistan / Orta Asya": {
            "en": "Bishkek, Kyrgyzstan / Central Asia Hub",
            "ru": "Бишкек, Кыргызстан / Хаб Центральной Азии",
            "ky": "Бишкек шаары, Кыргызстан / Борбордук Азия хабы",
            "tr": "Bişkek, Kırgızistan / Orta Asya"
    },
    "Hızlı Talep": {
            "en": "Quick Request",
            "ru": "Быстрая заявка",
            "ky": "Ыкчам суроо-талап",
            "tr": "Hızlı Talep"
    },
    "Özel Rota Sorgusu": {
            "en": "Custom Route Inquiry",
            "ru": "Запрос индивидуального маршрута",
            "ky": "Жеке маршрут сурамы",
            "tr": "Özel Rota Sorgusu"
    },
    "Hangi yerleri görmeyi hayal ettiğinizi bize söyleyin. Sürüş süreleri ve fiyatlandırma ile optimize edilmiş bir rota programı hazırlayalım.": {
            "en": "Tell us which places you dream of visiting. We will prepare an optimized route schedule with drive times and transparent pricing.",
            "ru": "Расскажите нам, какие места вы мечтаете увидеть. Мы подготовим оптимизированную программу маршрута со временем в пути и прозрачным расчетом стоимости.",
            "ky": "Кайсы жерлерди көрүүнү кыялданып жатканыңызды айтыңыз. Биз жол убактысы жана так баасы менен ыңгайлуу маршрут программасын түзүп беребиз.",
            "tr": "Hangi yerleri görmeyi hayal ettiğinizi bize söyleyin. Sürüş süreleri ve fiyatlandırma ile optimize edilmiş bir rota programı hazırlayalım."
    },
    "Adınız Soyadınız": {
            "en": "Full Name",
            "ru": "Полное имя",
            "ky": "Толук аты-жөнүңүз",
            "tr": "Adınız Soyadınız"
    },
    "E-posta Adresi": {
            "en": "Email Address",
            "ru": "Электронная почта",
            "ky": "Электрондук почта",
            "tr": "E-posta Adresi"
    },
    "Mesaj (isteğe bağlı)": {
            "en": "Message (optional)",
            "ru": "Сообщение (необязательно)",
            "ky": "Билдирүү (милдеттүү эмес)",
            "tr": "Mesaj (isteğe bağlı)"
    },
    "✓ Talebiniz başarıyla alındı! 15 dakika içinde sizinle iletişime geçeceğiz.": {
            "en": "✓ Request submitted successfully! We will contact you within 15 minutes.",
            "ru": "✓ Заявка успешно отправлена! Мы свяжемся с вами в течение 15 минут.",
            "ky": "✓ Билдирүү ийгиликтүү жөнөтүлдү! Биз сиз менен 15 мүнөттүн ичинде байланышабыз.",
            "tr": "✓ Talebiniz başarıyla alındı! 15 dakika içinde sizinle iletişime geçeceğiz."
    },
    "Gezilecek Yerler Talebini Gönder": {
            "en": "Submit Route Inquiry",
            "ru": "Отправить запрос маршрута",
            "ky": "Маршрут сурамын жөнөтүү",
            "tr": "Gezilecek Yerler Talebini Gönder"
    },
    "🏔 Лучший тур в горы": {
            "en": "🏔 Best Mountain Tour",
            "ru": "🏔 Лучший тур в горы",
            "ky": "🏔 Эң мыкты тоо туру",
            "tr": "🏔 En İyi Dağ Turu"
    },
    "🕌 Шелковый путь & Самарканд": {
            "en": "🕌 Silk Road & Samarkand",
            "ru": "🕌 Шелковый путь & Самарканд",
            "ky": "🕌 Жибек Жолу жана Самарканд",
            "tr": "🕌 İpek Yolu ve Semerkant"
    },
    "🎒 Что взять в поездку?": {
            "en": "🎒 What to pack for the trip?",
            "ru": "🎒 Что взять в поездку?",
            "ky": "🎒 Сапарга эмнелерди алуу керек?",
            "tr": "🎒 Seyahate ne alınmalı?"
    },
    "💰 Туры до $600 USD": {
            "en": "💰 Tours under $600 USD",
            "ru": "💰 Туры до $600 USD",
            "ky": "💰 $600 USD чейинки турлар",
            "tr": "💰 $600 USD altı turlar"
    },
    "☀️ Сезон & Погода": {
            "en": "☀️ Season & Weather",
            "ru": "☀️ Сезон & Погода",
            "ky": "☀️ Сезон жана аба ырайы",
            "tr": "☀️ Sezon ve Hava Durumu"
    },
    "🐎 Юрты & Кочевники": {
            "en": "🐎 Yurts & Nomads",
            "ru": "🐎 Юрты & Кочевники",
            "ky": "🐎 Боз үйлөр жана көчмөндөр",
            "tr": "🐎 Yurtlar ve Göçebeler"
    },
    "Я знаю всё о маршрутах по Кыргызстану, Узбекистану и Казахстану! Нажмите любую подсказку выше или напишите свой вопрос: я подскажу лучший тур, расскажу о погоде, ценах или помогу составить индивидуальный план поездки.": {
            "en": "I know everything about routes in Kyrgyzstan, Uzbekistan, and Kazakhstan! Click any prompt above or type your question: I will suggest the best tour, share details on weather and prices, or help craft a bespoke itinerary.",
            "ru": "Я знаю всё о маршрутах по Кыргызстану, Узбекистану и Казахстану! Нажмите любую подсказку выше или напишите свой вопрос: я подскажу лучший тур, расскажу о погоде, ценах или помогу составить индивидуальный план поездки.",
            "ky": "Мен Кыргызстан, Өзбекстан жана Казакстан боюнча бардык маршруттарды билем! Жогорудагы каалаган суроону басыңыз же өз сурооңузду жазыңыз: мен эң сонун турду сунуштап, аба ырайы, баалар тууралуу айтып берем же жеке саякат планын түзүүгө жардам берем.",
            "tr": "Kırgızistan, Özbekistan ve Kazakistan rotaları hakkında her şeyi biliyorum! Yukarıdaki ipuçlarından birine tıklayın veya sorunuzu yazın: en iyi turu önereyim, hava durumu ve fiyatlar hakkında bilgi vereyim veya özel bir seyahat planı oluşturmanıza yardımcı olayım."
    },
    "Отправить": {
            "en": "Send",
            "ru": "Отправить",
            "ky": "Жөнөтүү",
            "tr": "Gönder"
    },
    "Орто Азия Берметтерин саякаттоо!": {
        "en": "Explore the Pearls of Central Asia!",
        "ru": "Путешествие по жемчужинам Центральной Азии!",
        "ky": "Орто Азия Берметтерин саякаттоо!",
        "tr": "Orta Asya İncilerini Keşfedin!"
    },
    "Орто Азия Берметтерин саякаттоо": {
        "en": "Explore the Pearls of Central Asia",
        "ru": "Путешествие по жемчужинам Центральной Азии",
        "ky": "Орто Азия Берметтерин саякаттоо",
        "tr": "Orta Asya İncilerini Keşfedin"
    },
    "Орто Азия берметтерин саякаттоо!": {
        "en": "Explore the Pearls of Central Asia!",
        "ru": "Путешествие по жемчужинам Центральной Азии!",
        "ky": "Орто Азия берметтерин саякаттоо!",
        "tr": "Orta Asya İncilerini Keşfedin!"
    },
    "Орто Азия берметтерин саякаттоо": {
        "en": "Explore the Pearls of Central Asia",
        "ru": "Путешествие по жемчужинам Центральной Азии",
        "ky": "Орто Азия берметтерин саякаттоо",
        "tr": "Orta Asya İncilerini Keşfedin"
    },
    "Берметтерин саякаттоо!": {
        "en": "Explore the Pearls!",
        "ru": "Путешествуйте по жемчужинам!",
        "ky": "Берметтерин саякаттоо!",
        "tr": "İncilerini Keşfedin!"
    },
    "Берметтерин саякаттоо": {
        "en": "Explore the Pearls",
        "ru": "Путешествуйте по жемчужинам",
        "ky": "Берметтерин саякаттоо",
        "tr": "İncilerini Keşfedin"
    },
    "Explore the Pearls of Central Asia!": {
        "en": "Explore the Pearls of Central Asia!",
        "ru": "Путешествие по жемчужинам Центральной Азии!",
        "ky": "Орто Азия Берметтерин саякаттоо!",
        "tr": "Orta Asya İncilerini Keşfedin!"
    },
    "Explore the Pearls of Central Asia": {
        "en": "Explore the Pearls of Central Asia",
        "ru": "Путешествие по жемчужинам Центральной Азии",
        "ky": "Орто Азия Берметтерин саякаттоо",
        "tr": "Orta Asya İncilerini Keşfedin"
    },
    "Orta Asya İncilerini Keşfedin!": {
        "en": "Explore the Pearls of Central Asia!",
        "ru": "Путешествие по жемчужинам Центральной Азии!",
        "ky": "Орто Азия Берметтерин саякаттоо!",
        "tr": "Orta Asya İncilerini Keşfedin!"
    },
    "Orta Asya İncilerini Keşfedin": {
        "en": "Explore the Pearls of Central Asia",
        "ru": "Путешествие по жемчужинам Центральной Азии",
        "ky": "Орто Азия Берметтерин саякаттоо",
        "tr": "Orta Asya İncilerini Keşfedin"
    },
    "Путешествие по жемчужинам Центральной Азии!": {
        "en": "Explore the Pearls of Central Asia!",
        "ru": "Путешествие по жемчужинам Центральной Азии!",
        "ky": "Орто Азия Берметтерин саякаттоо!",
        "tr": "Orta Asya İncilerini Keşfedin!"
    },
    "Путешествие по жемчужинам Центральной Азии": {
        "en": "Explore the Pearls of Central Asia",
        "ru": "Путешествие по жемчужинам Центральной Азии",
        "ky": "Орто Азия Берметтерин саякаттоо",
        "tr": "Orta Asya İncilerini Keşfedin"
    },
    "The world's second-largest alpine lake, surrounded by snow-dusted Tien Shan peaks. Known as the \"Warm Lake\" because it never freezes even in bitter winter cold.": {
        "en": "The world's second-largest alpine lake, surrounded by snow-dusted Tien Shan peaks. Known as the \"Warm Lake\" because it never freezes even in bitter winter cold.",
        "ru": "Второе по величине высокогорное озеро в мире, окруженное заснеженными вершинами Тянь-Шаня. Называется «Теплым озером», потому что никогда не замерзает даже в суровые зимние морозы.",
        "ky": "Тянь-Шаньдын карлуу чокулары менен курчалган дүйнөдөгү экинчи чоң бийик тоолуу көл. Кыштын ызгаарында да тоңбогондуктан «Жылуу көл» деп аталат.",
        "tr": "Tanrı Dağları'nın karlı zirveleriyle çevrili dünyanın en büyük ikinci dağ gölü. En sert kış soğuklarında bile asla donmadığı için 'Sıcak Göl' olarak bilinir."
    },
    "The \"Pearl of Tien Shan\". Year-round ice-free lake at 1,607m altitude surrounded by thermal springs, red canyons, and alpine valleys.": {
        "en": "The \"Pearl of Tien Shan\". Year-round ice-free lake at 1,607m altitude surrounded by thermal springs, red canyons, and alpine valleys.",
        "ru": "«Жемчужина Тянь-Шаня». Незамерзающее круглый год озеро на высоте 1607 м, окруженное термальными источниками, красными каньонами и альпийскими долинами.",
        "ky": "«Теңир-Тоо бермети». Термалдык булактар, кызыл каньондор жана альп өрөөндөрү менен курчалган 1607 м бийиктиктеги тоңбогон көл.",
        "tr": "Tanrı Dağları'nın İncisi. Termal kaplıcalar, kızıl kanyonlar ve dağ vadileriyle çevrili, 1.607 m rakımda yıl boyu donmayan göl."
    },
    "The Serene Lake Escape tour was beyond words. Everything ran like clockwork, from comfortable luxury transfers to breathtaking camping spots.": {
        "en": "The Serene Lake Escape tour was beyond words. Everything ran like clockwork, from comfortable luxury transfers to breathtaking camping spots.",
        "ru": "Тур к безмятежному озеру превзошел все ожидания. Всё прошло как по часам — от комфортного трансфера до захватывающих мест для кемпинга.",
        "ky": "Көлгө болгон тур бардык күтүүлөрдөн ашып түштү. Баары так уюштурулган — ыңгайлуу унаалардан баштап укмуштуудай кооз кемпинг жайларына чейин.",
        "tr": "Huzurlu Göl Kaçamağı turu kelimelerle anlatılamazdı. Konforlu transferlerden nefes kesici kamp alanlarına kadar her şey saat gibi kusursuz işledi."
    },
    "Booking with Elaman Travel was the best decision. The local guides were deeply knowledgeable, polite, and made sure our safety was always #1.": {
        "en": "Booking with Elaman Travel was the best decision. The local guides were deeply knowledgeable, polite, and made sure our safety was always #1.",
        "ru": "Бронирование с Elaman Travel было лучшим решением. Местные гиды были очень эрудированными, вежливыми и ставили безопасность превыше всего.",
        "ky": "Elaman Travel менен сапарга чыгуу эң туура чечим болду. Жергиликтүү гиддер абдан билимдүү, сылык жана коопсуздугубузду дайыма биринчи орунга коюшту.",
        "tr": "Elaman Travel ile rezervasyon yapmak en iyi karardı. Yerel rehberler son derece bilgili, kibardı ve güvenliğimizi her zaman bir numaralı öncelik yaptı."
    },
    "The Silk Road tour changed my perspective on Central Asia. Breathtaking historical architecture, friendly hospitality, and delicious authentic meals.": {
        "en": "The Silk Road tour changed my perspective on Central Asia. Breathtaking historical architecture, friendly hospitality, and delicious authentic meals.",
        "ru": "Тур по Шелковому пути изменил мой взгляд на Центральную Азию. Захватывающая дух историческая архитектура, искреннее гостеприимство и вкуснейшая национальная кухня.",
        "ky": "Жибек Жолу туру Борбордук Азияга болгон көз карашымды өзгөрттү. Тарыхый керемет архитектура, жылуу меймандостук жана даамдуу улуттук тамактар.",
        "tr": "İpek Yolu turu Orta Asya'ya bakış açımı değiştirdi. Nefes kesici tarihi mimari, samimi misafirperverlik ve lezzetli otantik yemekler."
    },
    "Oriental bazaars of Uzbekistan": {
        "en": "Oriental bazaars of Uzbekistan",
        "ru": "Восточные базары Узбекистана",
        "ky": "Өзбекстандын чыгыш базарлары",
        "tr": "Özbekistan'ın Doğu Pazarları"
    },
    "Up to 10": {
        "en": "Up to 10",
        "ru": "До 10",
        "ky": "10го чейин",
        "tr": "10 kişiye kadar"
    },
    "Elaman Travel KG": {
        "en": "Elaman Travel KG",
        "ru": "Elaman Travel KG",
        "ky": "Elaman Travel KG",
        "tr": "Elaman Travel KG"
    },
    "30% deposit required": {
        "en": "30% deposit required",
        "ru": "Требуется депозит 30%",
        "ky": "30% алдын ала төлөм талап кылынат",
        "tr": "%30 ön ödeme gereklidir"
    },
    "About us)))": {
        "en": "About us",
        "ru": "О нас",
        "ky": "Биз жөнүндө",
        "tr": "Hakkımızda"
    },
    "About Us)))": {
        "en": "About Us",
        "ru": "О нас",
        "ky": "Биз жөнүндө",
        "tr": "Hakkımızda"
    },
    "Our Story)))": {
        "en": "Our Story",
        "ru": "О компании",
        "ky": "Биздин баян",
        "tr": "Hikayemiz"
    },
    "Our story)))": {
        "en": "Our story",
        "ru": "О компании",
        "ky": "Биздин баян",
        "tr": "Hikayemiz"
    },
    "Борбордук Азиянын жүрөгүндө?": {
        "en": "In the heart of Central Asia?",
        "ru": "В самом сердце Центральной Азии?",
        "ky": "Борбордук Азиянын жүрөгүндө?",
        "tr": "Orta Asya'nın Kalbinde mi?"
    },
    "Борбордук Азиянын жүрөгүндө": {
        "en": "In the heart of Central Asia",
        "ru": "В самом сердце Центральной Азии",
        "ky": "Борбордук Азиянын жүрөгүндө",
        "tr": "Orta Asya'nın Kalbinde"
    },
    "Orta Asya'nın Kalbinde mi?": {
        "en": "In the heart of Central Asia?",
        "ru": "В самом сердце Центральной Азии?",
        "ky": "Борбордук Азиянын жүрөгүндө?",
        "tr": "Orta Asya'nın Kalbinde mi?"
    },
    "In the heart of Central Asia?": {
        "en": "In the heart of Central Asia?",
        "ru": "В самом сердце Центральной Азии?",
        "ky": "Борбордук Азиянын жүрөгүндө?",
        "tr": "Orta Asya'nın Kalbinde mi?"
    },
    "В самом сердце Центральной Азии?": {
        "en": "In the heart of Central Asia?",
        "ru": "В самом сердце Центральной Азии?",
        "ky": "Борбордук Азиянын жүрөгүндө?",
        "tr": "Orta Asya'nın Kalbinde mi?"
    },
    "Кыргызстан (Кыргыз Республикасы) — Борбордук Азиянын жүрөгүндө, Тянь-Шань жана Памир-Алай тоо системаларынын кучагында жайгашкан эгемендүү мамлекет. Өлкө түндүктөн Казакстан, батыштан Өзбекстан, түштүк-батыштан Тажикстан жана чыгыштан Кытай Эл Республикасы менен чектешет. Кыргызстан — өзүнүн тунук жаратылышы, бийик тоолору, бай көчмөн маданияты жана меймандостугу менен белгилүү.": {
        "en": "Kyrgyzstan (Kyrgyz Republic) is a sovereign nation in the heart of Central Asia, embraced by the Tien Shan and Pamir-Alay mountain ranges. The country borders Kazakhstan to the north, Uzbekistan to the west, Tajikistan to the southwest, and the People's Republic of China to the east. Kyrgyzstan is renowned for its pristine natural beauty, soaring alpine peaks, rich nomadic culture, and warm hospitality.",
        "ru": "Кыргызстан (Кыргызская Республика) — суверенное государство в самом сердце Центральной Азии, расположенное в объятиях горных систем Тянь-Шаня и Памир-Алая. На севере страна граничит с Казахстаном, на западе — с Узбекистаном, на юго-западе — с Таджикистаном, а на востоке — с Китайской Народной Республикой. Кыргызстан славится своей первозданной природой, величественными горами, богатой кочевой культурой и радушным гостеприимством.",
        "ky": "Кыргызстан (Кыргыз Республикасы) — Борбордук Азиянын жүрөгүндө, Тянь-Шань жана Памир-Алай тоо системаларынын кучагында жайгашкан эгемендүү мамлекет. Өлкө түндүктөн Казакстан, батыштан Өзбекстан, түштүк-батыштан Тажикстан жана чыгыштан Кытай Эл Республикасы менен чектешет. Кыргызстан — өзүнүн тунук жаратылышы, бийик тоолору, бай көчмөн маданияты жана меймандостугу менен белгилүү.",
        "tr": "Kırgızistan (Kırgız Cumhuriyeti) — Orta Asya'nın kalbinde, Tanrı Dağları ve Pamir-Alay sıradağlarının kucağında yer alan bağımsız bir devlettir. Ülke kuzeyde Kazakistan, batıda Özbekistan, güneybatıda Tacikistan ve doğuda Çin Halk Cumhuriyeti ile sınır komşusudur. Kırgızistan; el değmemiş berrak doğası, görkemli dağları, zengin göçebe kültürü ve sıcak misafirperverliği ile tanınır."
    },
    "Kırgızistan (Kırgız Cumhuriyeti) — Orta Asya'nın kalbinde, Tanrı Dağları ve Pamir-Alay sıradağlarının kucağında yer alan bağımsız bir devlettir. Ülke kuzeyde Kazakistan, batıda Özbekistan, güneybatıda Tacikistan ve doğuda Çin Halk Cumhuriyeti ile sınır komşusudur. Kırgızistan; el değmemiş berrak doğası, görkemli dağları, zengin göçebe kültürü ve sıcak misafirperverliği ile tanınır.": {
        "en": "Kyrgyzstan (Kyrgyz Republic) is a sovereign nation in the heart of Central Asia, embraced by the Tien Shan and Pamir-Alay mountain ranges. The country borders Kazakhstan to the north, Uzbekistan to the west, Tajikistan to the southwest, and the People's Republic of China to the east. Kyrgyzstan is renowned for its pristine natural beauty, soaring alpine peaks, rich nomadic culture, and warm hospitality.",
        "ru": "Кыргызстан (Кыргызская Республика) — суверенное государство в самом сердце Центральной Азии, расположенное в объятиях горных систем Тянь-Шаня и Памир-Алая. На севере страна граничит с Казахстаном, на западе — с Узбекистаном, на юго-западе — с Таджикистаном, а на востоке — с Китайской Народной Республикой. Кыргызстан славится своей первозданной природой, величественными горами, богатой кочевой культурой и радушным гостеприимством.",
        "ky": "Кыргызстан (Кыргыз Республикасы) — Борбордук Азиянын жүрөгүндө, Тянь-Шань жана Памир-Алай тоо системаларынын кучагында жайгашкан эгемендүү мамлекет. Өлкө түндүктөн Казакстан, батыштан Өзбекстан, түштүк-батыштан Тажикстан жана чыгыштан Кытай Эл Республикасы менен чектешет. Кыргызстан — өзүнүн тунук жаратылышы, бийик тоолору, бай көчмөн маданияты жана меймандостугу менен белгилүү.",
        "tr": "Kırgızistan (Kırgız Cumhuriyeti) — Orta Asya'nın kalbinde, Tanrı Dağları ve Pamir-Alay sıradağlarının kucağında yer alan bağımsız bir devlettir. Ülke kuzeyde Kazakistan, batıda Özbekistan, güneybatıda Tacikistan ve doğuda Çin Halk Cumhuriyeti ile sınır komşusudur. Kırgızistan; el değmemiş berrak doğası, görkemli dağları, zengin göçebe kültürü ve sıcak misafirperverliği ile tanınır."
    },
    "Kırgızistan (Кыргыз Республикасы) — Борбордук Азиянын жүрөгүндө, Tanrı Dağları ve Памир-Алай тоо системаларынын кучагында жайгашкан эгемендүү мамлекет. Өлкө түндүктөн Kazakistan, батыштан Özbekistan, түштүк-батыштан Тажикстан ve чыгыштан Кытай Эл Республикасы менен чектешет. Kırgızistan — өзүнүн тунук жаратылышы, бийик Dağları, бай көчмөн маданияты ve меймандостугу менен белгилүү.": {
        "en": "Kyrgyzstan (Kyrgyz Republic) is a sovereign nation in the heart of Central Asia, embraced by the Tien Shan and Pamir-Alay mountain ranges. The country borders Kazakhstan to the north, Uzbekistan to the west, Tajikistan to the southwest, and the People's Republic of China to the east. Kyrgyzstan is renowned for its pristine natural beauty, soaring alpine peaks, rich nomadic culture, and warm hospitality.",
        "ru": "Кыргызстан (Кыргызская Республика) — суверенное государство в самом сердце Центральной Азии, расположенное в объятиях горных систем Тянь-Шаня и Памир-Алая. На севере страна граничит с Казахстаном, на западе — с Узбекистаном, на юго-западе — с Таджикистаном, а на востоке — с Китайской Народной Республикой. Кыргызстан славится своей первозданной природой, величественными горами, богатой кочевой культурой и радушным гостеприимством.",
        "ky": "Кыргызстан (Кыргыз Республикасы) — Борбордук Азиянын жүрөгүндө, Тянь-Шань жана Памир-Алай тоо системаларынын кучагында жайгашкан эгемендүү мамлекет. Өлкө түндүктөн Казакстан, батыштан Өзбекстан, түштүк-батыштан Тажикстан жана чыгыштан Кытай Эл Республикасы менен чектешет. Кыргызстан — өзүнүн тунук жаратылышы, бийик тоолору, бай көчмөн маданияты жана меймандостугу менен белгилүү.",
        "tr": "Kırgızistan (Kırgız Cumhuriyeti) — Orta Asya'nın kalbinde, Tanrı Dağları ve Pamir-Alay sıradağlarının kucağında yer alan bağımsız bir devlettir. Ülke kuzeyde Kazakistan, batıda Özbekistan, güneybatıda Tacikistan ve doğuda Çin Halk Cumhuriyeti ile sınır komşusudur. Kırgızistan; el değmemiş berrak doğası, görkemli dağları, zengin göçebe kültürü ve sıcak misafirperverliği ile tanınır."
    },
    "Кыргызстан (Кыргыз Республикасы) — Борбордук Азиянын жүрөгүндө, Танры Даглары ve Памир-Алай тоо системаларынын кучагында жайгашкан эгемендүү мамлекет. Өлкө түндүктөн Kazakistan, батыштан Özbekistan, түштүк-батыштан Тажикстан ve чыгыштан Кытай Эл Республикасы менен чектешет. Кыргызстан — өзүнүн тунук жаратылышы, бийик Даглары, бай көчмөн маданияты ve меймандостугу менен белгилүү.": {
        "en": "Kyrgyzstan (Kyrgyz Republic) is a sovereign nation in the heart of Central Asia, embraced by the Tien Shan and Pamir-Alay mountain ranges. The country borders Kazakhstan to the north, Uzbekistan to the west, Tajikistan to the southwest, and the People's Republic of China to the east. Kyrgyzstan is renowned for its pristine natural beauty, soaring alpine peaks, rich nomadic culture, and warm hospitality.",
        "ru": "Кыргызстан (Кыргызская Республика) — суверенное государство в самом сердце Центральной Азии, расположенное в объятиях горных систем Тянь-Шаня и Памир-Алая. На севере страна граничит с Казахстаном, на западе — с Узбекистаном, на юго-западе — с Таджикистаном, а на востоке — с Китайской Народной Республикой. Кыргызстан славится своей первозданной природой, величественными горами, богатой кочевой культурой и радушным гостеприимством.",
        "ky": "Кыргызстан (Кыргыз Республикасы) — Борбордук Азиянын жүрөгүндө, Тянь-Шань жана Памир-Алай тоо системаларынын кучагында жайгашкан эгемендүү мамлекет. Өлкө түндүктөн Казакстан, батыштан Өзбекстан, түштүк-батыштан Тажикстан жана чыгыштан Кытай Эл Республикасы менен чектешет. Кыргызстан — өзүнүн тунук жаратылышы, бийик тоолору, бай көчмөн маданияты жана меймандостугу менен белгилүү.",
        "tr": "Kırgızistan (Kırgız Cumhuriyeti) — Orta Asya'nın kalbinde, Tanrı Dağları ve Pamir-Alay sıradağlarının kucağında yer alan bağımsız bir devlettir. Ülke kuzeyde Kazakistan, batıda Özbekistan, güneybatıda Tacikistan ve doğuda Çin Halk Cumhuriyeti ile sınır komşusudur. Kırgızistan; el değmemiş berrak doğası, görkemli dağları, zengin göçebe kültürü ve sıcak misafirperverliği ile tanınır."
    }
  },
  HTML_BLOCKS: {
    "Орто Азия Берметтерин саякаттоо!": {
        "en": "Explore the Pearls of Central Asia!",
        "ru": "Путешествие по жемчужинам Центральной Азии!",
        "ky": "Орто Азия Берметтерин саякаттоо!",
        "tr": "Orta Asya İncilerini Keşfedin!"
    },
    "Орто Азия Берметтерин саякаттоо": {
        "en": "Explore the Pearls of Central Asia",
        "ru": "Путешествие по жемчужинам Центральной Азии",
        "ky": "Орто Азия Берметтерин саякаттоо",
        "tr": "Orta Asya İncilerini Keşfedin"
    },
    "Explore the Pearls of Central Asia!": {
        "en": "Explore the Pearls of Central Asia!",
        "ru": "Путешествие по жемчужинам Центральной Азии!",
        "ky": "Орто Азия Берметтерин саякаттоо!",
        "tr": "Orta Asya İncilerini Keşfedin!"
    },
    "Explore the Pearls of Central Asia": {
        "en": "Explore the Pearls of Central Asia",
        "ru": "Путешествие по жемчужинам Центральной Азии",
        "ky": "Орто Азия Берметтерин саякаттоо",
        "tr": "Orta Asya İncilerini Keşfedin"
    },
    "Discover Kyrgyzstan with Locals": {
        "en": "Discover Kyrgyzstan with Locals",
        "ru": "Откройте Кыргызстан с местными жителями",
        "ky": "Кыргызстанды жергиликтүүлөр менен ачыңыз",
        "tr": "Kırgızistan'ı Yerlilerle Keşfedin"
    },
    "Орто Азия<br>Берметтерин<br>саякаттоо!": {
        "en": "Explore the Pearls<br>of Central Asia!",
        "ru": "Путешествие по<br>жемчужинам Центральной Азии!",
        "ky": "Орто Азия<br>Берметтерин<br>саякаттоо!",
        "tr": "Orta Asya<br>İncilerini Keşfedin!"
    },
    "Орто Азия<br>Берметтерин<br>саякаттоо": {
        "en": "Explore the Pearls<br>of Central Asia",
        "ru": "Путешествие по<br>жемчужинам Центральной Азии",
        "ky": "Орто Азия<br>Берметтерин<br>саякаттоо",
        "tr": "Orta Asya<br>İncilerini Keşfedin"
    },
    "Орто Азия<br>Берметтерин саякаттоо!": {
        "en": "Explore the Pearls<br>of Central Asia!",
        "ru": "Путешествие по<br>жемчужинам Центральной Азии!",
        "ky": "Орто Азия<br>Берметтерин саякаттоо!",
        "tr": "Orta Asya<br>İncilerini Keşfedin!"
    },
    "Орто Азия<br>Берметтерин саякаттоо": {
        "en": "Explore the Pearls<br>of Central Asia",
        "ru": "Путешествие по<br>жемчужинам Центральной Азии",
        "ky": "Орто Азия<br>Берметтерин саякаттоо",
        "tr": "Orta Asya<br>İncilerini Keşfedin"
    },
    "Орто Азия берметтерин<br>саякаттоо!": {
        "en": "Explore the Pearls<br>of Central Asia!",
        "ru": "Путешествие по<br>жемчужинам Центральной Азии!",
        "ky": "Орто Азия берметтерин<br>саякаттоо!",
        "tr": "Orta Asya<br>İncilerini Keşfedin!"
    },
    "Орто Азия берметтерин<br>саякаттоо": {
        "en": "Explore the Pearls<br>of Central Asia",
        "ru": "Путешествие по<br>жемчужинам Центральной Азии",
        "ky": "Орто Азия берметтерин<br>саякаттоо",
        "tr": "Orta Asya<br>İncilerini Keşfedin"
    },
    "Discover central Asia<br>with Locals": {
        "en": "Discover central Asia<br>with Locals",
        "ru": "Откройте Центральную Азию<br>с местными жителями",
        "ky": "Борбордук Азияны<br>жергиликтүүлөр менен ачыңыз",
        "tr": "Orta Asya'yı<br>Yerellerle Keşfedin"
    },
    "Discover Central Asia<br>with Locals": {
        "en": "Discover Central Asia<br>with Locals",
        "ru": "Откройте Центральную Азию<br>с местными жителями",
        "ky": "Борбордук Азияны<br>жергиликтүүлөр менен ачыңыз",
        "tr": "Orta Asya'yı<br>Yerellerle Keşfedin"
    },
    "Discover Kyrgyzstan<br>with Locals": {
        "en": "Discover Kyrgyzstan<br>with Locals",
        "ru": "Откройте Кыргызстан<br>с местными гидами",
        "ky": "Кыргызстанды жергиликтүү<br>гиддер менен ачыңыз",
        "tr": "Kırgızistan'ı<br>Yerellerle Keşfedin"
    },
    "We don't sell trips. We<br>craft journeys.": {
        "en": "We don't sell trips. We<br>craft journeys.",
        "ru": "Мы не продаём туры. Мы<br>создаём путешествия.",
        "ky": "Биз жөн гана тур сатпайбыз. Биз<br>унутулгус саякат курабыз.",
        "tr": "Gezi satmıyoruz.<br>Yolculuklar tasarlıyoruz."
    },
    "We don't sell trips.<br>We craft journeys.": {
        "en": "We don't sell trips.<br>We craft journeys.",
        "ru": "Мы не продаём туры.<br>Мы создаём путешествия.",
        "ky": "Биз жөн гана тур сатпайбыз.<br>Биз унутулгус саякат курабыз.",
        "tr": "Gezi satmıyoruz.<br>Yolculuklar tasarlıyoruz."
    },
    "\"We built Elaman Travel for the traveler we used to be —<br>curious, budget-aware, and looking for authentic<br>adventures with people who actually cared.\"": {
        "en": "\"We built Elaman Travel for the traveler we used to be —<br>curious, budget-aware, and looking for authentic<br>adventures with people who actually cared.\"",
        "ru": "«Мы создали Elaman Travel для таких путешественников, какими были сами —<br>любознательных, ценящих разумный бюджет и ищущих настоящие<br>приключения с людьми, которым действительно не всё равно.»",
        "ky": "«Биз Elaman Travel'ди өзүбүздөй саякатчылар үчүн түздүк —<br>кызыгуусу күчтүү, бюджетин туура пландаган жана чын дилинен<br>кам көргөн инсандар менен чыныгы укмуштуу сапарларды издегендер үчүн.»",
        "tr": "\"Elaman Travel'ı bir zamanlar olduğumuz gezginler için kurduk —<br>meraklı, bütçe dostu ve gerçekten değer veren insanlarla<br>otantik maceralar arayanlar için.\""
    },
    "Top #01 destinations<br>traveler's love": {
        "en": "Top #01 destinations<br>travelers love",
        "ru": "Популярные направления,<br>которые любят туристы",
        "ky": "Саякатчылар сүйгөн<br>эң мыкты багыттар",
        "tr": "Gezginlerin En Sevdiği<br>Gözde Destinasyonlar"
    },
    "Top #01 destinations<br>travelers love": {
        "en": "Top #01 destinations<br>travelers love",
        "ru": "Популярные направления,<br>которые любят туристы",
        "ky": "Саякатчылар сүйгөн<br>эң мыкты багыттар",
        "tr": "Gezginlerin En Sevdiği<br>Gözde Destinasyonlar"
    },
    "Top notch attractions for<br>your next adventure": {
        "en": "Top notch attractions for<br>your next adventure",
        "ru": "Лучшие достопримечательности для<br>вашего следующего приключения",
        "ky": "Кийинки укмуштуу сапарыңыз үчүн<br>мыкты көрүнүктүү жерлер",
        "tr": "Bir sonraki maceranız için<br>en etkileyici yerler"
    },
    "Common travel questions<br>with clear answers": {
        "en": "Common travel questions<br>with clear answers",
        "ru": "Частые вопросы о турах<br>с понятными ответами",
        "ky": "Көп берилүүчү суроолор<br>жана так жооптор",
        "tr": "Sıkça sorulan sorular<br>ve net yanıtlar"
    },
    "Common travel questions with clear answers": {
        "en": "Common travel questions with clear answers",
        "ru": "Частые вопросы о турах с понятными ответами",
        "ky": "Көп берилүүчү суроолор жана так жооптор",
        "tr": "Sıkça sorulan sorular ve net yanıtlar"
    },
    "Есть вопросы?<br />Давайте спланируем<br />ваше<br />путешествие вместе.": {
            "en": "Have questions?<br />Let's plan<br />your<br />journey together.",
            "ru": "Есть вопросы?<br />Давайте спланируем<br />ваше<br />путешествие вместе.",
            "ky": "Суроолоруңуз барбы?<br />Келиңиз, чогуу<br />сиздин<br />саякатыңызды пландайлы.",
            "tr": "Sorularınız mı var?<br />Gelin birlikte<br />hayalinizdeki<br />seyahati planlayalım."
    },
    "Есть вопросы?<br>Давайте спланируем<br>ваше<br>путешествие вместе.": {
            "en": "Have questions?<br>Let's plan<br>your<br>journey together.",
            "ru": "Есть вопросы?<br>Давайте спланируем<br>ваше<br>путешествие вместе.",
            "ky": "Суроолоруңуз барбы?<br>Келиңиз, чогуу<br>сиздин<br>саякатыңызды пландайлы.",
            "tr": "Sorularınız mı var?<br>Gelin birlikte<br>hayalinizdeki<br>seyahati planlayalım."
    },
    "Bu gezilecek yerleri<br />tek bir turda<br />birleştirmek ister misiniz?": {
            "en": "Want to combine<br />these attractions<br />into a single tour?",
            "ru": "Хотите объединить<br />эти достопримечательности<br />в один тур?",
            "ky": "Бул кооз жерлерди<br />бир турга<br />бириктирүүнү каалайсызбы?",
            "tr": "Bu gezilecek yerleri<br />tek bir turda<br />birleştirmek ister misiniz?"
    },
    "Bu gezilecek yerleri<br>tek bir turda<br>birleştirmek ister misiniz?": {
            "en": "Want to combine<br>these attractions<br>into a single tour?",
            "ru": "Хотите объединить<br>эти достопримечательности<br>в один тур?",
            "ky": "Бул кооз жерлерди<br>бир турга<br>бириктирүүнү каалайсызбы?",
            "tr": "Bu gezilecek yerleri<br>tek bir turda<br>birleştirmek ister misiniz?"
    },
    "Which country<br />should you visit<br />first?": {
            "en": "Which country<br />should you visit<br />first?",
            "ru": "Какую страну<br />вам стоит посетить<br />первой?",
            "ky": "Кайсы өлкөгө<br />биринчи саякаттоону<br />каалайсыз?",
            "tr": "Hangi ülkeyi<br />önce ziyaret<br />etmelisiniz?"
    },
    "Which country<br>should you visit<br>first?": {
            "en": "Which country<br>should you visit<br>first?",
            "ru": "Какую страну<br>вам стоит посетить<br>первой?",
            "ky": "Кайсы өлкөгө<br>биринчи саякаттоону<br>каалайсыз?",
            "tr": "Hangi ülkeyi<br>önce ziyaret<br>etmelisiniz?"
    }
  },
  PLACEHOLDERS: {
    "Your full name": {
        "ru": "Ваше имя",
        "ky": "Аты-жөнүңүз",
        "tr": "Adınız Soyadınız"
    },
    "Your email address": {
        "ru": "Ваш email",
        "ky": "Сиздин email дарегиңиз",
        "tr": "E-posta adresiniz"
    },
    "Phone number (with country code)": {
        "ru": "Номер телефона (с кодом страны)",
        "ky": "Телефон номериңиз (өлкө коду менен)",
        "tr": "Telefon numaranız (ülke kodu ile)"
    },
    "Tell us about your dates, group size, and interests...": {
        "ru": "Расскажите о ваших датах, размере группы и пожеланиях...",
        "ky": "Күндөрүңүз, адамдардын саны жана каалоолоруңуз тууралуу жазыңыз...",
        "tr": "Tarihleriniz, grup büyüklüğünüz ve ilgi alanlarınız hakkında bilgi verin..."
    },
    "Search by tour name, lake, canyon, country...": {
        "ru": "Поиск по названию тура, озеру, каньону, стране...",
        "ky": "Турдун аты, көл, каньон же өлкө боюнча издөө...",
        "tr": "Tur adı, göl, kanyon veya ülke ile arayın..."
    },
    "Enter your full name": {
        "ru": "Введите ваше полное имя",
        "ky": "Толук аты-жөнүңүздү жазыңыз",
        "tr": "Adınızı ve soyadınızı girin"
    },
    "For example, 1 vegetarian in the group": {
        "ru": "Например: 1 вегетарианец в группе",
        "ky": "Мисалы: топто 1 вегетариан бар",
        "tr": "Örn: Grupta 1 vejetaryen var"
    },
    "For example: 2 people, visiting in August, love hiking and photography...": {
        "ru": "Например: 2 человека, планируем в августе, любим треккинг и фото...",
        "ky": "Мисалы: 2 адам, августта барууну пландап жатабыз, треккинг жана сүрөткө тартууну жактырабыз...",
        "tr": "Örn: 2 kişi, Ağustos'ta ziyaret, doğa yürüyüşü ve fotoğrafçılığı seviyoruz..."
    },
    "For example: I want to plan a 10-day trip in July for 2 people...": {
        "ru": "Например: Хочу спланировать 10-дневный тур в июле на двоих...",
        "ky": "Мисалы: Июль айында 2 адамга 10 күндүк саякат пландагым келет...",
        "tr": "Örn: Temmuz ayında 2 kişi için 10 günlük bir gezi planlamak istiyorum..."
    },
    "For example: What is the best month to visit Son-Kul? Can we combine Kyrgyzstan and Uzbekistan?": {
        "ru": "Например: В каком месяце лучше ехать на Сон-Куль? Можно ли совместить Кыргызстан и Узбекистан?",
        "ky": "Мисалы: Соң-Көлгө барууга кайсы ай эң ыңгайлуу? Кыргызстан менен Өзбекстанды айкалыштырса болобу?",
        "tr": "Örn: Song-Kul'u ziyaret etmek için en iyi ay hangisidir? Kırgızistan ve Özbekistan'ı birleştirebilir miyiz?"
    },
    "Tell us about your dates, group size, or dietary preferences...": {
        "ru": "Укажите желаемые даты, количество человек или пожелания по питанию...",
        "ky": "Даталарыңыз, адамдардын саны же тамактануу боюнча каалоолоруңузду жазыңыз...",
        "tr": "Tarihleriniz, kişi sayınız veya diyet tercihleriniz hakkında bilgi verin..."
    },
    "Tell us about your plans or questions...": {
        "ru": "Расскажите о ваших планах или задайте вопрос...",
        "ky": "Пландарыңыз же суроолоруңуз тууралуу жазыңыз...",
        "tr": "Planlarınızdan veya sorularınızdan bahsedin..."
    },
    "Tell us if you have dietary restrictions, room preferences, or flight arrival times...": {
        "ru": "Укажите диетические предпочтения, пожелания по размещению или время прилёта...",
        "ky": "Тамактануу, бөлмө тандоо же учуп келүү убактысы боюнча каалоолоруңузду жазыңыз...",
        "tr": "Diyet kısıtlamalarınız, oda tercihleriniz veya uçuş varış saatleriniz varsa belirtin..."
    },
    "Tell us if you have specific dates, preferred guides (English/German), vegetarian food, or extra highlights...": {
        "ru": "Укажите точные даты, язык гида, вегетарианское меню или дополнительные локации...",
        "ky": "Так даталарды, гиддин тилин, вегетариандык тамак-аш же кошумча жерлерди белгилеңиз...",
        "tr": "Belirli tarihleriniz, rehber dili tercihiniz, vejetaryen yemek veya ekstra duraklarınız varsa belirtin..."
    },
    "Tell us which tour you'd like to join or your planned travel month...": {
        "ru": "Напишите, к какому туру хотите присоединиться или в каком месяце планируете поездку...",
        "ky": "Кайсы турга кошулгуңуз келерин же пландалган айыңызды жазыңыз...",
        "tr": "Hangi tura katılmak istediğinizi veya planladığınız seyahat ayını yazın..."
    },
    "Write your message (optional)...": {
        "ru": "Напишите ваше сообщение (необязательно)...",
        "ky": "Билдирүүңүздү жазыңыз (милдеттүү эмес)...",
        "tr": "Mesajınızı yazın (isteğe bağlı)..."
    },
    "e.g. Alexander Smith": {
        "ru": "например, Александр Иванов",
        "ky": "мисалы, Азамат Асанов",
        "tr": "örn. Ahmet Yılmaz"
    },
    "e.g. Anton or Maria": {
        "ru": "например, Антон или Мария",
        "ky": "мисалы, Айбек же Айжан",
        "tr": "örn. Emre veya Zeynep"
    },
    "e.g. Sarah Jenkins": {
        "ru": "например, Елена Смирнова",
        "ky": "мисалы, Айсулуу Кадырова",
        "tr": "örn. Selin Kaya"
    },
    "e.g. Son-Kul yurt stay, Charyn Canyon, Samarkand": {
        "ru": "например: юрты на Сон-Куле, Чарынский каньон, Самарканд",
        "ky": "мисалы: Соң-Көл боз үйлөрү, Чарын каньону, Самарканд",
        "tr": "örn. Song-Kul yurt konaklaması, Çarın Kanyonu, Semerkant"
    },
    "e.g. United States, Germany": {
        "ru": "например, Россия, Германия",
        "ky": "мисалы, Кыргызстан, Германия",
        "tr": "örn. Türkiye, Almanya"
    },
    "mm/dd/yyyy": {
        "ru": "дд.мм.гггг",
        "ky": "кк.аа.жжжж",
        "tr": "gg.aa.yyyy"
    },
    "Задайте любой вопрос (например: Какой тур выбрать для пары?)...": {
        "en": "Ask any question (e.g., Which tour is best for a couple?)...",
        "ru": "Задайте любой вопрос (например: Какой тур выбрать для пары?)...",
        "ky": "Каалаган сурооңузду бериңиз (мисалы: Түгөйлөр үчүн кайсы тур ылайыктуу?)...",
        "tr": "İstediğiniz soruyu sorun (örn: Çiftler için hangi tur en iyisidir?)..."
    },
    "Задайте любой вопрос (например: Какой тур выбрать для пары?)...": {
            "en": "Ask any question (e.g. Which tour is best for a couple?)...",
            "ru": "Задайте любой вопрос (например: Какой тур выбрать для пары?)...",
            "ky": "Каалаган сурооңузду бериңиз (мисалы: Түгөйлөр үчүн кайсы тур ылайыктуу?)...",
            "tr": "Herhangi bir soru sorun (örneğin: Çiftler için en iyi tur hangisi?)..."
    },
    "Ваше имя": {
            "en": "Your name",
            "ru": "Ваше имя",
            "ky": "Сиздин атыңыз",
            "tr": "Adınız"
    },
    "Расскажите о ваших планах или задайте вопрос...": {
            "en": "Tell us about your plans or ask a question...",
            "ru": "Расскажите о ваших планах или задайте вопрос...",
            "ky": "Пландарыңыз жөнүндө айтып бериңиз же суроо бериңиз...",
            "tr": "Planlarınızdan bahsedin veya soru sorun..."
    },
    "Enter your full name": {
            "en": "Enter your full name",
            "ru": "Введите ваше полное имя",
            "ky": "Толук аты-жөнүңүздү жазыңыз",
            "tr": "Adınızı ve soyadınızı girin"
    },
    "For example, 1 vegetarian in the group": {
            "en": "For example, 1 vegetarian in the group",
            "ru": "Например: 1 вегетарианец в группе",
            "ky": "Мисалы: топтун ичинде 1 вегетариан бар",
            "tr": "Örneğin: grupta 1 vejetaryen"
    },
    "Tell us which tour you": {
            "en": "Tell us which tour you are interested in...",
            "ru": "Расскажите, какой тур вас интересует...",
            "ky": "Кайсы тур сизди кызыктырып жатканын айтыңыз...",
            "tr": "Hangi turla ilgilendiğinizi bize anlatın..."
    },
    "e.g. Alexander Smith": {
            "en": "e.g. Alexander Smith",
            "ru": "напр. Александр Смирнов",
            "ky": "мис. Азамат Саматов",
            "tr": "örn. Ahmet Yılmaz"
    },
    "e.g. Sarah Jenkins": {
            "en": "e.g. Sarah Jenkins",
            "ru": "напр. Анна Иванова",
            "ky": "мис. Айпери Касымова",
            "tr": "örn. Zeynep Kaya"
    },
    "e.g. United States, Germany": {
            "en": "e.g. United States, Germany",
            "ru": "напр. Россия, Казахстан, Германия",
            "ky": "мис. Кыргызстан, Түркия, Германия",
            "tr": "örn. Türkiye, Almanya, ABD"
    },
    "Tell us if you have specific dates, preferred guides (English/German), vegetarian food, or extra highlights...": {
            "en": "Tell us if you have specific dates, preferred guides (English/German), vegetarian food, or extra highlights...",
            "ru": "Укажите желаемые даты, язык гида (русский/английский), пожелания по питанию или особые локации...",
            "ky": "Такталган даталар, гиддин тили (кыргызча/орусча/англисче), тамактануу же кошумча жерлер болсо белгилеңиз...",
            "tr": "Belirli tarihleriniz, tercih ettiğiniz rehber dili (Türkçe/İngilizce), vejetaryen yemek veya özel istekleriniz varsa belirtin..."
    },
    "For example: I want to plan a 10-day trip in July for 2 people...": {
            "en": "For example: I want to plan a 10-day trip in July for 2 people...",
            "ru": "Например: хотим спланировать 10-дневную поездку в июле для 2 человек...",
            "ky": "Мисалы: июль айында 2 адамга 10 күндүк саякат пландагыбыз келет...",
            "tr": "Örneğin: Temmuz ayında 2 kişi için 10 günlük bir seyahat planlamak istiyorum..."
    },
    "e.g. Anton or Maria": {
            "en": "e.g. Anton or Maria",
            "ru": "напр. Антон или Мария",
            "ky": "мис. Аскар же Назира",
            "tr": "örn. Mehmet veya Elif"
    },
    "e.g. Son-Kul yurt stay, Charyn Canyon, Samarkand": {
            "en": "e.g. Son-Kul yurt stay, Charyn Canyon, Samarkand",
            "ru": "напр. ночевка в юртах на Сон-Куле, Чарынский каньон, Самарканд",
            "ky": "мис. Соң-Көлдө боз үйдө түнөө, Чарын каньону, Самарканд",
            "tr": "örn. Son-Göl yurt konaklaması, Çarın Kanyonu, Semerkant"
    },
    "For example: 2 people, visiting in August, love hiking and photography...": {
            "en": "For example: 2 people, visiting in August, love hiking and photography...",
            "ru": "Например: 2 человека, поездка в августе, любим треккинг и фотографию...",
            "ky": "Мисалы: 2 адам, августта келебиз, жөө жүрүштөрдү жана сүрөткө тартууну жакшы көрөбүз...",
            "tr": "Örneğin: 2 kişi, Ağustos ayında geleceğiz, yürüyüş ve fotoğrafçılığı seviyoruz..."
    },
    "For example: What is the best month to visit Son-Kul? Can we combine Kyrgyzstan and Uzbekistan?": {
            "en": "For example: What is the best month to visit Son-Kul? Can we combine Kyrgyzstan and Uzbekistan?",
            "ru": "Например: в каком месяце лучше поехать на Сон-Куль? Можно ли объединить Кыргызстан и Узбекистан?",
            "ky": "Мисалы: Соң-Көлгө кайсы айда барган жакшы? Кыргызстан менен Өзбекстанды чогуу көрүүгө болобу?",
            "tr": "Örneğin: Son-Göl'ü ziyaret etmek için en iyi ay hangisi? Kırgızistan ve Özbekistan'ı birleştirebilir miyiz?"
    },
    "Planlarınızdan veya sorularınızdan bahsedin...": {
            "en": "Tell us about your plans or questions...",
            "ru": "Расскажите о ваших планах или вопросах...",
            "ky": "Пландарыңыз же суроолоруңуз жөнүндө айтып бериңиз...",
            "tr": "Planlarınızdan veya sorularınızdan bahsedin..."
    },
    "Write your message (optional)...": {
            "en": "Write your message (optional)...",
            "ru": "Напишите ваше сообщение (необязательно)...",
            "ky": "Билдирүүңүздү жазыңыз (милдеттүү эмес)...",
            "tr": "Mesajınızı yazın (isteğe bağlı)..."
    },
    "Adınız Soyadınız": {
            "en": "Full Name",
            "ru": "Полное имя",
            "ky": "Толук аты-жөнүңүз",
            "tr": "Adınız Soyadınız"
    }
}
  };

  /* =========================================================
     NORMALIZATION & FAST LOOKUP TABLES
     ========================================================= */
  function normText(s) {
    if (!s) return "";
    return String(s)
      .replace(/&amp;/gi, "&")
      .replace(/&#0*39;|&#x27;|&apos;/gi, "'")
      .replace(/&quot;|&#0*34;|&ldquo;|&#8220;|&rdquo;|&#8221;/gi, '"')
      .replace(/&mdash;|&#8212;/gi, "—")
      .replace(/[\u2018\u2019`]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/\u00A0/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function normHtml(s) {
    if (!s) return "";
    return String(s)
      .replace(/&amp;/gi, "&")
      .replace(/&#0*39;|&#x27;|&apos;/gi, "'")
      .replace(/&quot;|&#0*34;|&ldquo;|&#8220;|&rdquo;|&#8221;/gi, '"')
      .replace(/&mdash;|&#8212;/gi, "—")
      .replace(/\s*<br\s*\/?>\s*/gi, "<br>")
      .replace(/[\u2018\u2019`]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/\u00A0/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  const NORM_PHRASES = new Map();
  const NORM_PHRASES_LOWER = new Map();
  for (const [k, v] of Object.entries(ELAMAN_TRANSLATIONS.PHRASES)) {
    if (v && typeof v === "object" && !v.en) {
      v.en = k;
    }
    const nk = normText(k);
    if (nk) {
      NORM_PHRASES.set(nk, v);
      NORM_PHRASES_LOWER.set(nk.toLowerCase(), v);
    }
    if (v && typeof v === "object") {
      for (const langVal of Object.values(v)) {
        if (langVal && typeof langVal === "string") {
          const nkv = normText(langVal);
          if (nkv) {
            if (!NORM_PHRASES.has(nkv)) NORM_PHRASES.set(nkv, v);
            if (!NORM_PHRASES_LOWER.has(nkv.toLowerCase())) NORM_PHRASES_LOWER.set(nkv.toLowerCase(), v);
          }
        }
      }
    }
  }

  function registerCustomTranslations(customMap) {
    if (!customMap || typeof customMap !== "object") return 0;
    let count = 0;
    for (const [origKey, langObj] of Object.entries(customMap)) {
      if (!langObj || typeof langObj !== "object") continue;
      const entry = {
        en: langObj.en || origKey,
        ru: langObj.ru || origKey,
        ky: langObj.ky || origKey,
        tr: langObj.tr || origKey
      };
      ELAMAN_TRANSLATIONS.PHRASES[origKey] = entry;
      const nk = normText(origKey);
      if (nk) {
        NORM_PHRASES.set(nk, entry);
        NORM_PHRASES_LOWER.set(nk.toLowerCase(), entry);
      }
      for (const v of Object.values(entry)) {
        if (v && typeof v === "string") {
          const nkv = normText(v);
          if (nkv) {
            NORM_PHRASES.set(nkv, entry);
            NORM_PHRASES_LOWER.set(nkv.toLowerCase(), entry);
          }
        }
      }
      count++;
    }
    return count;
  }

  // Load cached custom translations from localStorage immediately
  try {
    const cachedCustom = localStorage.getItem("elaman_custom_i18n");
    if (cachedCustom) {
      registerCustomTranslations(JSON.parse(cachedCustom));
    }
  } catch (e) {}

  async function fetchDynamicCustomTranslations() {
    if (typeof window.fetch !== "function") return;
    const hostname = (typeof window !== 'undefined' && window.location && window.location.hostname)
      ? String(window.location.hostname).toLowerCase()
      : 'elamantravel.com';
    const isLocalDev = ['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(hostname);
    const protocol = (typeof window !== 'undefined' && window.location && window.location.protocol)
      ? window.location.protocol
      : 'https:';
    const endpoints = [
      window.ELAMAN_API_URL,
      (typeof window !== 'undefined' && window.location && window.location.origin) ? window.location.origin : '',
      ...(isLocalDev ? ['http://localhost:8000', 'http://127.0.0.1:8000'] : ['https://api.elamantravel.com'])
    ].filter(Boolean).map(base => `${String(base).replace(/\/$/, '')}/settings/`);
    for (const url of endpoints) {
      try {
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) continue;
        const data = await res.json();
        let raw = null;
        if (Array.isArray(data)) {
          const found = data.find(item => item && item.key === "custom_translations");
          raw = found ? found.value : null;
        } else if (data && typeof data === "object") {
          raw = data.custom_translations;
        }
        if (raw) {
          const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
          if (parsed && typeof parsed === "object") {
            try {
              localStorage.setItem("elaman_custom_i18n", JSON.stringify(parsed));
            } catch (e) {}
            const added = registerCustomTranslations(parsed);
            if (added > 0) {
              applyLanguage(currentActiveLang);
            }
          }
        }
        return;
      } catch (e) {}
    }
  }

  const NORM_HTML_BLOCKS = new Map();
  for (const [k, v] of Object.entries(ELAMAN_TRANSLATIONS.HTML_BLOCKS)) {
    if (v && typeof v === "object" && !v.en) {
      v.en = k;
    }
    NORM_HTML_BLOCKS.set(normHtml(k), v);
    if (/<br\s*\/?>/i.test(k)) {
      const flatK = normHtml(k.replace(/<br\s*\/?>/gi, " "));
      if (flatK && !NORM_HTML_BLOCKS.has(flatK)) {
        const flatV = {};
        for (const [l, val] of Object.entries(v)) {
          flatV[l] = typeof val === "string" ? val.replace(/<br\s*\/?>/gi, " ") : val;
        }
        NORM_HTML_BLOCKS.set(flatK, flatV);
      }
    }
    if (v && typeof v === "object") {
      for (const langVal of Object.values(v)) {
        if (langVal && typeof langVal === "string") {
          const nk = normHtml(langVal);
          if (nk && !NORM_HTML_BLOCKS.has(nk)) {
            NORM_HTML_BLOCKS.set(nk, v);
          }
          if (/<br\s*\/?>/i.test(langVal)) {
            const flatNk = normHtml(langVal.replace(/<br\s*\/?>/gi, " "));
            if (flatNk && !NORM_HTML_BLOCKS.has(flatNk)) {
              const flatV = {};
              for (const [l, val] of Object.entries(v)) {
                flatV[l] = typeof val === "string" ? val.replace(/<br\s*\/?>/gi, " ") : val;
              }
              NORM_HTML_BLOCKS.set(flatNk, flatV);
            }
          }
        }
      }
    }
  }

  const NORM_PLACEHOLDERS = new Map();
  for (const [k, v] of Object.entries(ELAMAN_TRANSLATIONS.PLACEHOLDERS)) {
    if (v && typeof v === "object" && !v.en) {
      v.en = k;
    }
    NORM_PLACEHOLDERS.set(normText(k), v);
    if (v && typeof v === "object") {
      for (const langVal of Object.values(v)) {
        if (langVal && typeof langVal === "string") {
          const nk = normText(langVal);
          if (nk && !NORM_PLACEHOLDERS.has(nk)) {
            NORM_PLACEHOLDERS.set(nk, v);
          }
        }
      }
    }
  }

  /* =========================================================
     DYNAMIC PATTERN TRANSLATOR (Regex-based)
     Handles variable numbers, dates, countries, badges, etc.
     ========================================================= */
  const COUNTRY_MAP = {
    "Kyrgyzstan": { en: "Kyrgyzstan", ru: "Кыргызстан", ky: "Кыргызстан", tr: "Kırgızistan" },
    "Kazakhstan": { en: "Kazakhstan", ru: "Казахстан", ky: "Казакстан", tr: "Kazakistan" },
    "Uzbekistan": { en: "Uzbekistan", ru: "Узбекистан", ky: "Өзбекстан", tr: "Özbekistan" },
    "Tajikistan": { en: "Tajikistan", ru: "Таджикистан", ky: "Тажикстан", tr: "Tacikistan" },
    "Turkey": { en: "Turkey", ru: "Турция", ky: "Түркия", tr: "Türkiye" },
    "Central Asia": { en: "Central Asia", ru: "Центральная Азия", ky: "Борбордук Азия", tr: "Orta Asya" },
    "Bishkek": { en: "Bishkek", ru: "Бишкек", ky: "Бишкек", tr: "Bişkek" },
    "Samarkand": { en: "Samarkand", ru: "Самарканд", ky: "Самарканд", tr: "Semerkant" },
    "Bukhara": { en: "Bukhara", ru: "Бухара", ky: "Бухара", tr: "Buhara" },
    "Almaty": { en: "Almaty", ru: "Алматы", ky: "Алматы", tr: "Almatı" }
  };

  const MONTH_MAP = {
    Jan: { en: "Jan", ru: "янв", ky: "янв", tr: "Oca" },
    Feb: { en: "Feb", ru: "фев", ky: "фев", tr: "Şub" },
    Mar: { en: "Mar", ru: "мар", ky: "мар", tr: "Mar" },
    Apr: { en: "Apr", ru: "апр", ky: "апр", tr: "Nis" },
    May: { en: "May", ru: "мая", ky: "май", tr: "May" },
    Jun: { en: "Jun", ru: "июн", ky: "июн", tr: "Haz" },
    Jul: { en: "Jul", ru: "июл", ky: "июл", tr: "Tem" },
    Aug: { en: "Aug", ru: "авг", ky: "авг", tr: "Ağu" },
    Sep: { en: "Sep", ru: "сен", ky: "сен", tr: "Eyl" },
    Oct: { en: "Oct", ru: "окт", ky: "окт", tr: "Eki" },
    Nov: { en: "Nov", ru: "ноя", ky: "ноя", tr: "Kas" },
    Dec: { en: "Dec", ru: "дек", ky: "дек", tr: "Ara" }
  };

  function translateCountryList(raw, lang) {
    return raw
      .split(/\s*,\s*/)
      .map(part => {
        const trimmed = part.trim();
        const pinMatch = trimmed.match(/^(📍\s*)(.+)$/);
        const prefix = pinMatch ? pinMatch[1] : "";
        const name = pinMatch ? pinMatch[2].trim() : trimmed;
        const c = COUNTRY_MAP[name] || REGIONAL_LOCATION_MAP[name.toLowerCase()];
        if (c) return prefix + (c[lang] || c.en || name);
        const tr = lookupPhrase(name, lang);
        if (tr) return prefix + tr;
        return prefix + name;
      })
      .join(", ");
  }

  const REGIONAL_LOCATION_MAP = {
    // Countries
    "кыргызстан": { en: "Kyrgyzstan", ru: "Кыргызстан", ky: "Кыргызстан", tr: "Kırgızistan" },
    "kyrgyzstan": { en: "Kyrgyzstan", ru: "Кыргызстан", ky: "Кыргызстан", tr: "Kırgızistan" },
    "казакстан": { en: "Kazakhstan", ru: "Казахстан", ky: "Казакстан", tr: "Kazakistan" },
    "казахстан": { en: "Kazakhstan", ru: "Казахстан", ky: "Казакстан", tr: "Kazakistan" },
    "kazakhstan": { en: "Kazakhstan", ru: "Казахстан", ky: "Казакстан", tr: "Kazakistan" },
    "өзбекстан": { en: "Uzbekistan", ru: "Узбекистан", ky: "Өзбекстан", tr: "Özbekistan" },
    "узбекистан": { en: "Uzbekistan", ru: "Узбекистан", ky: "Өзбекстан", tr: "Özbekistan" },
    "uzbekistan": { en: "Uzbekistan", ru: "Узбекистан", ky: "Өзбекстан", tr: "Özbekistan" },
    "тажикстан": { en: "Tajikistan", ru: "Таджикистан", ky: "Тажикстан", tr: "Tacikistan" },
    "таджикистан": { en: "Tajikistan", ru: "Таджикистан", ky: "Тажикстан", tr: "Tacikistan" },
    "tajikistan": { en: "Tajikistan", ru: "Таджикистан", ky: "Тажикстан", tr: "Tacikistan" },
    "түркия": { en: "Turkey", ru: "Турция", ky: "Түркия", tr: "Türkiye" },
    "турция": { en: "Turkey", ru: "Турция", ky: "Түркия", tr: "Türkiye" },
    "turkey": { en: "Turkey", ru: "Турция", ky: "Түркия", tr: "Türkiye" },
    "борбордук азия": { en: "Central Asia", ru: "Центральная Азия", ky: "Борбордук Азия", tr: "Orta Asya" },
    "центральная азия": { en: "Central Asia", ru: "Центральная Азия", ky: "Борбордук Азия", tr: "Orta Asya" },
    "central asia": { en: "Central Asia", ru: "Центральная Азия", ky: "Борбордук Азия", tr: "Orta Asya" },

    // Regions (Облустар)
    "ысык-көл облусу": { en: "Issyk-Kul region", ru: "Иссык-Кульская область", ky: "Ысык-Көл облусу", tr: "Issık-Göl bölgesi" },
    "иссык-кульская область": { en: "Issyk-Kul region", ru: "Иссык-Кульская область", ky: "Ысык-Көл облусу", tr: "Issık-Göl bölgesi" },
    "issyk-kul region": { en: "Issyk-Kul region", ru: "Иссык-Кульская область", ky: "Ысык-Көл облусу", tr: "Issık-Göl bölgesi" },
    "issık-göl bölgesi": { en: "Issyk-Kul region", ru: "Иссык-Кульская область", ky: "Ысык-Көл облусу", tr: "Issık-Göl bölgesi" },
    "нарын облусу": { en: "Naryn region", ru: "Нарынская область", ky: "Нарын облусу", tr: "Narın bölgesi" },
    "нарынская область": { en: "Naryn region", ru: "Нарынская область", ky: "Нарын облусу", tr: "Narın bölgesi" },
    "naryn region": { en: "Naryn region", ru: "Нарынская область", ky: "Нарын облусу", tr: "Narın bölgesi" },
    "narın bölgesi": { en: "Naryn region", ru: "Нарынская область", ky: "Нарын облусу", tr: "Narın bölgesi" },
    "чүй облусу": { en: "Chuy region", ru: "Чуйская область", ky: "Чүй облусу", tr: "Çuy bölgesi" },
    "чуйская область": { en: "Chuy region", ru: "Чуйская область", ky: "Чүй облусу", tr: "Çuy bölgesi" },
    "chuy region": { en: "Chuy region", ru: "Чуйская область", ky: "Чүй облусу", tr: "Çuy bölgesi" },
    "çuy bölgesi": { en: "Chuy region", ru: "Чуйская область", ky: "Чүй облусу", tr: "Çuy bölgesi" },
    "ош облусу": { en: "Osh region", ru: "Ошская область", ky: "Ош облусу", tr: "Oş bölgesi" },
    "ошская область": { en: "Osh region", ru: "Ошская область", ky: "Ош облусу", tr: "Oş bölgesi" },
    "osh region": { en: "Osh region", ru: "Ошская область", ky: "Ош облусу", tr: "Oş bölgesi" },
    "oş bölgesi": { en: "Osh region", ru: "Ошская область", ky: "Ош облусу", tr: "Oş bölgesi" },
    "жалал-абад облусу": { en: "Jalal-Abad region", ru: "Джалал-Абадская область", ky: "Жалал-Абад облусу", tr: "Celal-Abad bölgesi" },
    "джалал-абадская область": { en: "Jalal-Abad region", ru: "Джалал-Абадская область", ky: "Жалал-Абад облусу", tr: "Celal-Abad bölgesi" },
    "jalal-abad region": { en: "Jalal-Abad region", ru: "Джалал-Абадская область", ky: "Жалал-Абад облусу", tr: "Celal-Abad bölgesi" },
    "баткен облусу": { en: "Batken region", ru: "Баткенская область", ky: "Баткен облусу", tr: "Batken bölgesi" },
    "баткенская область": { en: "Batken region", ru: "Баткенская область", ky: "Баткен облусу", tr: "Batken bölgesi" },
    "batken region": { en: "Batken region", ru: "Баткенская область", ky: "Баткен облусу", tr: "Batken bölgesi" },
    "талас облусу": { en: "Talas region", ru: "Таласская область", ky: "Талас облусу", tr: "Talas bölgesi" },
    "таласская область": { en: "Talas region", ru: "Таласская область", ky: "Талас облусу", tr: "Talas bölgesi" },
    "talas region": { en: "Talas region", ru: "Таласская область", ky: "Талас облусу", tr: "Talas bölgesi" },

    // Districts (Райондор)
    "ысык-көл району": { en: "Issyk-Kul district", ru: "Иссык-Кульский район", ky: "Ысык-Көл району", tr: "Issık-Göl ilçesi" },
    "иссык-кульский район": { en: "Issyk-Kul district", ru: "Иссык-Кульский район", ky: "Ысык-Көл району", tr: "Issık-Göl ilçesi" },
    "issyk-kul district": { en: "Issyk-Kul district", ru: "Иссык-Кульский район", ky: "Ысык-Көл району", tr: "Issık-Göl ilçesi" },
    "issık-göl ilçesi": { en: "Issyk-Kul district", ru: "Иссык-Кульский район", ky: "Ысык-Көл району", tr: "Issık-Göl ilçesi" },
    "кочкор району": { en: "Kochkor district", ru: "Кочкорский район", ky: "Кочкор району", tr: "Koçkor ilçesi" },
    "кочкорский район": { en: "Kochkor district", ru: "Кочкорский район", ky: "Кочкор району", tr: "Koçkor ilçesi" },
    "kochkor district": { en: "Kochkor district", ru: "Кочкорский район", ky: "Кочкор району", tr: "Koçkor ilçesi" },
    "ак-суу району": { en: "Ak-Suu district", ru: "Ак-Суйский район", ky: "Ак-Суу району", tr: "Ak-Suu ilçesi" },
    "ак-суйский район": { en: "Ak-Suu district", ru: "Ак-Суйский район", ky: "Ак-Суу району", tr: "Ak-Suu ilçesi" },
    "жети-өгүз району": { en: "Jeti-Oguz district", ru: "Джети-Огузский район", ky: "Жети-Өгүз району", tr: "Ceti-Ögüz ilçesi" },
    "джети-огузский район": { en: "Jeti-Oguz district", ru: "Джети-Огузский район", ky: "Жети-Өгүз району", tr: "Ceti-Ögüz ilçesi" },
    "тоң району": { en: "Ton district", ru: "Тонский район", ky: "Тоң району", tr: "Ton ilçesi" },
    "тонский район": { en: "Ton district", ru: "Тонский район", ky: "Тоң району", tr: "Ton ilçesi" },
    "түп району": { en: "Tup district", ru: "Тюпский район", ky: "Түп району", tr: "Tüp ilçesi" },
    "тюпский район": { en: "Tup district", ru: "Тюпский район", ky: "Түп району", tr: "Tüp ilçesi" },
    "ат-башы району": { en: "At-Bashy district", ru: "Ат-Башинский район", ky: "Ат-Башы району", tr: "At-Başı ilçesi" },
    "ат-башинский район": { en: "At-Bashy district", ru: "Ат-Башинский район", ky: "Ат-Башы району", tr: "At-Başı ilçesi" },
    "аламүдүн району": { en: "Alamudun district", ru: "Аламудунский район", ky: "Аламүдүн району", tr: "Alamüdün ilçesi" },
    "аламудунский район": { en: "Alamudun district", ru: "Аламудунский район", ky: "Аламүдүн району", tr: "Alamüdün ilçesi" },
    "сокулук району": { en: "Sokuluk district", ru: "Сокулукский район", ky: "Сокулук району", tr: "Sokuluk ilçesi" },
    "сокулукский район": { en: "Sokuluk district", ru: "Сокулукский район", ky: "Сокулук району", tr: "Sokuluk ilçesi" },

    // Cities & Towns
    "бишкек": { en: "Bishkek", ru: "Бишкек", ky: "Бишкек", tr: "Bişkek" },
    "bishkek": { en: "Bishkek", ru: "Бишкек", ky: "Бишкек", tr: "Bişkek" },
    "бишкек шаары": { en: "Bishkek city", ru: "город Бишкек", ky: "Бишкек шаары", tr: "Bişkek şehri" },
    "город бишкек": { en: "Bishkek city", ru: "город Бишкек", ky: "Бишкек шаары", tr: "Bişkek şehri" },
    "bishkek city": { en: "Bishkek city", ru: "город Бишкек", ky: "Бишкек шаары", tr: "Bişkek şehri" },
    "каракол": { en: "Karakol", ru: "Каракол", ky: "Каракол", tr: "Karakol" },
    "каракол шаары": { en: "Karakol city", ru: "город Каракол", ky: "Каракол шаары", tr: "Karakol şehri" },
    "город каракол": { en: "Karakol city", ru: "город Каракол", ky: "Каракол шаары", tr: "Karakol şehri" },
    "karakol city": { en: "Karakol city", ru: "город Каракол", ky: "Каракол шаары", tr: "Karakol şehri" },
    "чолпон-ата": { en: "Cholpon-Ata", ru: "Чолпон-Ата", ky: "Чолпон-Ата", tr: "Çolpon-Ata" },
    "боконбаев": { en: "Bokonbaevo", ru: "Боконбаево", ky: "Боконбаев", tr: "Bokonbaev" },
    "нарын": { en: "Naryn", ru: "Нарын", ky: "Нарын", tr: "Narın" },
    "ош": { en: "Osh", ru: "Ош", ky: "Ош", tr: "Oş" },
    "талас": { en: "Talas", ru: "Талас", ky: "Талас", tr: "Talas" },
    "соң-көл": { en: "Song-Kul", ru: "Сон-Куль", ky: "Соң-Көл", tr: "Son-Göl" },
    "сон-куль": { en: "Song-Kul", ru: "Сон-Куль", ky: "Соң-Көл", tr: "Son-Göl" },
    "song-kul": { en: "Song-Kul", ru: "Сон-Куль", ky: "Соң-Көл", tr: "Son-Göl" },
    "son-göl": { en: "Song-Kul", ru: "Сон-Куль", ky: "Соң-Көл", tr: "Son-Göl" },
    "таш-рабат": { en: "Tash-Rabat", ru: "Таш-Рабат", ky: "Таш-Рабат", tr: "Taş-Rabat" },
    "tash-rabat": { en: "Tash-Rabat", ru: "Таш-Рабат", ky: "Таш-Рабат", tr: "Taş-Rabat" },
    "ала-арча": { en: "Ala-Archa", ru: "Ала-Арча", ky: "Ала-Арча", tr: "Ala-Arça" },
    "ala-archa": { en: "Ala-Archa", ru: "Ала-Арча", ky: "Ала-Арча", tr: "Ala-Arça" }
  };

  function translateLocationChain(raw, lang) {
    if (!raw || !/→|->|➔/.test(raw)) return null;
    const parts = raw.split(/\s*(?:→|->|➔)\s*/);
    if (parts.length <= 1) return null;

    let anyTranslated = false;
    const translatedParts = parts.map(part => {
      const trimmed = normText(part);
      if (!trimmed) return "";
      const lower = trimmed.toLowerCase();

      // 1. Direct phrase or custom translation lookup
      const phraseTr = lookupPhrase(trimmed, lang);
      if (phraseTr && normText(phraseTr).toLowerCase() !== lower) {
        anyTranslated = true;
        return phraseTr;
      }

      // 2. Regional location dictionary lookup
      const reg = REGIONAL_LOCATION_MAP[lower];
      if (reg) {
        anyTranslated = true;
        return reg[lang] || reg.en || trimmed;
      }

      // 3. Fallback suffix conversion: "... облусу" / "... району" / "... шаары"
      if (lower.endsWith(" облусу") || lower.endsWith(" область") || lower.endsWith(" region") || lower.endsWith(" bölgesi")) {
        const stem = trimmed.replace(/\s+(облусу|область|region|bölgesi)$/i, "").trim();
        const stemTr = REGIONAL_LOCATION_MAP[stem.toLowerCase()]?.[lang] || lookupPhrase(stem, lang) || stem;
        anyTranslated = true;
        if (lang === "en") return `${stemTr} region`;
        if (lang === "ru") return `${stemTr} область`;
        if (lang === "ky") return `${stemTr} облусу`;
        if (lang === "tr") return `${stemTr} bölgesi`;
      }

      if (lower.endsWith(" району") || lower.endsWith(" район") || lower.endsWith(" district") || lower.endsWith(" ilçesi")) {
        const stem = trimmed.replace(/\s+(району|район|district|ilçesi)$/i, "").trim();
        const stemTr = REGIONAL_LOCATION_MAP[stem.toLowerCase()]?.[lang] || lookupPhrase(stem, lang) || stem;
        anyTranslated = true;
        if (lang === "en") return `${stemTr} district`;
        if (lang === "ru") return `${stemTr} район`;
        if (lang === "ky") return `${stemTr} району`;
        if (lang === "tr") return `${stemTr} ilçesi`;
      }

      if (lower.endsWith(" шаары") || lower.startsWith("город ") || lower.endsWith(" city") || lower.endsWith(" şehri")) {
        const stem = trimmed.replace(/\s+(шаары|city|şehri)$/i, "").replace(/^город\s+/i, "").trim();
        const stemTr = REGIONAL_LOCATION_MAP[stem.toLowerCase()]?.[lang] || lookupPhrase(stem, lang) || stem;
        anyTranslated = true;
        if (lang === "en") return `${stemTr} city`;
        if (lang === "ru") return `город ${stemTr}`;
        if (lang === "ky") return `${stemTr} шаары`;
        if (lang === "tr") return `${stemTr} şehri`;
      }

      return phraseTr || trimmed;
    });

    if (anyTranslated || lang === "ky") {
      return translatedParts.join(" → ");
    }
    return null;
  }

  function ruDaysWord(n) {
    const num = Math.abs(parseInt(n, 10));
    const m10 = num % 10;
    const m100 = num % 100;
    if (m10 === 1 && m100 !== 11) return "день";
    if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return "дня";
    return "дней";
  }

  function translateDynamicPattern(raw, lang) {
    const s = normText(raw);
    if (!s) return null;

    // 0. Location / Route arrow chain: "Кыргызстан → Ысык-Көл облусу → Ысык-Көл району"
    if (/→|->|➔/.test(s)) {
      const chainTr = translateLocationChain(s, lang);
      if (chainTr) return chainTr;
    }

    let m;

    // 1. Duration: "7 days", "1 day", "⏱ 7 days"
    m = s.match(/^(⏱\s*)?(\d+)\s*days?$/i);
    if (m) {
      const prefix = m[1] ? "⏱ " : "";
      const n = m[2];
      if (lang === "en") return `${prefix}${n} ${Number(n) === 1 ? "day" : "days"}`;
      if (lang === "ru") return `${prefix}${n} ${ruDaysWord(n)}`;
      if (lang === "ky") return `${prefix}${n} күн`;
      if (lang === "tr") return `${prefix}${n} gün`;
    }

    // 2. Duration + Country: "7 days • Kyrgyzstan" or "5 days · Uzbekistan"
    m = s.match(/^(\d+)\s*days?\s*([•·|-])\s*(.+)$/i);
    if (m) {
      const n = m[1];
      const sep = m[2];
      const loc = translateCountryList(m[3], lang);
      if (lang === "en") return `${n} ${Number(n) === 1 ? "day" : "days"} ${sep} ${loc}`;
      if (lang === "ru") return `${n} ${ruDaysWord(n)} ${sep} ${loc}`;
      if (lang === "ky") return `${n} күн ${sep} ${loc}`;
      if (lang === "tr") return `${n} gün ${sep} ${loc}`;
    }

    // 3. Experience: "10 years", "5+ years"
    m = s.match(/^(\d+\+?)\s*years?$/i);
    if (m) {
      const n = m[1];
      if (lang === "en") return `${n} years`;
      if (lang === "ru") return `${n} лет`;
      if (lang === "ky") return `${n} жыл`;
      if (lang === "tr") return `${n} yıl`;
    }

    // 4. Discount badge: "🔥 15% OFF" or "-15% OFF" or "15% OFF" or "🔥 30% OFF · Bishkek"
    m = s.match(/^(🔥\s*)?(-?\d+)%\s*OFF(\s*[·•]\s*(.+))?$/i);
    if (m) {
      const fire = m[1] ? "🔥 " : "";
      const pct = m[2].replace(/^-/, "");
      const locSuffix = m[4] ? ` · ${translateCountryList(m[4], lang)}` : "";
      if (lang === "en") return `${fire}${pct}% OFF${locSuffix}`;
      if (lang === "ru") return `${fire}Скидка ${pct}%${locSuffix}`;
      if (lang === "ky") return `${fire}${pct}% Арзандатуу${locSuffix}`;
      if (lang === "tr") return `${fire}%${pct} İndirim${locSuffix}`;
    }

    // 4b. Discount applied: "🔥 20% discount applied!"
    m = s.match(/^(🔥\s*)?(\d+)%\s*discount applied!?$/i);
    if (m) {
      const fire = m[1] ? "🔥 " : "";
      const pct = m[2];
      if (lang === "en") return `${fire}${pct}% discount applied!`;
      if (lang === "ru") return `${fire}Скидка ${pct}% применена!`;
      if (lang === "ky") return `${fire}${pct}% арзандатуу колдонулду!`;
      if (lang === "tr") return `${fire}%${pct} indirim uygulandı!`;
    }

    // 5. Save badge: "Save 255 USD" or "Save $255"
    m = s.match(/^Save\s*\$?(\d+)\s*(USD)?$/i);
    if (m) {
      const amt = m[1];
      if (lang === "en") return `Save ${amt} USD`;
      if (lang === "ru") return `Экономия ${amt} USD`;
      if (lang === "ky") return `${amt} USD үнөмдөө`;
      if (lang === "tr") return `${amt} USD Tasarruf`;
    }

    // 6. Bookings count: "🔥 34 booked" or "34 booked" or "• 🔥 34 booked"
    m = s.match(/^([•·]\s*)?(🔥\s*)?(\d+)\s*booked$/i);
    if (m) {
      const bullet = m[1] ? "• " : "";
      const fire = m[2] ? "🔥 " : "";
      const cnt = m[3];
      if (lang === "en") return `${bullet}${fire}${cnt} booked`;
      if (lang === "ru") return `${bullet}${fire}${cnt} забронировано`;
      if (lang === "ky") return `${bullet}${fire}${cnt} брондолду`;
      if (lang === "tr") return `${bullet}${fire}${cnt} rezervasyon`;
    }

    // 7. Standalone Rank badge: "🏆 #1 Bestseller" or "🔥 Top #2"
    m = s.match(/^🔥\s*Top\s*#(\d+)$/i);
    if (m) {
      const r = m[1];
      if (lang === "en") return `🔥 Top #${r}`;
      if (lang === "ru") return `🔥 Топ #${r}`;
      if (lang === "ky") return `🔥 Топ #${r}`;
      if (lang === "tr") return `🔥 Popüler #${r}`;
    }
    if (/^🏆\s*#1\s*Bestseller$/i.test(s) || /^🔥\s*Топ\s*#1\s*[·•-]\s*Bestseller$/i.test(s)) {
      if (lang === "en") return "🏆 #1 Bestseller";
      if (lang === "ru") return "🏆 #1 Бестселлер";
      if (lang === "ky") return "🏆 #1 Хит тур";
      if (lang === "tr") return "🏆 #1 Çok Satan";
    }

    // 8. Rank / Top-Selling badge with country: "🏆 #1 Bestseller · Kyrgyzstan" or "🔥 #2 Top Seller · Uzbekistan" or "✨ Kyrgyzstan"
    m = s.match(/^(🏆\s*#1(?:\s*Bestseller)?|🔥\s*(?:Top\s*)?#\d+(?:\s*Top\s*Seller)?|⭐\s*Featured)\s*[·•]\s*(.+)$/i) || s.match(/^(✨)\s*(.+)$/);
    if (m) {
      const rawBadge = m[1];
      const loc = translateCountryList(m[2], lang);
      if (rawBadge === "✨") {
        return `✨ ${loc}`;
      }
      let badge = rawBadge;
      if (/Bestseller/i.test(rawBadge)) {
        if (lang === "ru") badge = "🏆 #1 Бестселлер";
        else if (lang === "ky") badge = "🏆 #1 Хит тур";
        else if (lang === "tr") badge = "🏆 #1 Çok Satan";
      } else if (/#(\d+)/i.test(rawBadge)) {
        const rankNum = rawBadge.match(/#(\d+)/)[1];
        if (lang === "ru") badge = `🔥 Топ #${rankNum}`;
        else if (lang === "ky") badge = `🔥 Топ #${rankNum}`;
        else if (lang === "tr") badge = `🔥 Popüler #${rankNum}`;
      } else if (/Featured/i.test(rawBadge)) {
        if (lang === "ru") badge = "⭐ Рекомендуем";
        else if (lang === "ky") badge = "⭐ Сунушталат";
        else if (lang === "tr") badge = "⭐ Öne Çıkan";
      }
      return `${badge} · ${loc}`;
    }

    // 9. Tour Plans badge: "04 Tour Plans", "05 Tour Plans"
    m = s.match(/^(\d+)\s*Tour Plans?$/i);
    if (m) {
      const n = m[1];
      if (lang === "en") return `${n} Tour plans`;
      if (lang === "ru") return `${n} Вариантов тура`;
      if (lang === "ky") return `${n} Тур планы`;
      if (lang === "tr") return `${n} Tur planı`;
    }

    // 10. Traveler count options: "01 person", "02 persons", "04+ persons", "Up to 10", "Up to 12 persons"
    m = s.match(/^(\d+\+?)\s*persons?$/i);
    if (m) {
      const n = m[1];
      const num = parseInt(n, 10);
      if (lang === "en") return `${n} ${num === 1 ? "person" : "persons"}`;
      if (lang === "ru") return `${n} чел.`;
      if (lang === "ky") return `${n} адам`;
      if (lang === "tr") return `${n} kişi`;
    }
    m = s.match(/^(👥\s*)?Up to\s*(\d+)(?:\s*(persons|people|guests|travelers))?$/i);
    if (m) {
      const icon = m[1] ? "👥 " : "";
      const n = m[2];
      if (lang === "en") return `${icon}${m[3] ? `Up to ${n} ${m[3]}` : `Up to ${n}`}`;
      if (lang === "ru") return `${icon}До ${n} чел.`;
      if (lang === "ky") return `${icon}${n} адамга чейин`;
      if (lang === "tr") return `${icon}En fazla ${n} kişi`;
    }

    // 11. Dates like "18 Nov 2026" or "📅 18 Nov 2026"
    m = s.match(/^(📅\s*)?(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{4})$/i);
    if (m) {
      const cal = m[1] ? "📅 " : "";
      const day = m[2];
      const monKey = m[3].charAt(0).toUpperCase() + m[3].slice(1, 3).toLowerCase();
      const yr = m[4];
      const mon = MONTH_MAP[monKey]?.[lang] || monKey;
      return `${cal}${day} ${mon} ${yr}`;
    }

    // 11b. Date ranges in reservation modal: "25 Oct 2026 – 30 Oct 2026 (Guaranteed Group)"
    m = s.match(/^(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{4})\s*[–-]\s*(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{4})(?:\s*\((.+)\))?$/i);
    if (m) {
      const d1 = m[1], m1Key = m[2].charAt(0).toUpperCase() + m[2].slice(1, 3).toLowerCase(), y1 = m[3];
      const d2 = m[4], m2Key = m[5].charAt(0).toUpperCase() + m[5].slice(1, 3).toLowerCase(), y2 = m[6];
      const mon1 = MONTH_MAP[m1Key]?.[lang] || m1Key;
      const mon2 = MONTH_MAP[m2Key]?.[lang] || m2Key;
      let note = m[7] || "";
      if (note) {
        const noteMap = {
          "Guaranteed Group": { en: "Guaranteed Group", ru: "Гарантированная группа", ky: "Кепилденген топ", tr: "Garantili Grup" },
          "Autumn Season": { en: "Autumn Season", ru: "Осенний сезон", ky: "Күзгү сезон", tr: "Sonbahar Sezonu" },
          "Nowruz Spring Festival": { en: "Nowruz Spring Festival", ru: "Весенний праздник Нооруз", ky: "Нооруз майрамы", tr: "Nevruz Bahar Festivali" },
          "Jailoo Opening": { en: "Jailoo Opening", ru: "Открытие сезона джайлоо", ky: "Жайлоо сезонунун ачылышы", tr: "Yayla Sezonu Açılışı" },
          "Summer High Season": { en: "Summer High Season", ru: "Высокий летний сезон", ky: "Жайкы жогорку сезон", tr: "Yaz Yüksek Sezonu" }
        };
        note = ` (${noteMap[note]?.[lang] || note})`;
      }
      return `${d1} ${mon1} ${y1} – ${d2} ${mon2} ${y2}${note}`;
    }

    // 12. Step & Question indicators: "Step 1 of 4", "Question 1", "25% Completed", "98% Match"
    m = s.match(/^Question\s*(\d+)$/i);
    if (m) {
      const q = m[1];
      if (lang === "en") return `Question ${q}`;
      if (lang === "ru") return `Вопрос ${q}`;
      if (lang === "ky") return `${q}-суроо`;
      if (lang === "tr") return `Soru ${q}`;
    }
    m = s.match(/^Step\s*(\d+)\s*of\s*(\d+)$/i);
    if (m) {
      const a = m[1], b = m[2];
      if (lang === "en") return `Step ${a} of ${b}`;
      if (lang === "ru") return `Шаг ${a} из ${b}`;
      if (lang === "ky") return `${b} кадамдын ${a}-кадамы`;
      if (lang === "tr") return `Adım ${a} / ${b}`;
    }
    m = s.match(/^(\d+)%\s*Completed$/i);
    if (m) {
      const p = m[1];
      if (lang === "en") return `${p}% Completed`;
      if (lang === "ru") return `Завершено на ${p}%`;
      if (lang === "ky") return `${p}% Аткарылды`;
      if (lang === "tr") return `%${p} Tamamlandı`;
    }
    m = s.match(/^(\d+)%\s*Match$/i);
    if (m) {
      const pct = m[1];
      if (lang === "en") return `${pct}% Match`;
      if (lang === "ru") return `Совпадение ${pct}%`;
      if (lang === "ky") return `${pct}% Дал келүү`;
      if (lang === "tr") return `%${pct} Eşleşme`;
    }

    // 13. Deposit notice: "30% deposit required: $267 USD" or "30% deposit estimate: 165 USD"
    m = s.match(/^(\d+)%\s*deposit\s+(?:required|estimate):\s*(.+)$/i);
    if (m) {
      const pct = m[1], amt = m[2];
      if (lang === "en") return `${pct}% deposit estimate: ${amt}`;
      if (lang === "ru") return `Предоплата ${pct}%: ${amt}`;
      if (lang === "ky") return `${pct}% алдын ала төлөм: ${amt}`;
      if (lang === "tr") return `%${pct} kapora: ${amt}`;
    }

    // 13b. Discount applied with per-person price: "🔥 20% discount applied! (440 USD / person)" or "🔥 20% discount applied!"
    m = s.match(/^(🔥\s*)?(\d+)%\s*discount applied!(?:\s*\((.+?)\s*\/\s*person\))?$/i);
    if (m) {
      const fire = m[1] ? "🔥 " : "";
      const pct = m[2], pricePart = m[3];
      if (pricePart) {
        if (lang === "en") return `${fire}${pct}% discount applied! (${pricePart} / person)`;
        if (lang === "ru") return `${fire}Скидка ${pct}% применена! (${pricePart} / чел.)`;
        if (lang === "ky") return `${fire}${pct}% арзандатуу колдонулду! (${pricePart} / адамга)`;
        if (lang === "tr") return `${fire}%${pct} indirim uygulandı! (${pricePart} / kişi)`;
      } else {
        if (lang === "en") return `${fire}${pct}% discount applied!`;
        if (lang === "ru") return `${fire}Скидка ${pct}% применена!`;
        if (lang === "ky") return `${fire}${pct}% арзандатуу колдонулду!`;
        if (lang === "tr") return `${fire}%${pct} indirim uygulandı!`;
      }
    }

    // 13c. Rate per person: "$450 / person" or "450 USD / person"
    m = s.match(/^(\$?\s*[\d,]+\s*(?:USD)?)\s*\/\s*person$/i);
    if (m) {
      const cost = m[1].trim();
      if (lang === "en") return `${cost} / person`;
      if (lang === "ru") return `${cost} / чел.`;
      if (lang === "ky") return `${cost} / адам башына`;
      if (lang === "tr") return `${cost} / kişi başı`;
    }

    // 13d. Solo rate: "/ pers · Solo: $650 USD"
    m = s.match(/^\/\s*pers\s*[·•]\s*Solo:\s*(.+)$/i);
    if (m) {
      const cost = m[1].trim();
      if (lang === "en") return `/ pers · Solo: ${cost}`;
      if (lang === "ru") return `/ чел. · Соло: ${cost}`;
      if (lang === "ky") return `/ адам · Жалгыз: ${cost}`;
      if (lang === "tr") return `/ kişi · Tek: ${cost}`;
    }

    // 14. Tour Name + Price in select options: "Sary-Chelek Alpine Lakes Trek ($1,000 USD)"
    m = s.match(/^(.+?)\s*\((\$[\d,]+\s*USD)\)$/i);
    if (m) {
      const baseTitle = normText(m[1]);
      const pricePart = m[2];
      const entry = NORM_PHRASES.get(baseTitle);
      if (entry) {
        const trTitle = lang === "en" ? (entry.en || m[1]) : (entry[lang] || m[1]);
        return `${trTitle} (${pricePart})`;
      }
    }

    // 14b. Welcome heading on tour.html: "Welcome to «Issyk-Kul & Song-Kul Nomad Odyssey»!"
    m = s.match(/^Welcome to\s*[«"“]?(.+?)[»"”]?!$/i);
    if (m) {
      const rawTourTitle = normText(m[1]);
      const entry = NORM_PHRASES.get(rawTourTitle);
      const trTitle = entry ? (lang === "en" ? (entry.en || m[1]) : (entry[lang] || m[1])) : m[1];
      if (lang === "en") return `Welcome to «${trTitle}»!`;
      if (lang === "ru") return `Добро пожаловать в тур «${trTitle}»!`;
      if (lang === "ky") return `«${trTitle}» туруна кош келиңиз!`;
      if (lang === "tr") return `«${trTitle}» Turuna Hoş Geldiniz!`;
    }

    // 14c. Page title on tour.html: "Issyk-Kul & Song-Kul Nomad Odyssey — Elaman Travel"
    m = s.match(/^(.+?)\s*[—–-]\s*Elaman Travel$/i);
    if (m) {
      const rawTourTitle = normText(m[1]);
      const entry = NORM_PHRASES.get(rawTourTitle);
      if (entry) {
        const trTitle = lang === "en" ? (entry.en || m[1]) : (entry[lang] || m[1]);
        return `${trTitle} — Elaman Travel`;
      }
    }

    // 14d. Duration with nights: "2 days / 1 night", "5 days / 4 nights"
    m = s.match(/^(⏱\s*)?(\d+)\s*days?\s*\/\s*(\d+)\s*nights?$/i);
    if (m) {
      const prefix = m[1] ? "⏱ " : "";
      const d = m[2], n = m[3];
      const nNum = Math.abs(parseInt(n, 10));
      const ruNights = (nNum % 10 === 1 && nNum % 100 !== 11) ? "ночь" : ((nNum % 10 >= 2 && nNum % 10 <= 4 && (nNum % 100 < 10 || nNum % 100 >= 20)) ? "ночи" : "ночей");
      if (lang === "en") return `${prefix}${d} ${Number(d) === 1 ? "day" : "days"} / ${n} ${Number(n) === 1 ? "night" : "nights"}`;
      if (lang === "ru") return `${prefix}${d} ${ruDaysWord(d)} / ${n} ${ruNights}`;
      if (lang === "ky") return `${prefix}${d} күн / ${n} түн`;
      if (lang === "tr") return `${prefix}${d} gün / ${n} gece`;
    }

    // 15. Itinerary Day prefix: "Day 1", "Day 2: Bishkek - Song-Kul"
    m = s.match(/^Day\s*(\d+)(\s*[:–-]\s*.*)?$/i);
    if (m) {
      const d = m[1];
      const rest = m[2] || "";
      if (lang === "en") return `Day ${d}${rest}`;
      if (lang === "ru") return `День ${d}${rest}`;
      if (lang === "ky") return `${d}-күн${rest}`;
      if (lang === "tr") return `${d}. Gün${rest}`;
    }

    // 16. Road Map stats in Kyrgyz (from tour.js): "412 км" and "6 саат 25 мүнөт" and "Аралык чекит #1"
    m = s.match(/^(\d+(?:[.,]\d+)?)\s*км$/i);
    if (m) {
      const km = m[1];
      if (lang === "en") return `${km} km`;
      if (lang === "ru") return `${km} км`;
      if (lang === "ky") return `${km} км`;
      if (lang === "tr") return `${km} km`;
    }
    m = s.match(/^(\d+)\s*саат\s*(\d+)\s*мүнөт$/i);
    if (m) {
      const h = m[1], min = m[2];
      if (lang === "en") return `${h} hr ${min} min`;
      if (lang === "ru") return `${h} ч ${min} мин`;
      if (lang === "ky") return `${h} саат ${min} мин`;
      if (lang === "tr") return `${h} sa ${min} dk`;
    }
    m = s.match(/^Аралык чекит #(\d+)$/i);
    if (m) {
      const pt = m[1];
      if (lang === "en") return `Waypoint #${pt}`;
      if (lang === "ru") return `Промежуточная точка #${pt}`;
      if (lang === "ky") return `Аралык чекит #${pt}`;
      if (lang === "tr") return `Ara Nokta #${pt}`;
    }

    // 17. Price per unit: "150 USD / unit"
    m = s.match(/^(.+?)\s*\/\s*unit$/i);
    if (m) {
      const pricePart = m[1];
      if (lang === "en") return `${pricePart} / unit`;
      if (lang === "ru") return `${pricePart} / ед.`;
      if (lang === "ky") return `${pricePart} / бирдик`;
      if (lang === "tr") return `${pricePart} / adet`;
    }

    // 18. Comma-separated countries or pin-prefixed country: "Kyrgyzstan, Kazakhstan" or "📍 Kyrgyzstan"
    if (/^📍\s*(.+)$/.test(s)) {
      return translateCountryList(s, lang);
    }
    if (/^(Kyrgyzstan|Kazakhstan|Uzbekistan|Tajikistan|Turkey|Central Asia)(\s*,\s*(Kyrgyzstan|Kazakhstan|Uzbekistan|Tajikistan|Turkey|Central Asia))+$/i.test(s)) {
      return translateCountryList(s, lang);
    }

    // 18b. Private tour Duo price line: "Duo (2 pers): $1,200 / pers"
    m = s.match(/^Duo \(2 pers\):\s*(.+?)\s*\/\s*pers$/i);
    if (m) {
      const priceVal = m[1];
      if (lang === "en") return `Duo (2 pers): ${priceVal} / pers`;
      if (lang === "ru") return `Для двоих (2 чел.): ${priceVal} / чел.`;
      if (lang === "ky") return `Экөө үчүн (2 адам): ${priceVal} / адам`;
      if (lang === "tr") return `İkili (2 kişi): ${priceVal} / kişi`;
    }

    // 19. Truncated descriptions ending with "…" or "..." (e.g. related tours cards)
    if (s.endsWith("…") || s.endsWith("...")) {
      const prefix = s.replace(/(?:…|\.+)$/, "").trim();
      if (prefix.length >= 25) {
        for (const [k, v] of NORM_PHRASES.entries()) {
          if (k.startsWith(prefix)) {
            const trFull = lang === "en" ? (v.en || k) : (v[lang] || k);
            return trFull.length > 120 ? `${trFull.slice(0, 117)}…` : trFull;
          }
        }
      }
    }

    return null;
  }

  /* =========================================================
     CORE DOM TRANSLATION ENGINE
     ========================================================= */
  let currentActiveLang = getCurrentLanguage();
  let isApplyingTranslation = false;
  let domObserver = null;

  const BLOCK_CHILD_SELECTOR = "div, section, article, main, header, footer, nav, ul, ol, li, table, form, h1, h2, h3, h4, h5, h6, p";

  function getCurrentLanguage() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored && SUPPORTED_LANGS.includes(stored.toLowerCase())) {
        return stored.toLowerCase();
      }
      if (typeof navigator !== "undefined" && navigator.language) {
        const bl = navigator.language.slice(0, 2).toLowerCase();
        if (bl === "ru") return "ru";
        if (bl === "ky" || bl === "kg") return "ky";
        if (bl === "tr") return "tr";
      }
    } catch (e) {}
    return "en";
  }

  const ACRONYM_KEEP = new Set([
    "USD", "KGS", "EUR", "RUB", "TRY", "GBP", "KZT", "UZS", "TJS",
    "SUV", "VIP", "FAQ", "FAQS", "UNESCO", "ЮНЕСКО", "B2B", "CRM", "API", "GPS", "SIM", "ESIM", "ATM", "PDF", "CEO",
    "KG", "RU", "EN", "TR", "KY", "UZ", "KZ", "TJ", "USA", "UK", "UAE",
    "II", "III", "IV", "VI", "VII", "VIII", "IX", "XI", "XII", "XIV", "XV", "XVI", "XIX", "XX",
    "SOS", "COVID", "PCR", "PIN", "URL", "HTML", "CSS", "AI", "ИИ", "США", "СНГ", "УАЗ", "ЭКСПО", "SSS"
  ]);

  function normalizeAllCapsText(str) {
    if (!str || typeof str !== "string") return str;
    const letters = str.match(/[A-Za-zА-Яа-яЁёӨөҮүҢңÇçĞğİıÖöŞşÜü]/g);
    if (!letters || letters.length < 3) return str;
    // Check if every letter in the string is uppercase
    const allUpper = letters.every(ch => ch === ch.toUpperCase() && ch !== ch.toLowerCase());
    if (!allUpper) return str;
    // Check if the words are only known acronyms
    const words = str.match(/[A-Za-zА-Яа-яЁёӨөҮүҢңÇçĞğİıÖöŞşÜü]+/g) || [];
    if (words.every(w => ACRONYM_KEEP.has(w))) return str;
    // Convert to sentence case (first letter uppercase, rest lowercase, keeping acronyms uppercase)
    let seenFirstWord = false;
    return str.replace(/[A-Za-zА-Яа-яЁёӨөҮүҢңÇçĞğİıÖöŞşÜü]+/g, (word) => {
      if (ACRONYM_KEEP.has(word)) {
        seenFirstWord = true;
        return word;
      }
      const lower = word.toLocaleLowerCase();
      if (!seenFirstWord) {
        seenFirstWord = true;
        return lower.charAt(0).toLocaleUpperCase() + lower.slice(1);
      }
      return lower;
    });
  }

  function lookupPhrase(raw, lang) {
    const key = normText(raw);
    if (!key) return null;

    let entry = NORM_PHRASES.get(key) || NORM_PLACEHOLDERS.get(key);
    if (!entry) {
      entry = NORM_PHRASES_LOWER.get(key.toLowerCase());
    }
    if (!entry) {
      // Punctuation and smiley/bracket stripping fallback: e.g. "About us)))" -> "About us", "Орто Азия Берметтерин саякаттоо!" -> "Орто Азия Берметтерин саякаттоо"
      const strippedTrailing = key.replace(/[\s!?,.:;()\[\]{}—–\-_*~`"«»"“”]+$/g, "").trim();
      if (strippedTrailing && strippedTrailing !== key) {
        entry = NORM_PHRASES.get(strippedTrailing) || NORM_PHRASES_LOWER.get(strippedTrailing.toLowerCase());
        if (entry) {
          const punct = key.slice(strippedTrailing.length);
          const tr = lang === "en" ? (entry.en !== undefined ? entry.en : strippedTrailing) : (entry[lang] || strippedTrailing);
          if (tr) {
            // If trailing punctuation is smileys or closing brackets/parentheses, don't append informal smileys to translation
            if (/^[)\]}\s]+$/.test(punct)) {
              return tr;
            }
            return tr + punct;
          }
        }
      }

      // Also try stripping both leading and trailing punctuation/quotes/brackets
      const strippedBoth = key.replace(/^[\s!?,.:;()\[\]{}—–\-_*~`"«»"“”]+|[\s!?,.:;()\[\]{}—–\-_*~`"«»"“”]+$/g, "").trim();
      if (strippedBoth && strippedBoth !== key && strippedBoth !== strippedTrailing) {
        entry = NORM_PHRASES.get(strippedBoth) || NORM_PHRASES_LOWER.get(strippedBoth.toLowerCase());
        if (entry) {
          const tr = lang === "en" ? (entry.en !== undefined ? entry.en : strippedBoth) : (entry[lang] || strippedBoth);
          if (tr) return tr;
        }
      }
    }
    if (entry) {
      if (lang === "en") return entry.en !== undefined ? entry.en : normText(raw);
      return entry[lang] || null;
    }

    return translateDynamicPattern(key, lang);
  }

  function applyLanguage(lang) {
    if (!SUPPORTED_LANGS.includes(lang)) lang = "en";
    currentActiveLang = lang;
    if (document.documentElement.lang !== lang) {
      document.documentElement.lang = lang;
      document.documentElement.setAttribute("lang", lang);
    }

    isApplyingTranslation = true;

    try {
      // 1. Update Dropdown UI Button (flag + code + active item)
      const cfg = LANG_CONFIG[lang] || LANG_CONFIG.en;
      document.querySelectorAll("#langCurrentFlag, .lang-current-flag").forEach(el => {
        if (el.textContent !== cfg.flag) el.textContent = cfg.flag;
      });
      document.querySelectorAll("#langCurrentCode, .lang-current-code, .lang-dropdown__current").forEach(el => {
        if (el.textContent !== cfg.code) el.textContent = cfg.code;
      });
      document.querySelectorAll(".lang-dropdown__item, .lang-option, .lang-btn").forEach(item => {
        const shouldBeActive = item.getAttribute("data-lang") === lang;
        if (item.classList.contains("active") !== shouldBeActive) {
          item.classList.toggle("active", shouldBeActive);
        }
      });

      // 2. Translate Document Title
      if (document.title) {
        if (!document._origTitle) {
          document._origTitle = document.title;
        }
        const trTitle = lookupPhrase(document._origTitle, lang);
        if (trTitle && document.title !== trTitle) {
          document.title = trTitle;
        } else if (lang === "en" && document.title !== document._origTitle) {
          document.title = document._origTitle;
        }
      }

      // 3. Translate Inline HTML Blocks safely (ONLY leaf headings/paragraphs, never containers)
      document.querySelectorAll("h1, h2, h3, h4, p").forEach(el => {
        if (el.querySelector(BLOCK_CHILD_SELECTOR)) return;

        const currentHtml = el.innerHTML;
        if (el._origHtml === undefined || (el._lastTranslatedHtml !== undefined && currentHtml !== el._lastTranslatedHtml)) {
          el._origHtml = currentHtml;
        }

        const normOrig = normHtml(el._origHtml);
        let blockEntry = NORM_HTML_BLOCKS.get(normOrig);

        // Fallback: If not in HTML_BLOCKS, replace <br> with spaces and check phrases table
        if (!blockEntry && /<br\s*\/?>/i.test(el._origHtml)) {
          const plainKey = normText(el._origHtml.replace(/<br\s*\/?>/gi, " "));
          let phraseEntry = NORM_PHRASES.get(plainKey) || NORM_PHRASES_LOWER.get(plainKey.toLowerCase());
          if (!phraseEntry) {
            const strippedKey = plainKey.replace(/[!.,?:;]+$/g, "").trim();
            if (strippedKey && strippedKey !== plainKey) {
              phraseEntry = NORM_PHRASES.get(strippedKey) || NORM_PHRASES_LOWER.get(strippedKey.toLowerCase());
            }
          }
          if (phraseEntry) {
            blockEntry = phraseEntry;
          }
        }

        // Fallback 2: Check phrase lookup for leaf headings/paragraphs without <br> (e.g. "About us)))", "Our Story", etc.)
        if (!blockEntry && !/<br\s*\/?>/i.test(el._origHtml)) {
          const rawClean = normText(el._origHtml);
          let phraseEntry = NORM_PHRASES.get(rawClean) || NORM_PHRASES_LOWER.get(rawClean.toLowerCase());
          if (!phraseEntry) {
            const strippedKey = rawClean.replace(/[\s!?,.:;()\[\]{}—–\-_*~`"«»"“”]+$/g, "").trim();
            if (strippedKey && strippedKey !== rawClean) {
              phraseEntry = NORM_PHRASES.get(strippedKey) || NORM_PHRASES_LOWER.get(strippedKey.toLowerCase());
            }
          }
          if (phraseEntry) {
            blockEntry = phraseEntry;
          } else {
            const directTranslation = lookupPhrase(rawClean, lang);
            if (directTranslation && directTranslation !== rawClean) {
              blockEntry = { [lang]: directTranslation };
              if (lang === "en") {
                blockEntry.en = directTranslation;
              }
            }
          }
        }

        if (blockEntry) {
          if (el.getAttribute("data-i18n-html-block") !== "1") {
            el.setAttribute("data-i18n-html-block", "1");
          }
          const targetHtml = (blockEntry[lang] !== undefined && blockEntry[lang] !== null)
            ? blockEntry[lang]
            : ((lang === "en" && blockEntry.en) ? blockEntry.en : el._origHtml);
          if (el.innerHTML !== targetHtml) {
            el.innerHTML = targetHtml;
          }
          el._lastTranslatedHtml = el.innerHTML;
        } else if (el.hasAttribute("data-i18n-html-block")) {
          el.removeAttribute("data-i18n-html-block");
        }
      });

      // 4. Walk all text nodes in document.body
      if (document.body) {
        const walker = document.createTreeWalker(
          document.body,
          NodeFilter.SHOW_TEXT,
          {
            acceptNode(node) {
              const parent = node.parentElement;
              if (!parent) return NodeFilter.FILTER_REJECT;
              const tag = parent.tagName;
              if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT" || tag === "CODE" || tag === "PRE" || tag === "TEXTAREA" || tag === "FONT") {
                return NodeFilter.FILTER_REJECT;
              }
              if (parent.closest("[data-no-i18n]") || parent.closest("[data-i18n-html-block]") || parent.closest(".lang-dropdown") || parent.closest(".navbar__lang") || parent.closest("font")) {
                return NodeFilter.FILTER_REJECT;
              }
              if (!node.nodeValue || !node.nodeValue.trim()) {
                return NodeFilter.FILTER_REJECT;
              }
              return NodeFilter.FILTER_ACCEPT;
            }
          }
        );

        const textNodes = [];
        while (walker.nextNode()) {
          textNodes.push(walker.currentNode);
        }

        for (const node of textNodes) {
          const currentVal = node.nodeValue;

          // If async JS modified this node's text since we last translated it, adopt the new text as _origText
          if (node._origText === undefined || (node._lastTranslatedValue !== undefined && currentVal !== node._lastTranslatedValue)) {
            node._origText = currentVal;
          }

          const rawOrig = node._origText;
          const trimmedOrig = rawOrig.trim();
          if (!trimmedOrig) continue;

          const translated = lookupPhrase(trimmedOrig, lang);
          if (translated !== null && translated !== undefined) {
            const leadingSpace = rawOrig.match(/^\s*/)[0];
            const trailingSpace = rawOrig.match(/\s*$/)[0];
            const cleanTranslated = typeof translated === 'string' ? translated.replace(/&amp;/gi, '&') : translated;
            const nextVal = leadingSpace + normalizeAllCapsText(cleanTranslated) + trailingSpace;
            if (node.nodeValue !== nextVal) {
              node.nodeValue = nextVal;
            }
            node._lastTranslatedValue = node.nodeValue;
          } else {
            const normOrig = normalizeAllCapsText(rawOrig).replace(/&amp;/gi, '&');
            const targetOrig = lang === "en" ? normOrig : normOrig;
            if (node.nodeValue !== targetOrig) {
              node.nodeValue = targetOrig;
            }
            node._lastTranslatedValue = node.nodeValue;
          }
        }
      }

      // 5. Translate Input & Textarea Placeholders
      document.querySelectorAll("input[placeholder], textarea[placeholder]").forEach(el => {
        const currentPh = el.getAttribute("placeholder") || "";
        if (el._origPlaceholder === undefined || (el._lastTranslatedPlaceholder !== undefined && currentPh !== el._lastTranslatedPlaceholder)) {
          el._origPlaceholder = currentPh;
        }
        const key = normText(el._origPlaceholder);
        const entry = NORM_PLACEHOLDERS.get(key) || NORM_PHRASES.get(key);
        if (entry) {
          const nextPh = lang === "en" ? (entry.en || el._origPlaceholder) : (entry[lang] || el._origPlaceholder);
          if (el.getAttribute("placeholder") !== nextPh) {
            el.setAttribute("placeholder", nextPh);
          }
          el._lastTranslatedPlaceholder = nextPh;
        } else if (lang === "en" && el._origPlaceholder) {
          if (el.getAttribute("placeholder") !== el._origPlaceholder) {
            el.setAttribute("placeholder", el._origPlaceholder);
          }
          el._lastTranslatedPlaceholder = el._origPlaceholder;
        }
      });

      // 6. Explicitly translate <select> options for browser reliability
      document.querySelectorAll("select option").forEach(opt => {
        const currentText = (opt.textContent || "").trim();
        if (opt._origOptionText === undefined || (opt._lastTranslatedOptionText !== undefined && currentText !== opt._lastTranslatedOptionText)) {
          opt._origOptionText = currentText;
        }
        const key = normText(opt._origOptionText);
        const entry = NORM_PHRASES.get(key);
        if (entry) {
          const nextText = lang === "en" ? (entry.en || opt._origOptionText) : (entry[lang] || opt._origOptionText);
          if (opt.textContent !== nextText) {
            opt.textContent = nextText;
          }
          opt._lastTranslatedOptionText = nextText;
        } else if (lang === "en" && opt._origOptionText) {
          if (opt.textContent !== opt._origOptionText) {
            opt.textContent = opt._origOptionText;
          }
          opt._lastTranslatedOptionText = opt._origOptionText;
        }
      });
    } finally {
      if (domObserver) {
        domObserver.takeRecords();
      }
      isApplyingTranslation = false;
    }
  }

  function setLanguage(lang) {
    if (!SUPPORTED_LANGS.includes(lang)) lang = "en";
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {}
    applyLanguage(lang);
    document.querySelectorAll(".lang-dropdown.open").forEach(d => d.classList.remove("open"));
    try {
      window.dispatchEvent(new CustomEvent("languageChanged", { detail: { lang } }));
    } catch (e) {}
  }

  /* =========================================================
     EVENT DELEGATION & REACTIVE MUTATION OBSERVER
     ========================================================= */
  document.addEventListener("click", function (e) {
    const targetEl = e.target && e.target.nodeType === 1 ? e.target : (e.target && e.target.parentElement);
    if (!targetEl) return;

    // 1. Language dropdown toggle button
    const toggleBtn = targetEl.closest("#langDropdownBtn, .lang-dropdown__btn");
    if (toggleBtn) {
      e.preventDefault();
      e.stopPropagation();
      const parentDropdown = toggleBtn.closest(".lang-dropdown") || document.getElementById("langDropdown");
      if (parentDropdown) {
        parentDropdown.classList.toggle("open");
      }
      return;
    }

    // 2. Tours dropdown toggle button
    const toursToggle = targetEl.closest("#toursDropdownBtn, .navbar__dropdown .dropdown-toggle, .dropdown-toggle");
    if (toursToggle) {
      e.preventDefault();
      e.stopPropagation();
      const parentDropdown = toursToggle.closest(".navbar__dropdown") || document.getElementById("toursDropdown");
      if (parentDropdown) {
        const isNowOpen = parentDropdown.classList.toggle("open");
        toursToggle.setAttribute("aria-expanded", isNowOpen ? "true" : "false");
      }
      return;
    }

    // 3. Language item selection
    const item = targetEl.closest(".lang-dropdown__item, .lang-option, .lang-btn");
    if (item) {
      e.preventDefault();
      e.stopPropagation();
      const targetLang = item.getAttribute("data-lang");
      if (targetLang) {
        setLanguage(targetLang);
      }
      return;
    }

    // 4. Click outside closes dropdowns & mobile nav
    if (!targetEl.closest(".lang-dropdown")) {
      document.querySelectorAll(".lang-dropdown.open").forEach(d => d.classList.remove("open"));
    }
    if (!targetEl.closest(".navbar__dropdown")) {
      document.querySelectorAll(".navbar__dropdown.open").forEach(d => d.classList.remove("open"));
    }
    if (!targetEl.closest(".navbar__nav") && !targetEl.closest("#burger, .navbar__burger")) {
      document.querySelectorAll(".navbar__nav.open, .navbar__nav.active").forEach(nav => nav.classList.remove("open", "active"));
      document.querySelectorAll(".navbar__burger.open, .navbar__burger.active").forEach(b => b.classList.remove("open", "active"));
    }

    // 5. Close mobile nav & update active bold state when clicking a navbar link
    const navLink = targetEl.closest(".navbar__nav a");
    if (navLink) {
      const navContainer = navLink.closest(".navbar__nav");
      if (navContainer) {
        navContainer.querySelectorAll(".navbar__link").forEach(el => el.classList.remove("active"));
        if (navLink.classList.contains("dropdown-item")) {
          navContainer.querySelectorAll(".dropdown-item").forEach(el => el.classList.remove("active"));
          navLink.classList.add("active");
          const toggle = navContainer.querySelector("#toursDropdownBtn, .navbar__dropdown .dropdown-toggle");
          if (toggle) toggle.classList.add("active");
        } else if (navLink.classList.contains("navbar__link")) {
          navLink.classList.add("active");
        }
      }
      const openNav = document.querySelector(".navbar__nav.open");
      if (openNav) {
        openNav.classList.remove("open");
        const burger = document.getElementById("burger");
        if (burger) {
          burger.classList.remove("open", "active");
        }
      }
    }
  });

  function syncNavbarActiveState() {
    const navContainer = document.querySelector(".navbar__nav");
    if (!navContainer) return;
    const path = (window.location.pathname || "").toLowerCase();
    const hash = (window.location.hash || "").toLowerCase();

    navContainer.querySelectorAll(".navbar__link").forEach(el => el.classList.remove("active"));
    navContainer.querySelectorAll(".dropdown-item").forEach(el => el.classList.remove("active"));

    if (hash === "#contact") {
      const contactLink = navContainer.querySelector('a.navbar__link[href$="#contact"]');
      if (contactLink) {
        contactLink.classList.add("active");
        return;
      }
    }

    if (path.includes("tours.html") || path.includes("group-tours") || path.includes("private-tours") || path.includes("dream-tour") || path.includes("tour.html")) {
      const toggle = navContainer.querySelector("#toursDropdownBtn, .navbar__dropdown .dropdown-toggle");
      if (toggle) toggle.classList.add("active");
      if (path.includes("private-tours")) {
        const sub = navContainer.querySelector('a.dropdown-item[href*="private-tours"]');
        if (sub) sub.classList.add("active");
      } else if (path.includes("dream-tour")) {
        const sub = navContainer.querySelector('a.dropdown-item[href*="dream-tour"]');
        if (sub) sub.classList.add("active");
      } else if (path.includes("group-tours")) {
        const sub = navContainer.querySelector('a.dropdown-item[href*="group-tours"]');
        if (sub) sub.classList.add("active");
      } else if (path.endsWith("tours.html") || path.includes("tours.html")) {
        const sub = navContainer.querySelector('a.dropdown-item[href="tours.html"], a.dropdown-item[href*="tours.html"]');
        if (sub) sub.classList.add("active");
      } else {
        const sub = navContainer.querySelector('a.dropdown-item[href*="group-tours"]');
        if (sub) sub.classList.add("active");
      }
      return;
    }

    if (path.includes("destinations")) {
      const destLink = navContainer.querySelector('a.navbar__link[href*="destinations"]');
      if (destLink) destLink.classList.add("active");
      return;
    }

    if (path.includes("attractions")) {
      const attrLink = navContainer.querySelector('a.navbar__link[href*="attractions"]');
      if (attrLink) attrLink.classList.add("active");
      return;
    }

    const homeLink = navContainer.querySelector('a.navbar__link[href="index.html"]');
    if (homeLink) homeLink.classList.add("active");
  }

  window.addEventListener("hashchange", syncNavbarActiveState);

  let mutationTimer = null;
  let refreshCount = 0;
  let refreshCooldownTimer = null;

  function scheduleRefresh() {
    if (isApplyingTranslation) return;
    refreshCount++;
    if (refreshCount > 6) {
      // Loop protection: break runaway mutation loops
      return;
    }
    if (refreshCooldownTimer) clearTimeout(refreshCooldownTimer);
    refreshCooldownTimer = setTimeout(() => {
      refreshCount = 0;
    }, 2000);

    if (mutationTimer) clearTimeout(mutationTimer);
    mutationTimer = setTimeout(() => {
      applyLanguage(currentActiveLang);
    }, 150);
  }

  function initI18n() {
    syncNavbarActiveState();
    currentActiveLang = getCurrentLanguage();
    applyLanguage(currentActiveLang);
    fetchDynamicCustomTranslations();

    if (window.MutationObserver && document.body) {
      domObserver = new MutationObserver(mutations => {
        if (isApplyingTranslation) return;
        let shouldRefresh = false;
        for (const m of mutations) {
          const target = m.target;
          if (target && target.nodeType === 1) {
            const el = target;
            if (el.tagName === 'FONT' || (el.closest && (el.closest('font') || el.closest('.site-custom-logo') || el.closest('.lang-dropdown') || el.closest('#langDropdown')))) {
              continue;
            }
          }
          if ((m.type === "childList" && (m.addedNodes.length > 0 || m.removedNodes.length > 0)) || m.type === "characterData") {
            shouldRefresh = true;
            break;
          }
        }
        if (shouldRefresh) {
          scheduleRefresh();
        }
      });

      domObserver.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
      });
    }
  }

  // Universal variable & helper functions for global translation
  window.t = function (str, lang) {
    if (!str) return str;
    const l = lang || currentActiveLang || "en";
    return lookupPhrase(str, l) || str;
  };
  window.elamanT = window.t;
  window.I18N_VARS = {
    get lang() { return currentActiveLang || "en"; },
    t: (str, lang) => window.t(str, lang),
    translate: (str, lang) => window.t(str, lang),
    format: (template, vars, lang) => {
      const activeLang = lang || currentActiveLang || "en";
      let tr = window.t(template, activeLang);
      if (vars && typeof vars === "object") {
        for (const [k, v] of Object.entries(vars)) {
          tr = tr.replace(new RegExp(`\\{${k}\\}`, "g"), v);
        }
      }
      return tr;
    }
  };

  // Expose public API
  window.elamanI18n = {
    setLanguage,
    applyLanguage,
    getLanguage: getCurrentLanguage,
    getLang: getCurrentLanguage,
    refresh: () => applyLanguage(currentActiveLang),
    registerCustomTranslations,
    fetchDynamicCustomTranslations,
    t: (str, lang) => window.t(str, lang),
    rawLookup: (str, lang) => lookupPhrase(str, lang || currentActiveLang),
    supportedLanguages: SUPPORTED_LANGS,
    phrases: ELAMAN_TRANSLATIONS.PHRASES,
    vars: window.I18N_VARS
  };

  window.__elamanTranslateLocation = (raw, lang) => translateLocationChain(raw, lang || currentActiveLang) || raw;
  window.__elamanLookupPhrase = (str, lang) => lookupPhrase(str, lang || currentActiveLang);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initI18n);
  } else {
    initI18n();
  }
})();

/* =========================================================
   ELAMAN TRAVEL — UNIVERSAL DYNAMIC WHATSAPP MANAGER
   Ensures ALL WhatsApp buttons, links, modals, forms & JS
   across every single page use the admin-configured phone number.
   ========================================================= */
(function () {
  'use strict';

  function cleanDigits(value) {
    const digits = String(value ?? '').replace(/\D/g, '');
    if (!digits) return '996700123456';
    if (digits.startsWith('996')) return digits;
    if (digits.startsWith('0') && digits.length === 10) return `996${digits.slice(1)}`;
    return digits;
  }

  let activePhone = '+996 700 123 456';
  try {
    const cached = localStorage.getItem('elaman_site_whatsapp');
    if (cached) activePhone = cached;
  } catch (_) {}

  window.ELAMAN_SITE_WHATSAPP = window.ELAMAN_SITE_WHATSAPP || activePhone;

  function getCleanPhone() {
    return cleanDigits(window.ELAMAN_SITE_WHATSAPP || activePhone);
  }

  function buildWhatsAppLink(text = '') {
    const phone = getCleanPhone();
    const base = `https://wa.me/${phone}`;
    if (!text) return base;
    return `${base}?text=${encodeURIComponent(text)}`;
  }

  function updateAllWhatsAppLinks() {
    const currentClean = getCleanPhone();
    const anchors = document.querySelectorAll('a[href*="wa.me/"], a[href*="api.whatsapp.com/send"]');
    anchors.forEach((anchor) => {
      const href = anchor.getAttribute('href') || '';
      const matchText = href.match(/[?&]text=([^&]+)/i);
      const existingText = matchText ? decodeURIComponent(matchText[1]) : '';
      const newHref = existingText ? `https://wa.me/${currentClean}?text=${encodeURIComponent(existingText)}` : `https://wa.me/${currentClean}`;
      if (anchor.getAttribute('href') !== newHref) {
        anchor.setAttribute('href', newHref);
      }
    });
  }

  // Wrap window.open to intercept hardcoded wa.me calls across all inline page scripts
  if (typeof window !== 'undefined' && window.open) {
    const originalOpen = window.open;
    window.open = function (url, target, features) {
      if (typeof url === 'string' && (url.includes('wa.me/') || url.includes('api.whatsapp.com/send'))) {
        const currentClean = getCleanPhone();
        const matchText = url.match(/[?&]text=([^&]+)/i);
        const queryText = matchText ? decodeURIComponent(matchText[1]) : '';
        const rewritten = queryText ? `https://wa.me/${currentClean}?text=${encodeURIComponent(queryText)}` : `https://wa.me/${currentClean}`;
        return originalOpen.call(window, rewritten, target, features);
      }
      return originalOpen.call(window, url, target, features);
    };
  }

  let activeLogo = (function() {
    try {
      return localStorage.getItem('elaman_site_logo') || '';
    } catch (_) {
      return '';
    }
  })();

  let activeHideLogoText = (function() {
    try {
      return localStorage.getItem('elaman_site_logo_hide_text') === 'true';
    } catch (_) {
      return false;
    }
  })();

  function resolveLogoUrl(url, base) {
    if (!url) return '';
    let cleanUrl = String(url).trim();
    if (!cleanUrl) return '';
    const host = (typeof window !== 'undefined' && window.location && window.location.hostname) ? window.location.hostname : 'localhost';
    cleanUrl = cleanUrl.replace(/^https?:\/\/(localhost|127\.0\.0\.1):8000/i, `http://${host}:8000`);
    let resolved = '';
    if (/^(https?|file):\/\//i.test(cleanUrl) || cleanUrl.startsWith('data:')) {
      resolved = cleanUrl;
    } else {
      const clean = cleanUrl.replace(/^\/+/, '').replace(/^media\/images\//, '');
      const prefix = (base || (isLocalDev ? 'http://localhost:8000' : 'https://api.elamantravel.com')).replace(/\/+$/, '');
      resolved = `${prefix}/media/images/${clean.split('/').map(encodeURIComponent).join('/')}`;
    }
    if (resolved.includes('/media/images/') && !resolved.includes('?')) {
      resolved += '?v=2';
    }
    return resolved;
  }

  function updateAllLogosOnPage(logoUrl, hideText) {
    let url = (logoUrl !== undefined && logoUrl !== null) ? String(logoUrl).trim() : activeLogo;
    if (url && url.includes('/media/images/') && !url.includes('?')) {
      url += '?v=2';
    }
    const hide = (hideText !== undefined && hideText !== null) ? (hideText === true || String(hideText) === 'true') : activeHideLogoText;

    const logoElements = document.querySelectorAll('.navbar__logo');
    logoElements.forEach(logoEl => {
      const iconEl = logoEl.querySelector('.logo-icon');
      const textEl = logoEl.querySelector('.logo-text');
      let customImg = logoEl.querySelector('.site-custom-logo');
      const isFooter = !!(logoEl.closest && logoEl.closest('.footer, .footer-brand, .footer-brand-col'));

      if (url) {
        if (!customImg) {
          customImg = document.createElement('img');
          customImg.className = 'site-custom-logo';
          customImg.alt = 'Elaman Travel';
          customImg.onload = function() {
            delete this.dataset.failedSrc;
            this.style.display = 'inline-block';
            if (this.naturalWidth > 0 && this.naturalHeight > 0 && (this.naturalWidth / this.naturalHeight) > 1.8) {
              this.classList.add('site-custom-logo--wide');
            } else {
              this.classList.remove('site-custom-logo--wide');
            }
          };
          customImg.onerror = function() {
            this.dataset.failedSrc = this.src;
            this.style.display = 'none';
            if (iconEl) iconEl.style.display = '';
            if (textEl) textEl.style.display = '';
          };
          if (iconEl) {
            logoEl.insertBefore(customImg, iconEl);
          } else {
            logoEl.prepend(customImg);
          }
        }
        if (customImg.src !== url) {
          delete customImg.dataset.failedSrc;
          customImg.src = url;
        }
        if (customImg.dataset.failedSrc === customImg.src) {
          customImg.style.display = 'none';
          if (iconEl) iconEl.style.display = '';
          if (textEl) textEl.style.display = '';
          return;
        }
        customImg.style.display = 'inline-block';
        if (customImg.complete && customImg.naturalWidth > 0 && customImg.naturalHeight > 0) {
          if ((customImg.naturalWidth / customImg.naturalHeight) > 1.8) {
            customImg.classList.add('site-custom-logo--wide');
          } else {
            customImg.classList.remove('site-custom-logo--wide');
          }
        }
        if (iconEl) {
          iconEl.style.display = 'none';
        }
        if (textEl) {
          textEl.style.display = hide ? 'none' : '';
        }
      } else {
        if (customImg) {
          customImg.style.display = 'none';
        }
        if (iconEl) {
          iconEl.style.display = '';
        }
        if (textEl) {
          textEl.style.display = '';
        }
      }
    });
  }

  let cachedSiteSettings = null;

  function isSafeSocialHref(url) {
    if (!url) return false;
    const u = String(url).trim();
    if (!u || u === '#' || u.toLowerCase() === 'javascript:void(0)') return false;
    if (/^(javascript|data|vbscript):/i.test(u)) return false;
    return true;
  }

  function normalizeSiteSocialUrl(platform, rawUrl) {
    if (!rawUrl) return '';
    let u = String(rawUrl).trim();
    if (!u || u === '#' || !isSafeSocialHref(u)) return '';
    if (/^https?:\/\//i.test(u)) return u;

    const p = (platform || '').toLowerCase();
    if (u.startsWith('@')) {
      const handle = u.slice(1);
      if (p === 'telegram') return `https://t.me/${handle}`;
      if (p === 'youtube') return `https://youtube.com/@${handle}`;
      if (p === 'facebook') return `https://facebook.com/${handle}`;
      return `https://instagram.com/${handle}`;
    }

    if (/^(www\.)?(instagram\.com|facebook\.com|t\.me|telegram\.me|youtube\.com|youtu\.be|tiktok\.com|wa\.me)/i.test(u)) {
      return 'https://' + u.replace(/^https?:\/\//i, '');
    }

    return 'https://' + u;
  }

  function updateFooterContactsOnPage(data) {
    if (!data || typeof document === 'undefined') return;
    let needsRefresh = false;
    const setText = (id, val, translatable) => {
      const el = document.getElementById(id);
      if (el && val !== undefined && val !== null && String(val).trim()) {
        const nextVal = String(val).trim();
        el.textContent = nextVal;
        if (translatable) {
          el._origHtml = undefined;
          el._lastTranslatedHtml = undefined;
          needsRefresh = true;
        }
      }
    };
    setText('footerPhone', data.phone, false);
    setText('footerEmail', data.email, false);
    setText('footerAddress', data.address, true);
    setText('footerHours', data.work_hours, true);
    if (needsRefresh && window.elamanI18n && typeof window.elamanI18n.refresh === 'function') {
      window.elamanI18n.refresh();
    }
  }

  function updateAllSocialLinksOnPage(data) {
    if (!data || typeof document === 'undefined') return;
    cachedSiteSettings = data;

    const ig = normalizeSiteSocialUrl('instagram', data.instagram);
    const tg = normalizeSiteSocialUrl('telegram', data.telegram);
    const yt = normalizeSiteSocialUrl('youtube', data.youtube);
    const fb = normalizeSiteSocialUrl('facebook', data.facebook);

    // 1. Instagram pill
    const igPill = document.getElementById('socialIgPill') || document.querySelector('.social-platforms-row a[href*="instagram.com"]');
    if (igPill) {
      if (ig) {
        igPill.href = ig;
        igPill.style.display = '';
        const handle = ig.replace(/\/$/, '').split('/').pop() || 'elaman_travel_kg';
        const span = igPill.querySelector('span');
        if (span) span.textContent = `Instagram @${handle}`;
      } else if (data.instagram === '') {
        igPill.style.display = 'none';
      }
    }

    // 2. Instagram CTA
    const igCta = document.getElementById('socialIgCta');
    if (igCta) {
      if (ig) {
        igCta.href = ig;
        igCta.style.display = '';
        const handle = ig.replace(/\/$/, '').split('/').pop() || 'elaman_travel_kg';
        const span = igCta.querySelector('span');
        if (span) span.textContent = `Follow Us on Instagram @${handle}`;
      } else if (data.instagram === '') {
        igCta.style.display = 'none';
      }
    }

    // 3. Telegram pill
    const tgPill = document.getElementById('socialTgPill') || document.querySelector('.social-platforms-row a[href*="t.me"], .social-platforms-row a[href*="telegram"]');
    if (tgPill) {
      if (tg) {
        tgPill.href = tg;
        tgPill.style.display = '';
      } else if (data.telegram === '') {
        tgPill.style.display = 'none';
      }
    }

    // 4. YouTube pill
    const ytPill = document.getElementById('socialYtPill') || document.querySelector('.social-platforms-row a[href*="youtube.com"], .social-platforms-row a[href*="youtu.be"]');
    if (ytPill) {
      if (yt) {
        ytPill.href = yt;
        ytPill.style.display = '';
      } else if (data.youtube === '') {
        ytPill.style.display = 'none';
      }
    }

    // 5. Facebook pill
    const fbPill = document.getElementById('socialFbPill') || document.querySelector('.social-platforms-row a[href*="facebook.com"]');
    if (fbPill) {
      if (fb) {
        fbPill.href = fb;
        fbPill.style.display = '';
      } else if (data.facebook === '') {
        fbPill.style.display = 'none';
      }
    }

    // 6. Update general header/footer social icons across all pages
    const anchors = document.querySelectorAll('a[href*="instagram.com"], a[href*="t.me"], a[href*="telegram.me"], a[href*="youtube.com"], a[href*="facebook.com"]');
    anchors.forEach((a) => {
      if (a.id && a.id.startsWith('igPostCard')) return;
      if (a.classList && a.classList.contains('nomads-social-card')) return;
      const h = a.getAttribute('href') || '';
      if (h.includes('/p/') || h.includes('/reel/') || h.includes('embed/') || h.includes('watch?v=')) return;

      if (h.includes('instagram.com')) {
        if (ig) {
          a.setAttribute('href', ig);
          a.style.display = '';
        } else if (data.instagram === '') {
          a.style.display = 'none';
        }
      } else if (h.includes('t.me') || h.includes('telegram.me')) {
        if (tg) {
          a.setAttribute('href', tg);
          a.style.display = '';
        } else if (data.telegram === '') {
          a.style.display = 'none';
        }
      } else if (h.includes('youtube.com') || h.includes('youtu.be')) {
        if (yt) {
          a.setAttribute('href', yt);
          a.style.display = '';
        } else if (data.youtube === '') {
          a.style.display = 'none';
        }
      } else if (h.includes('facebook.com')) {
        if (fb) {
          a.setAttribute('href', fb);
          a.style.display = '';
        } else if (data.facebook === '') {
          a.style.display = 'none';
        }
      }
    });
  }

  async function syncSettingsFromBackend() {
    const hostname = (typeof window !== 'undefined' && window.location && window.location.hostname)
      ? String(window.location.hostname).toLowerCase()
      : 'elamantravel.com';
    const isLocalDev = ['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(hostname);
    const protocol = (typeof window !== 'undefined' && window.location && window.location.protocol)
      ? window.location.protocol
      : 'https:';
    const apiCandidates = [
      window.ELAMAN_API_URL,
      ...(isLocalDev ? ['http://localhost:8000', 'http://127.0.0.1:8000'] : ['https://api.elamantravel.com'])
    ].filter(Boolean);

    for (const base of apiCandidates) {
      const cleanBase = base.replace(/\/$/, '');
      try {
        const resp = await fetch(`${cleanBase}/settings/`, { cache: 'no-cache' });
        if (resp.ok) {
          const data = await resp.json();
          if (data) {
            if (data.whatsapp) {
              window.ELAMAN_SITE_WHATSAPP = data.whatsapp;
              activePhone = data.whatsapp;
              try { localStorage.setItem('elaman_site_whatsapp', data.whatsapp); } catch (_) {}
              updateAllWhatsAppLinks();
            }
            if (data.site_logo !== undefined) {
              const resolved = data.site_logo ? resolveLogoUrl(data.site_logo, cleanBase) : '';
              const hide = String(data.site_logo_hide_text) === 'true';
              activeLogo = resolved;
              activeHideLogoText = hide;
              try {
                localStorage.setItem('elaman_site_logo', resolved);
                localStorage.setItem('elaman_site_logo_hide_text', hide ? 'true' : 'false');
              } catch (_) {}
              if (data.site_favicon && window.updateFavicon) {
                const resolvedFav = resolveLogoUrl(data.site_favicon, cleanBase);
                if (resolvedFav) window.updateFavicon(resolvedFav);
              }
              updateAllLogosOnPage(resolved, hide);
            }
            updateAllSocialLinksOnPage(data);
            updateFooterContactsOnPage(data);
            return;
          }
        }
      } catch (_) {
        // try next candidate
      }
    }
  }

  const syncWhatsAppFromBackend = syncSettingsFromBackend;

  // Observe DOM additions for dynamically rendered tour cards, modals, or reviews safely
  if (typeof MutationObserver !== 'undefined') {
    let settingsObserverTimer = null;
    let isUpdatingSettings = false;
    const observer = new MutationObserver((mutations) => {
      if (isUpdatingSettings) return;
      let hasNewElements = false;
      for (const m of mutations) {
        if (m.addedNodes && m.addedNodes.length) {
          for (const node of m.addedNodes) {
            if (node.nodeType === 1) {
              const el = node;
              if (el.classList && el.classList.contains('site-custom-logo')) continue;
              if (el.tagName === 'A' || (el.querySelector && el.querySelector('a[href*="wa.me/"], a[href*="instagram.com"], .navbar__logo'))) {
                hasNewElements = true;
                break;
              }
            }
          }
        }
        if (hasNewElements) break;
      }
      if (!hasNewElements) return;

      if (settingsObserverTimer) clearTimeout(settingsObserverTimer);
      settingsObserverTimer = setTimeout(() => {
        if (isUpdatingSettings) return;
        isUpdatingSettings = true;
        try {
          updateAllWhatsAppLinks();
          updateAllLogosOnPage();
          if (cachedSiteSettings) {
            updateAllSocialLinksOnPage(cachedSiteSettings);
            updateFooterContactsOnPage(cachedSiteSettings);
          }
        } finally {
          isUpdatingSettings = false;
        }
      }, 150);
    });
    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    } else {
      document.addEventListener('DOMContentLoaded', () => {
        if (document.body) observer.observe(document.body, { childList: true, subtree: true });
      });
    }
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
      if (e.key === 'elaman_site_logo' || e.key === 'elaman_site_logo_hide_text') {
        activeLogo = localStorage.getItem('elaman_site_logo') || '';
        activeHideLogoText = localStorage.getItem('elaman_site_logo_hide_text') === 'true';
        updateAllLogosOnPage(activeLogo, activeHideLogoText);
      }
    });
    window.addEventListener('site-logo-updated', (e) => {
      if (e && e.detail) {
        activeLogo = e.detail.site_logo || '';
        activeHideLogoText = String(e.detail.site_logo_hide_text) === 'true';
        updateAllLogosOnPage(activeLogo, activeHideLogoText);
      }
    });
  }

  window.normalizeWhatsAppNumber = cleanDigits;
  window.buildWhatsAppLink = buildWhatsAppLink;
  window.updateAllWhatsAppLinks = updateAllWhatsAppLinks;
  window.updateWhatsAppLinks = updateAllWhatsAppLinks;
  window.updateAllLogosOnPage = updateAllLogosOnPage;
  window.updateAllSocialLinksOnPage = updateAllSocialLinksOnPage;
  window.updateFooterContactsOnPage = updateFooterContactsOnPage;
  window.syncSettingsFromBackend = syncSettingsFromBackend;
  window.syncWhatsAppFromBackend = syncWhatsAppFromBackend;

  // Run immediately using cached values for zero layout shift
  updateAllLogosOnPage();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      updateAllWhatsAppLinks();
      updateAllLogosOnPage();
      syncSettingsFromBackend();
    });
  } else {
    updateAllWhatsAppLinks();
    updateAllLogosOnPage();
    syncSettingsFromBackend();
  }
})();
