/**
 * ELAMAN TRAVEL — CENTRAL ASIA ATTRACTIONS DATA & MODAL SYSTEM
 * Fully integrated with FastAPI Backend, PostgreSQL & 4-Language Translation (KY, EN, RU, TR)
 * Shared between index.html, attractions.html, group-tours.html, and tour pages.
 */
(function (global) {
  'use strict';

  // 1. Centralized API URL resolver
  function getApiUrl() {
    if (typeof window !== 'undefined' && window.ELAMAN_API_URL) {
      return String(window.ELAMAN_API_URL).replace(/\/$/, '');
    }
    const hostname = (typeof window !== 'undefined' && window.location && window.location.hostname)
      ? String(window.location.hostname).toLowerCase()
      : 'elamantravel.com';
    const isLocalDev = ['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(hostname);
    return isLocalDev ? 'http://localhost:8000' : 'https://api.elamantravel.com';
  }

  function resolveAttractionImage(image) {
    if (!image || typeof image !== 'string') return '';
    let val = image.trim();
    if (!val) return '';

    const hostname = (typeof window !== 'undefined' && window.location && window.location.hostname)
      ? String(window.location.hostname).toLowerCase()
      : '';
    const isLocalDev = ['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(hostname);
    if (!isLocalDev && /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?/i.test(val)) {
      val = val.replace(/^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?/, getApiUrl());
    }

    if (/^https?:\/\//i.test(val)) {
      return val;
    }

    if (val.startsWith('/media/')) {
      return getApiUrl() + val;
    }

    const key = val.replace(/^\/+/, '').replace(/^media\/images\//, '');
    return getApiUrl() + '/media/images/' + key.split('/').map(encodeURIComponent).join('/');
  }

  // 2. Language Resolver
  function getCurrentLanguage() {
    try {
      if (window.elamanI18n && typeof window.elamanI18n.getLanguage === 'function') {
        const l = window.elamanI18n.getLanguage();
        if (l) return l.toLowerCase();
      }
      const saved = localStorage.getItem('elaman_lang');
      if (saved) return saved.toLowerCase();
    } catch (_) {}
    return 'en';
  }

  // UI Micro-translations for Card and Modal Elements
  const I18N_LABELS = {
    ky: {
      highlights: '✨ Негизги өзгөчөлүктөрү',
      about: 'Бул жай жөнүндө',
      location: 'Аймагы',
      elevation: 'Бийиктиги',
      bestSeason: 'Эң ыңгайлуу мезгил',
      distance: 'Аралык',
      exploreTours: 'Турлардан көрүү →',
      exploreToursCard: 'Турлардан көрүү',
      askWa: 'WhatsApp аркылуу суроо',
      readMore: 'Кененирээк',
      close: 'Жабуу',
      askWaPrompt: 'Саламатсызбы Elaman Travel! Бул жер боюнча турлар жөнүндө кененирээк маалымат алгым келет: ',
    },
    en: {
      highlights: '✨ Key Highlights',
      about: 'About this Landmark',
      location: 'Location',
      elevation: 'Elevation',
      bestSeason: 'Best Time to Visit',
      distance: 'Distance',
      exploreTours: 'Explore in Available Tours →',
      exploreToursCard: 'Explore in Tours',
      askWa: 'Ask on WhatsApp',
      readMore: 'Details',
      close: 'Close',
      askWaPrompt: 'Hi Elaman Travel! I would like to learn more about tours visiting ',
    },
    ru: {
      highlights: '✨ Главные особенности',
      about: 'Об этой достопримечательности',
      location: 'Локация',
      elevation: 'Высота',
      bestSeason: 'Лучшее время для визита',
      distance: 'Расстояние',
      exploreTours: 'Смотреть в доступных турах →',
      exploreToursCard: 'Смотреть в турах',
      askWa: 'Спросить в WhatsApp',
      readMore: 'Подробнее',
      close: 'Закрыть',
      askWaPrompt: 'Здравствуйте Elaman Travel! Хочу узнать подробнее о турах с посещением: ',
    },
    tr: {
      highlights: '✨ Öne Çıkan Özellikler',
      about: 'Bu Gezilecek Yer Hakkında',
      location: 'Konum',
      elevation: 'Rakım',
      bestSeason: 'En Uygun Ziyaret Zamanı',
      distance: 'Mesafe',
      exploreTours: 'Mevcut Turlarda İncele →',
      exploreToursCard: 'Turlarda incele',
      askWa: 'WhatsApp’tan Danışın',
      readMore: 'Detaylar',
      close: 'Kapat',
      askWaPrompt: 'Merhaba Elaman Travel! Şu yerin dahil olduğu turlar hakkında bilgi almak istiyorum: ',
    },
  };

  function getI18n(key, lang) {
    const l = lang || getCurrentLanguage();
    const map = I18N_LABELS[l] || I18N_LABELS.en;
    return map[key] || I18N_LABELS.en[key] || '';
  }

  // 3. Fallback Initial Attractions (guarantees zero blank screen if backend is offline)
  const DEFAULT_ATTRACTIONS = [
    {
      id: 'issyk-kul',
      title: 'Issyk-Kul Lake',
      kyTitle: 'Ысык-Көл көлү',
      country: 'Kyrgyzstan',
      countryBadge: '📍 Kyrgyzstan',
      category: 'Alpine Lake',
      type: 'lakes',
      location: 'Issyk-Kul Region (1,607 m)',
      elevation: '1,607 m',
      distance: '260 km from Bishkek (3.5 – 4 hours drive)',
      bestSeason: 'June – September (Beach & Swimming) · Year-round for scenery',
      tourBadge: '05 Tour Plans',
      shortDesc: 'The world’s second-largest alpine lake, surrounded by snow-dusted Tien Shan peaks. Known as the "Warm Lake" because it never freezes even in bitter winter cold.',
      fullDesc: `Issyk-Kul, which means "Warm Lake" in Kyrgyz, is an endorheic mountain lake in the northern Tien Shan mountains. Measuring 182 kilometers long and 60 kilometers wide with a maximum depth of 668 meters, it is the seventh-deepest lake on Earth and the second-largest alpine lake after Lake Titicaca.\n\nDespite being surrounded by glaciers and freezing winter temperatures, the lake never freezes over due to deep thermal circulation and slight salinity. Its north shore is famous for sandy beaches, the open-air petroglyph museum in Cholpon-Ata, and thermal mineral springs. The tranquil south shore is known for wild apricot orchards, the surreal red clay formations of Skazka Canyon, and eagle hunting traditions in Bokonbaevo.`,
      highlights: [
        'Crystal-clear warm waters with sandy beaches against snow peaks',
        'Ruh Ordo Cultural Center & ancient Bronze Age petroglyphs',
        'Natural mineral thermal hot springs in Ak-Suu and Chong-Kemin',
        'Traditional eagle hunting and felt carpet craft workshops on South Shore'
      ],
      images: [
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&auto=format&fit=crop&q=80'
      ],
      tourLink: 'group-tours.html',
      whatsAppText: 'Hi Elaman Travel! I would like to learn more about tours visiting Lake Issyk-Kul.'
    },
    {
      id: 'son-kul',
      title: 'Son-Kul Lake',
      kyTitle: 'Соң-Көл жайлоосу жана көлү',
      country: 'Kyrgyzstan',
      countryBadge: '📍 Kyrgyzstan',
      category: 'Nomadic Highlands',
      type: 'lakes',
      location: 'Naryn Region (3,016 m)',
      elevation: '3,016 m',
      distance: '360 km from Bishkek via Kalmak-Ashuu pass',
      bestSeason: 'June – September (Jailoo summer pastures open)',
      tourBadge: '07 Tour Plans',
      shortDesc: 'Pristine high-altitude alpine lake where Kyrgyz semi-nomads graze herds of horses and welcome travelers into authentic felt yurts under the brightest star-filled skies.',
      fullDesc: `At an elevation of 3,016 meters above sea level, Son-Kul is a secluded alpine paradise encircled by velvet-green summer pastures known as jailoo. Accessible only from late spring to early autumn, the lake is the beating heart of genuine Kyrgyz nomadic culture.\n\nEvery summer, local shepherd families migrate up from Kochkor, Naryn, and At-Bashi to graze their herds of horses, cows, and sheep. Travelers are welcomed into authentic felt yurts heated by wood-burning stoves, treated to warm round boorsok breads, fresh kymyz (traditional fermented mare's milk), and homemade jams. At night, the lack of city lights reveals the Milky Way in breath-taking, crystal-clear brilliance.`,
      highlights: [
        'Authentic traditional yurt stay with hospitable nomadic families',
        'Horseback riding expeditions across boundless wildflower pastures',
        'Unparalleled stargazing with zero light pollution',
        'Scenic mountain passes (33 Parrots Pass, Kalmak-Ashuu)'
      ],
      images: [
        'https://images.unsplash.com/photo-1578894381163-e72c17f2d45f?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&auto=format&fit=crop&q=80'
      ],
      tourLink: 'group-tours.html',
      whatsAppText: 'Hi Elaman Travel! I would like to book a tour with a yurt stay at Son-Kul Lake.'
    },
    {
      id: 'ala-archa',
      title: 'Ala-Archa National Park',
      kyTitle: 'Ала-Арча улуттук паркы',
      country: 'Kyrgyzstan',
      countryBadge: '📍 Kyrgyzstan',
      category: 'National Park',
      type: 'mountains',
      location: 'Chuy Valley (45 mins from Bishkek)',
      elevation: '1,600 m – 4,895 m',
      distance: '40 km south of central Bishkek',
      bestSeason: 'Year-round (Summer for trekking, winter for snowy valleys)',
      tourBadge: '04 Tour Plans',
      shortDesc: 'Dramatic alpine gorge with glacier-fed torrents, scented juniper forests, and climbing routes up to Ak-Sai waterfall and towering 4,000m summits.',
      fullDesc: `Established in 1976, Ala-Archa National Park encompasses over 200 square kilometers of the Kyrgyz Ala-Too range. The name "Ala-Archa" refers to the colorful juniper shrubs that carpet the mountain slopes, traditionally burned in Kyrgyz households to cleanse energy.\n\nThe park offers everything from gentle riverside strolls along the roaring Ala-Archa river to strenuous mountaineering ascents. The most famous day-hike leads to the 35-meter Ak-Sai waterfall (2,660 m) and continues to the Ratsek mountain cabin at 3,300 meters, a staging ground for scaling peaks like Corona, Free Korea, and Semenov-Tian-Shansky (4,895 m).`,
      highlights: [
        'Convenient 45-minute drive from central Bishkek hotels',
        'Trekking to Ak-Sai glacial waterfall and Ratsek mountain cabin',
        'Rich wildlife: Siberian ibex, eagles, marmots, and wild juniper',
        'Spectacular glaciated mountain panorama suitable for all skill levels'
      ],
      images: [
        'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&auto=format&fit=crop&q=80'
      ],
      tourLink: 'private-tours.html',
      whatsAppText: 'Hi Elaman Travel! Tell me about private day trips and hiking in Ala-Archa National Park.'
    },
    {
      id: 'sary-chelek',
      title: 'Sary-Chelek Biosphere Reserve',
      kyTitle: 'Сары-Челек биосфералык коругу',
      country: 'Kyrgyzstan',
      countryBadge: '📍 Kyrgyzstan',
      category: 'UNESCO Biosphere Reserve',
      type: 'lakes',
      location: 'Jalal-Abad Region (Chatkal Range)',
      elevation: '1,878 m',
      distance: '500 km from Bishkek / 300 km from Osh',
      bestSeason: 'May – October (Spring blooms & autumn golden walnut forests)',
      tourBadge: '06 Tour Plans',
      shortDesc: 'Emerald-green alpine jewel hidden among ancient wild walnut forests, fruit groves, and sheer limestone cliffs in the Chatkal mountain range.',
      fullDesc: `Sary-Chelek, meaning "Yellow Bowl" in Kyrgyz, is widely celebrated as one of the most picturesque natural sanctuaries in Eurasia. Designated as a UNESCO Biosphere Reserve in 1978, the lake was formed over 10,000 years ago when a catastrophic landslide dammed the Kojo-Ata River.\n\nThe reserve protects seven interconnected lakes, extensive wild walnut and apple forests, and diverse fauna including brown bears, lynx, and wild boars. The water in Sary-Chelek is so pure and transparent that fish can be seen swimming dozens of meters below the surface, reflecting vertical limestone bluffs that plunge straight into the turquoise depths.`,
      highlights: [
        'Chain of 7 interconnected pristine alpine lakes',
        'Ancient wild walnut and apple forests with golden autumn colors',
        'Limestone cliffs rising hundreds of meters above mirror-clear water',
        'Silent electric boat cruises across untouched mountain waters'
      ],
      images: [
        'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&auto=format&fit=crop&q=80'
      ],
      tourLink: 'tour.html?id=1',
      whatsAppText: 'Hi Elaman Travel! I want to visit Sary-Chelek Biosphere Reserve on a tour.'
    },
    {
      id: 'skazka',
      title: 'Skazka (Fairy Tale) Canyon',
      kyTitle: '«Сказка» каньону',
      country: 'Kyrgyzstan',
      countryBadge: '📍 Kyrgyzstan',
      category: 'Red Badlands & Canyons',
      type: 'mountains',
      location: 'South Shore, Lake Issyk-Kul (Tosor)',
      elevation: '1,700 m',
      distance: '310 km from Bishkek, near Tosor village',
      bestSeason: 'Year-round (Golden hour sunset delivers mind-blowing red glows)',
      tourBadge: '04 Tour Plans',
      shortDesc: 'Eroded red clay and sandstone formations resembling dragons, palaces, and sleeping giants against the deep blue backdrop of Lake Issyk-Kul.',
      fullDesc: `Skazka, meaning "Fairy Tale" in Russian, is an otherworldly natural canyon on the southern shore of Lake Issyk-Kul. Millenniums of erosion by wind, rain, and subterranean frost have carved soft multi-colored sandstone and clay into surreal shapes that evoke medieval castles, mythical dragons, and serpents.\n\nBecause the clay is malleable, the canyon subtly reshapes with every winter and heavy rain. A 10-minute climb to the canyon's main ridge rewards travelers with a staggering visual contrast: blazing crimson and golden desert spires in the foreground, with the deep sapphire expanse of Lake Issyk-Kul and distant snowy peaks beyond.`,
      highlights: [
        'Natural sandstone labyrinth reminiscent of Mars or the Great Wall',
        'Vibrant red, orange, ochre, and violet mineral layers',
        'Spectacular panoramic view of Lake Issyk-Kul from high canyon ridge',
        'Accessible walking paths suitable for families and photographers'
      ],
      images: [
        'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1426604966848-d7adac402bff?w=1200&auto=format&fit=crop&q=80'
      ],
      tourLink: 'group-tours.html',
      whatsAppText: 'Hi Elaman Travel! Tell me more about tours to Skazka Canyon.'
    },
    {
      id: 'charyn',
      title: 'Charyn Canyon',
      kyTitle: 'Чарын каньону',
      country: 'Kazakhstan',
      countryBadge: '📍 Kazakhstan',
      category: 'Valley of Castles',
      type: 'mountains',
      location: 'Almaty Region, Kazakhstan',
      elevation: '1,000 m',
      distance: '215 km east of Almaty (approx 3 hours)',
      bestSeason: 'March – May / September – November (Pleasant desert temperatures)',
      tourBadge: '03 Tour Plans',
      shortDesc: 'Central Asia\'s Grand Canyon stretching 154 km along the Charyn River. Towering sedimentary pillars resemble fantastical fortress towers.',
      fullDesc: `Carved over 12 million years by the relentless rush of the Charyn River through the Kazakh steppe, Charyn Canyon is often called the little brother of Arizona's Grand Canyon. The canyon spans roughly 154 kilometers and plunges up to 300 meters deep in parts.\n\nThe most renowned section is the "Valley of Castles" (Dolina Zamkov), a 3-kilometer dry gorge surrounded by natural sandstone and limestone spires that resemble Gothic cathedrals and fortress walls. At the bottom of the canyon, the cool waters of the Charyn River sustain a prehistoric relict ash grove that survived the Quaternary ice ages.`,
      highlights: [
        'Scenic 3-kilometer walking trek through the Valley of Castles',
        'Ancient relict Sogdian ash tree forest on the river bank',
        'Dramatic cliff-edge viewpoints overlooking the canyon depths',
        'Included on cross-border Kazakhstan and Kyrgyzstan loop tours'
      ],
      images: [
        'https://images.unsplash.com/photo-1426604966848-d7adac402bff?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&auto=format&fit=crop&q=80'
      ],
      tourLink: 'group-tours.html',
      whatsAppText: 'Hi Elaman Travel! I want to visit Charyn Canyon on a tour.'
    },
    {
      id: 'registan',
      title: 'Registan Square (Samarkand)',
      kyTitle: 'Регистан аянты (Самарканд)',
      country: 'Uzbekistan',
      countryBadge: '📍 Uzbekistan',
      category: 'UNESCO World Heritage',
      type: 'history',
      location: 'Samarkand, Uzbekistan',
      elevation: '710 m',
      distance: 'Central Samarkand',
      bestSeason: 'March – June / September – November',
      tourBadge: '04 Tour Plans',
      shortDesc: 'The jewel of the Timurid empire. Three monumental medieval madrassas adorned with gleaming majolica mosaics and azure tilework.',
      fullDesc: `Registan, meaning "Sandy Place" in Persian, is the beating heart of ancient Samarkand and the most iconic architectural ensemble in Central Asia. It was the public center where town criers proclaimed royal decrees to sound of enormous brass pipes and public executions were held.\n\nThe square is enclosed on three sides by towering, breathtaking madrassas: the Ulugh Beg Madrassa (1420) built by Timur's astronomer grandson; the Sher-Dor Madrassa (1636) famously decorated with roaring tigers pursuing deer beneath a solar face; and the Tilya-Kori Madrassa (1660) celebrated for its blinding gold-leaf dome and turquoise prayer hall.`,
      highlights: [
        'Three world-renowned 15th–17th century medieval Islamic academies',
        'Tilya-Kori interior dome coated in pure gold leaf gilding',
        'Unique zoomorphic animal mosaics on the Sher-Dor facade',
        'Spectacular evening light and sound illumination shows'
      ],
      images: [
        'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&auto=format&fit=crop&q=80'
      ],
      tourLink: 'tour.html?id=51',
      whatsAppText: 'Hi Elaman Travel! Tell me about tours visiting Registan in Samarkand.'
    },
    {
      id: 'kaindy',
      title: 'Kaindy Lake (Sunken Forest)',
      kyTitle: 'Кайыңды көлү',
      country: 'Kazakhstan',
      countryBadge: '📍 Kazakhstan',
      category: 'Sunken Forest',
      type: 'lakes',
      location: 'Kungey Alatau, Kazakhstan (2,000 m)',
      elevation: '2,000 m',
      distance: '280 km east of Almaty near Saty village',
      bestSeason: 'May – October',
      tourBadge: '03 Tour Plans',
      shortDesc: 'Created by an earthquake in 1911, this mystical turquoise lake features preserved Schrenk spruce trunks rising straight up from crystal mountain water.',
      fullDesc: `Hidden high in the Kungey Alatau mountains at 2,000 meters altitude, Kaindy Lake was formed after the catastrophic 1911 Chon-Kemin earthquake triggered a limestone landslide that blocked the gorge, filling it with glacier water.\n\nThe submerged Asian spruce trees did not decay because the mountain water temperature rarely exceeds 6°C (43°F). Above water, their bleached dry trunks resemble the mastheads of ghost ships. Underneath the clear turquoise water, however, their green needles and branches are remarkably preserved, creating a surreal underwater forest.`,
      highlights: [
        'Submerged century-old spruce trunks standing upright in turquoise water',
        'Dramatic Tien Shan alpine scenery and limestone cliffs',
        'Underwater visibility exceeding 15 meters on sunny days',
        'Easily combined with the nearby Kolsai Lakes'
      ],
      images: [
        'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&auto=format&fit=crop&q=80'
      ],
      tourLink: 'group-tours.html',
      whatsAppText: 'Hi Elaman Travel! I want to visit Kaindy Lake sunken forest.'
    },
    {
      id: 'bukhara',
      title: 'Historic Bukhara & Kalyan',
      kyTitle: 'Бухара эски шаары жана Калян мунарасы',
      country: 'Uzbekistan',
      countryBadge: '📍 Uzbekistan',
      category: 'Silk Road Capital',
      type: 'history',
      location: 'Bukhara, Uzbekistan',
      elevation: '225 m',
      distance: 'Central Bukhara',
      bestSeason: 'March – May / September – November',
      tourBadge: '04 Tour Plans',
      shortDesc: 'An open-air medieval museum with the 45m Kalyan Minaret that Genghis Khan spared, the Ark Fortress, and centuries-old domed silk bazaars.',
      fullDesc: `Bukhara is one of the most complete and evocative medieval cities in the Islamic world. For centuries it stood as an intellectual, trade, and spiritual hub along the Silk Road, producing legendary philosophers like Avicenna (Ibn Sina).\n\nIts crowning landmark is the 45-meter-high Kalyan Minaret, erected in 1127 with intricate baked brick patterns so breathtaking that even Genghis Khan was said to have looked up in awe and ordered it spared from destruction. Surrounding it are domed trading centers (Toqi Zargaron, Toqi Telpak Furushon) where craftspeople still weave ikat silks, hammer copper, and forge damascus knives.`,
      highlights: [
        '45-meter Kalyan Minaret surviving since the 12th century',
        'Ark of Bukhara — colossal fortress city of the Bukharan Emirs',
        'Centuries-old active domed trading bazaars and silk carpet weavers',
        'Peaceful Lyabi-Hauz pool surrounded by ancient mulberry trees'
      ],
      images: [
        'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&auto=format&fit=crop&q=80'
      ],
      tourLink: 'tour.html?id=51',
      whatsAppText: 'Hi Elaman Travel! I would like to book a Silk Road tour visiting Bukhara.'
    },
    {
      id: 'jeti-oguz',
      title: 'Jeti-Oguz (Seven Bulls)',
      kyTitle: 'Жети-Өгүз капчыгайы',
      country: 'Kyrgyzstan',
      countryBadge: '📍 Kyrgyzstan',
      category: 'Red Cliffs',
      type: 'mountains',
      location: 'Issyk-Kul Region, near Karakol',
      elevation: '2,250 m',
      distance: '25 km south of Karakol / 400 km from Bishkek',
      bestSeason: 'May – October',
      tourBadge: '05 Tour Plans',
      shortDesc: 'Striking ridge of deep-red sandstone cliffs named for their resemblance to seven laying bulls, accompanied by the famous Broken Heart rock and alpine fir forest.',
      fullDesc: `Jeti-Oguz is one of the most iconic natural wonders in eastern Kyrgyzstan. Rising dramatically at the entrance of a dense conifer canyon, the crimson sandstone cliffs resemble seven resting bulls. Just before them stands the "Broken Heart" rock, associated with classic romantic nomadic legends.\n\nPast the red rocks, the canyon opens into Kok-Jaiyk ("Valley of Flowers"), where meadows filled with edelweiss and wild roses give way to traditional yurt camps, cascading mountain waterfalls, and hiking routes up to high glaciated passes.`,
      highlights: [
        'Photogenic Seven Bulls crimson sandstone ridge',
        'Famous "Broken Heart" rock and ancient Kyrgyz folklore',
        'Kok-Jaiyk Valley of Flowers with horse riding and yurt camps',
        'Short hike to the Maiden\'s Tears mountain waterfall'
      ],
      images: [
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200&auto=format&fit=crop&q=80'
      ],
      tourLink: 'group-tours.html',
      whatsAppText: 'Hi Elaman Travel! Tell me about day trips to Jeti-Oguz gorge.'
    },
    {
      id: 'kel-suu',
      title: 'Kel-Suu Lake',
      kyTitle: 'Көл-Суу керемет көлү',
      country: 'Kyrgyzstan',
      countryBadge: '📍 Kyrgyzstan',
      category: 'Glacial Fjord Lake',
      type: 'lakes',
      location: 'Naryn Region, Kakshaal-Too (3,514 m)',
      elevation: '3,514 m',
      distance: '550 km from Bishkek near the border zone',
      bestSeason: 'July – August (Expedition 4x4 transport required)',
      tourBadge: '03 Tour Plans',
      shortDesc: 'A mystical high-altitude glacial lake snaking through towering vertical limestone canyons near the Chinese border in the wild Kakshaal-Too range.',
      fullDesc: `Hidden in the remote Kurumduk valley of the At-Bashi district at 3,514 meters altitude, Kel-Suu is perhaps the most sensational and enigmatic body of water in Kyrgyzstan. The lake was created when an earthquake dislodged a mountain flank, forming a narrow 9-kilometer-long fjord surrounded by sheer limestone cliffs hundreds of meters high.\n\nBecause the lake drains through subterranean karstic caves during dry winters, some years it empties completely, only to fill again with electric-turquoise glacial meltwater in summer. Exploring the lake by small motorboat between the colossal vertical cliffs is a once-in-a-lifetime expedition.`,
      highlights: [
        'Colossal vertical limestone canyon walls rising 200m+ from the water',
        'Motorboat exploration into deep rock caves and narrow channels',
        'True wilderness expedition across the remote Ak-Sai high plateau',
        'Stargazing and yak-herder culture near the Chinese frontier'
      ],
      images: [
        'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&auto=format&fit=crop&q=80'
      ],
      tourLink: 'group-tours.html',
      whatsAppText: 'Hi Elaman Travel! I want to join an expedition to Kel-Suu lake.'
    },
    {
      id: 'tash-rabat',
      title: 'Tash-Rabat Caravanserai',
      kyTitle: 'Таш-Рабат кербен сарайы',
      country: 'Kyrgyzstan',
      countryBadge: '📍 Kyrgyzstan',
      category: 'Silk Road Stone Fortress',
      type: 'history',
      location: 'Naryn Region, At-Bashi (3,200 m)',
      elevation: '3,200 m',
      distance: '520 km from Bishkek on route to Torugart pass',
      bestSeason: 'June – September',
      tourBadge: '04 Tour Plans',
      shortDesc: '15th-century stone fortress and Silk Road caravan shelter nestled in a secluded mountain valley on the ancient trade route to Kashgar.',
      fullDesc: `Tash-Rabat is the best-preserved Silk Road stone caravanserai in Central Asia. Nestled deep inside a narrow canyon of the At-Bashi range at 3,200 meters altitude, this solid stone fortress features 31 vaulted rooms, an impressive central dome, and underground dungeons.\n\nConstructed in the 15th century atop a much older 9th-century monastery, Tash-Rabat served as an essential sanctuary for traveling merchants, ambassadors, and camel caravans crossing the high Tian Shan passes between the Fergana Valley and Kashgar (China).`,
      highlights: [
        'Authentic 15th-century stone architecture and domed labyrinth',
        'Historic gateway on the ancient Great Silk Road to China',
        'Secluded mountain valley with grazing yaks and yurt camps',
        'Horseback riding routes to alpine Lake Chatyr-Kul'
      ],
      images: [
        'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200&auto=format&fit=crop&q=80'
      ],
      tourLink: 'group-tours.html',
      whatsAppText: 'Hi Elaman Travel! Tell me about tours visiting Tash-Rabat caravanserai.'
    }
  ];

  let ATTRACTIONS = [...DEFAULT_ATTRACTIONS];

  // Helper to normalize backend API item format
  function normalizeApiItem(item) {
    if (!item) return null;
    let images = [];
    if (Array.isArray(item.images) && item.images.length > 0) {
      images = item.images;
    } else if (typeof item.images === 'string' && item.images.trim()) {
      try { images = JSON.parse(item.images); } catch (_) {
        images = [item.images.trim()];
      }
    }
    if ((!images || images.length === 0) && item.image_url) {
      images = [item.image_url];
    } else if ((!images || images.length === 0) && item.image) {
      images = [item.image];
    }
    const resolvedImages = (Array.isArray(images) ? images : [])
      .map(resolveAttractionImage)
      .filter(Boolean);

    let highlights = [];
    if (Array.isArray(item.highlights)) {
      highlights = item.highlights;
    } else if (typeof item.highlights === 'string' && item.highlights.trim()) {
      try { highlights = JSON.parse(item.highlights); } catch (_) { highlights = []; }
    }

    let translations = {};
    if (item.translations && typeof item.translations === 'object') {
      translations = item.translations;
    } else if (typeof item.translations === 'string' && item.translations.trim()) {
      try { translations = JSON.parse(item.translations); } catch (_) { translations = {}; }
    }
    translations = (translations && typeof translations === 'object') ? translations : {};

    return {
      id: item.slug || String(item.id),
      dbId: item.id,
      slug: item.slug || String(item.id),
      title: item.title || '',
      kyTitle: translations.ky?.title || item.title || '',
      country: item.country || 'Kyrgyzstan',
      countryBadge: item.country_badge || `📍 ${item.country || 'Kyrgyzstan'}`,
      category: item.category || 'Landmark',
      type: (item.type || 'mountains').toLowerCase(),
      location: item.location || '',
      elevation: item.elevation || '',
      distance: item.distance || '',
      bestSeason: item.best_season || '',
      tourBadge: item.tour_badge || '',
      shortDesc: item.short_desc || '',
      fullDesc: item.full_desc || '',
      highlights: highlights,
      images: resolvedImages.length ? resolvedImages : ['https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80'],
      tourLink: item.tour_link || 'group-tours.html',
      whatsAppText: item.whatsapp_text || '',
      translations: translations,
      isActive: item.is_active !== false,
      sortOrder: item.sort_order || 0,
    };
  }

  function cleanAttrText(val, isTitle) {
    let s = String(val || '').trim().replace(/\){2,}$/g, '').trim();
    if (isTitle && s.startsWith('(') && s.endsWith(')')) {
      s = s.slice(1, -1).trim();
    }
    return s;
  }

  // Get field localized to current site language
  function getLocalizedField(item, field, lang) {
    if (!item) return '';
    const l = (lang || getCurrentLanguage()).toLowerCase();
    const t = item.translations?.[l];
    const isTitle = field === 'title';

    if (field === 'highlights') {
      if (t && Array.isArray(t.highlights) && t.highlights.length) {
        return t.highlights;
      }
      return item.highlights || [];
    }

    if (t) {
      const altKey = field === 'shortDesc' ? 'short_desc'
        : field === 'fullDesc' ? 'full_desc'
        : field === 'bestSeason' ? 'best_season'
        : field;
      const candidate = t[field] || t[altKey];
      if (candidate && String(candidate).trim()) {
        return cleanAttrText(candidate, isTitle);
      }
    }

    // Fallbacks
    if (field === 'title') {
      if (l === 'ky' && item.kyTitle) return cleanAttrText(item.kyTitle, true);
      return cleanAttrText(item.title || '', true);
    }
    if (field === 'short_desc' || field === 'shortDesc') return cleanAttrText(item.shortDesc || item.short_desc || '', false);
    if (field === 'full_desc' || field === 'fullDesc') return cleanAttrText(item.fullDesc || item.full_desc || '', false);
    if (field === 'best_season' || field === 'bestSeason') return cleanAttrText(item.bestSeason || item.best_season || '', false);
    if (field === 'location') return cleanAttrText(item.location || '', false);
    if (field === 'elevation') return cleanAttrText(item.elevation || '', false);
    if (field === 'distance') return cleanAttrText(item.distance || '', false);
    if (field === 'category') return cleanAttrText(item.category || '', false);

    return cleanAttrText(item[field] || '', isTitle);
  }

  // Helper to find attraction by ID or Slug or Title
  function getAttractionById(id) {
    if (!id) return null;
    const clean = String(id).toLowerCase().trim();
    return ATTRACTIONS.find(item =>
      String(item.id).toLowerCase() === clean ||
      String(item.slug || '').toLowerCase() === clean ||
      String(item.title || '').toLowerCase() === clean
    ) || null;
  }

  // Inject Self-Contained Modal CSS
  function injectModalCss() {
    if (document.getElementById('elaman-attr-modal-builtin-css')) return;
    const style = document.createElement('style');
    style.id = 'elaman-attr-modal-builtin-css';
    style.textContent = `
      .elaman-attr-modal {
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        bottom: 0 !important;
        width: 100vw !important;
        height: 100vh !important;
        z-index: 9999999 !important;
        display: none;
        align-items: center !important;
        justify-content: center !important;
        padding: 20px !important;
        box-sizing: border-box !important;
      }
      .elaman-attr-modal.active {
        display: flex !important;
      }
      .elaman-attr-modal__backdrop {
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        width: 100% !important;
        height: 100% !important;
        background: rgba(15, 23, 42, 0.78) !important;
        backdrop-filter: blur(8px) !important;
        -webkit-backdrop-filter: blur(8px) !important;
        z-index: 1 !important;
        cursor: pointer !important;
      }
      .elaman-attr-modal__dialog {
        position: relative !important;
        z-index: 10 !important;
        background: #ffffff !important;
        border-radius: 28px !important;
        width: 100% !important;
        max-width: 820px !important;
        max-height: 90vh !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        box-shadow: 0 25px 60px -15px rgba(0, 0, 0, 0.55) !important;
        box-sizing: border-box !important;
        animation: elamanModalPop 0.28s cubic-bezier(0.16, 1, 0.3, 1) !important;
      }
      @keyframes elamanModalPop {
        from { opacity: 0; transform: translateY(24px) scale(0.97); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .elaman-attr-modal__close {
        position: absolute !important;
        top: 18px !important;
        right: 18px !important;
        z-index: 30 !important;
        width: 44px !important;
        height: 44px !important;
        border-radius: 50% !important;
        background: rgba(255, 255, 255, 0.95) !important;
        border: 1px solid rgba(0, 0, 0, 0.1) !important;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15) !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        color: #0f172a !important;
        cursor: pointer !important;
        transition: transform 0.2s, background 0.2s !important;
      }
      .elaman-attr-modal__close:hover {
        background: #0f172a !important;
        color: #ffffff !important;
        transform: scale(1.06) !important;
      }
      .attr-modal-hero {
        position: relative !important;
        width: 100% !important;
        height: 380px !important;
        overflow: hidden !important;
        border-radius: 28px 28px 0 0 !important;
        background: #0f172a !important;
      }
      .attr-modal-hero__img {
        width: 100% !important;
        height: 100% !important;
        object-fit: cover !important;
      }
      .attr-modal-hero__overlay {
        position: absolute !important;
        inset: 0 !important;
        background: linear-gradient(to top, rgba(15, 23, 42, 0.88) 0%, rgba(15, 23, 42, 0.3) 50%, transparent 100%) !important;
      }
      .attr-modal-hero__badges {
        position: absolute !important;
        bottom: 22px !important;
        left: 28px !important;
        display: flex !important;
        flex-wrap: wrap !important;
        gap: 8px !important;
        z-index: 2 !important;
      }
      .attr-badge-pill {
        padding: 6px 14px !important;
        border-radius: 100px !important;
        font-size: 12px !important;
        font-weight: 700 !important;
        text-transform: none !important;
        letter-spacing: 0.04em !important;
      }
      .attr-badge-country {
        background: #ffffff !important;
        color: #0f172a !important;
      }
      .attr-badge-cat {
        background: rgba(255, 255, 255, 0.25) !important;
        backdrop-filter: blur(6px) !important;
        color: #ffffff !important;
        border: 1px solid rgba(255, 255, 255, 0.3) !important;
      }
      .attr-badge-plan {
        background: #f59e0b !important;
        color: #0f172a !important;
        font-weight: 800 !important;
      }
      .attr-modal-thumbs {
        display: flex !important;
        gap: 12px !important;
        padding: 14px 28px !important;
        background: #f8fafc !important;
        border-bottom: 1px solid #e2e8f0 !important;
        overflow-x: auto !important;
      }
      .attr-thumb-btn {
        border: 2px solid transparent !important;
        border-radius: 10px !important;
        overflow: hidden !important;
        width: 76px !important;
        height: 52px !important;
        flex-shrink: 0 !important;
        cursor: pointer !important;
        padding: 0 !important;
        transition: all 0.2s ease !important;
      }
      .attr-thumb-btn.active {
        border-color: #0f172a !important;
        box-shadow: 0 0 0 2px rgba(15, 23, 42, 0.25) !important;
        transform: scale(1.05) !important;
      }
      .attr-thumb-btn img {
        width: 100% !important;
        height: 100% !important;
        object-fit: cover !important;
      }
      .attr-modal-body {
        padding: 28px 34px 36px !important;
        display: flex !important;
        flex-direction: column !important;
        gap: 22px !important;
        color: #0f172a !important;
        text-align: left !important;
      }
      .attr-modal-title-row {
        display: flex !important;
        justify-content: space-between !important;
        align-items: flex-start !important;
        gap: 16px !important;
        flex-wrap: wrap !important;
      }
      .attr-modal-title {
        font-size: 30px !important;
        font-weight: 800 !important;
        color: #0f172a !important;
        margin: 0 0 4px 0 !important;
        line-height: 1.18 !important;
      }
      .attr-modal-subtitle {
        font-size: 15px !important;
        color: #64748b !important;
        font-weight: 600 !important;
      }
      .attr-btn-wa {
        display: inline-flex !important;
        align-items: center !important;
        gap: 8px !important;
        background: #25D366 !important;
        color: #ffffff !important;
        font-weight: 700 !important;
        font-size: 13.5px !important;
        padding: 10px 18px !important;
        border-radius: 100px !important;
        text-decoration: none !important;
        flex-shrink: 0 !important;
        transition: transform 0.2s, background 0.2s !important;
      }
      .attr-btn-wa:hover {
        background: #20ba5a !important;
        transform: translateY(-2px) !important;
      }
      .attr-quick-stats-row {
        display: grid !important;
        grid-template-columns: repeat(4, 1fr) !important;
        gap: 12px !important;
        background: #f8fafc !important;
        border: 1px solid #e2e8f0 !important;
        border-radius: 18px !important;
        padding: 16px !important;
      }
      .attr-stat-box {
        display: flex !important;
        align-items: center !important;
        gap: 10px !important;
      }
      .attr-stat-icon {
        font-size: 20px !important;
        flex-shrink: 0 !important;
      }
      .attr-stat-box small {
        display: block !important;
        font-size: 10.5px !important;
        text-transform: none !important;
        color: #64748b !important;
        font-weight: 700 !important;
        letter-spacing: 0.04em !important;
      }
      .attr-stat-box strong {
        font-size: 13px !important;
        color: #0f172a !important;
        font-weight: 700 !important;
        display: block !important;
        line-height: 1.3 !important;
      }
      .attr-modal-section-title {
        font-size: 15px !important;
        font-weight: 800 !important;
        text-transform: none !important;
        letter-spacing: 0.04em !important;
        color: #0f172a !important;
        margin: 0 0 12px 0 !important;
      }
      .attr-modal-long-desc {
        font-size: 15px !important;
        line-height: 1.7 !important;
        color: #334155 !important;
        margin: 0 0 14px 0 !important;
      }
      .attr-highlights-grid {
        display: grid !important;
        grid-template-columns: 1fr 1fr !important;
        gap: 10px !important;
      }
      .attr-highlight-pill {
        display: flex !important;
        align-items: flex-start !important;
        gap: 10px !important;
        padding: 12px 14px !important;
        background: #f1f5f9 !important;
        border-radius: 12px !important;
        font-size: 13.5px !important;
        color: #1e293b !important;
        font-weight: 600 !important;
        line-height: 1.45 !important;
      }
      .attr-highlight-check {
        width: 20px !important;
        height: 20px !important;
        border-radius: 50% !important;
        background: #059669 !important;
        color: #ffffff !important;
        font-size: 11px !important;
        font-weight: 800 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        flex-shrink: 0 !important;
        margin-top: 1px !important;
      }
      .attr-modal-footer {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 14px !important;
        padding-top: 18px !important;
        border-top: 1px solid #e2e8f0 !important;
        flex-wrap: wrap !important;
      }
      .btn-attr-modal-explore {
        display: inline-flex !important;
        align-items: center !important;
        gap: 8px !important;
        background: #0f172a !important;
        color: #ffffff !important;
        padding: 14px 28px !important;
        border-radius: 100px !important;
        font-weight: 700 !important;
        font-size: 14.5px !important;
        text-decoration: none !important;
        transition: all 0.2s ease !important;
        box-shadow: 0 4px 12px rgba(15, 23, 42, 0.15) !important;
      }
      .btn-attr-modal-explore:hover {
        background: #000000 !important;
        transform: translateY(-2px) !important;
      }
      .btn-attr-modal-close {
        padding: 13px 24px !important;
        border-radius: 100px !important;
        border: 1.5px solid #cbd5e1 !important;
        background: #ffffff !important;
        color: #475569 !important;
        font-weight: 700 !important;
        font-size: 14px !important;
        cursor: pointer !important;
        transition: all 0.2s ease !important;
      }
      .btn-attr-modal-close:hover {
        border-color: #0f172a !important;
        color: #0f172a !important;
      }
      @media (max-width: 768px) {
        .attr-modal-hero { height: 260px !important; }
        .attr-quick-stats-row { grid-template-columns: 1fr 1fr !important; }
        .attr-highlights-grid { grid-template-columns: 1fr !important; }
        .attr-modal-body { padding: 22px 20px 28px !important; }
        .attr-modal-title { font-size: 24px !important; }
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  // Create Modal DOM Elements if not exists
  function ensureAttractionModalDom() {
    injectModalCss();

    let modal = document.getElementById('elamanAttractionModal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'elamanAttractionModal';
    modal.className = 'elaman-attr-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-hidden', 'true');
    modal.style.display = 'none';

    modal.innerHTML = `
      <div class="elaman-attr-modal__backdrop" onclick="window.closeAttractionModal(event)"></div>
      <div class="elaman-attr-modal__dialog" role="document">
        <button type="button" class="elaman-attr-modal__close" onclick="window.closeAttractionModal(event)" aria-label="Close modal">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <div class="elaman-attr-modal__content" id="elamanAttrModalContent">
          <!-- Dynamically inserted -->
        </div>
      </div>
    `;

    if (document.body) {
      document.body.appendChild(modal);
    } else {
      document.addEventListener('DOMContentLoaded', () => document.body.appendChild(modal));
    }

    // Escape key listener
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        const m = document.getElementById('elamanAttractionModal');
        if (m && m.classList.contains('active')) {
          closeAttractionModal(e);
        }
      }
    });

    return modal;
  }

  // Open modal with attraction data localized to site language
  function openAttractionModal(id, evt) {
    if (evt && typeof evt.stopPropagation === 'function') {
      evt.stopPropagation();
    }
    injectModalCss();

    const item = typeof id === 'object' ? id : getAttractionById(id);
    if (!item) {
      console.warn('[Elaman Attractions] Could not find attraction with id:', id);
      return;
    }

    const modal = ensureAttractionModalDom();
    if (!modal) return;

    const content = document.getElementById('elamanAttrModalContent');
    if (!content) return;

    const lang = getCurrentLanguage();
    const localizedTitle = getLocalizedField(item, 'title', lang);
    const kyTitle = (lang !== 'ky') ? (getLocalizedField(item, 'title', 'ky') || '') : '';
    const localizedLocation = getLocalizedField(item, 'location', lang) || item.elevation || '';
    const localizedElevation = item.elevation || '';
    const localizedBestSeason = getLocalizedField(item, 'bestSeason', lang) || item.bestSeason || '';
    const localizedDistance = getLocalizedField(item, 'distance', lang) || item.distance || '';
    const localizedCategory = getLocalizedField(item, 'category', lang) || item.category || '';
    const localizedFullDesc = getLocalizedField(item, 'fullDesc', lang) || item.fullDesc || '';
    const localizedHighlights = getLocalizedField(item, 'highlights', lang);

    const mainImage = (item.images && item.images.length) ? item.images[0] : '';
    const thumbnailsHtml = (item.images && item.images.length > 1)
      ? `<div class="attr-modal-thumbs">
          ${item.images.map((img, i) => `
            <button type="button" class="attr-thumb-btn ${i === 0 ? 'active' : ''}" onclick="window.setAttractionModalMainImage('${img}', this)">
              <img src="${img}" alt="${localizedTitle} photo ${i + 1}" />
            </button>
          `).join('')}
        </div>`
      : '';

    const highlightsHtml = (localizedHighlights && localizedHighlights.length)
      ? `<div class="attr-modal-highlights">
          <h4 class="attr-modal-section-title">${getI18n('highlights', lang)}</h4>
          <div class="attr-highlights-grid">
            ${localizedHighlights.map(h => `
              <div class="attr-highlight-pill">
                <span class="attr-highlight-check">✓</span>
                <span>${h}</span>
              </div>
            `).join('')}
          </div>
        </div>`
      : '';

    // Universal WhatsApp helper integration
    const promptPrefix = getI18n('askWaPrompt', lang);
    const waText = item.whatsAppText || `${promptPrefix}${localizedTitle}`;
    const waHref = (typeof window.buildWhatsAppLink === 'function')
      ? window.buildWhatsAppLink(waText)
      : `https://wa.me/996700123456?text=${encodeURIComponent(waText)}`;

    const descHtml = localizedFullDesc
      ? localizedFullDesc.split(/\n\s*\n/).filter(Boolean).map(p => `<p class="attr-modal-long-desc">${p.trim()}</p>`).join('')
      : '';

    content.innerHTML = `
      <div class="attr-modal-hero">
        <img id="attrModalMainImg" src="${mainImage}" alt="${localizedTitle}" class="attr-modal-hero__img" />
        <div class="attr-modal-hero__overlay"></div>
        <div class="attr-modal-hero__badges">
          <span class="attr-badge-pill attr-badge-country">${item.countryBadge}</span>
          <span class="attr-badge-pill attr-badge-cat">${localizedCategory}</span>
          ${item.tourBadge ? `<span class="attr-badge-pill attr-badge-plan">${item.tourBadge}</span>` : ''}
        </div>
      </div>

      ${thumbnailsHtml}

      <div class="attr-modal-body">
        <div class="attr-modal-title-row">
          <div>
            <h2 class="attr-modal-title">${localizedTitle}</h2>
            ${kyTitle ? `<span class="attr-modal-subtitle">${kyTitle}</span>` : ''}
          </div>
          <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="attr-btn-wa">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.888 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            <span>${getI18n('askWa', lang)}</span>
          </a>
        </div>

        <div class="attr-quick-stats-row">
          <div class="attr-stat-box">
            <span class="attr-stat-icon">📍</span>
            <div>
              <small>${getI18n('location', lang)}</small>
              <strong>${localizedLocation}</strong>
            </div>
          </div>
          <div class="attr-stat-box">
            <span class="attr-stat-icon">⛰️</span>
            <div>
              <small>${getI18n('elevation', lang)}</small>
              <strong>${localizedElevation || '—'}</strong>
            </div>
          </div>
          <div class="attr-stat-box">
            <span class="attr-stat-icon">☀️</span>
            <div>
              <small>${getI18n('bestSeason', lang)}</small>
              <strong>${localizedBestSeason}</strong>
            </div>
          </div>
          <div class="attr-stat-box">
            <span class="attr-stat-icon">🚗</span>
            <div>
              <small>${getI18n('distance', lang)}</small>
              <strong>${localizedDistance}</strong>
            </div>
          </div>
        </div>

        <div class="attr-modal-desc-wrap">
          <h4 class="attr-modal-section-title">${getI18n('about', lang)}</h4>
          ${descHtml}
        </div>

        ${highlightsHtml}

        <div class="attr-modal-footer">
          <a href="${item.tourLink || 'group-tours.html'}" class="btn-attr-modal-explore">
            <span>${getI18n('exploreTours', lang)}</span>
          </a>
          <button type="button" class="btn-attr-modal-close" onclick="window.closeAttractionModal(event)">
            ${getI18n('close', lang)}
          </button>
        </div>
      </div>
    `;

    modal.style.display = 'flex';
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    if (window.elamanI18n && typeof window.elamanI18n.refresh === 'function') {
      window.elamanI18n.refresh();
    }

    const dialog = modal.querySelector('.elaman-attr-modal__dialog');
    if (dialog) dialog.scrollTop = 0;

    document.body.classList.add('modal-open');
  }

  function setAttractionModalMainImage(imgUrl, btnEl) {
    const mainImg = document.getElementById('attrModalMainImg');
    if (mainImg) mainImg.src = imgUrl;

    if (btnEl) {
      document.querySelectorAll('.attr-thumb-btn').forEach(b => b.classList.remove('active'));
      btnEl.classList.add('active');
    }
  }

  function closeAttractionModal(evt) {
    if (evt && typeof evt.stopPropagation === 'function') {
      evt.stopPropagation();
    }
    const modal = document.getElementById('elamanAttractionModal');
    if (!modal) return;
    modal.classList.remove('active');
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  // Populate Destination Plan on Homepage
  function initHomepageDestinationPlan(lang) {
    const grid = document.querySelector('.destination-plan-section .attractions-cards-grid, .destination-plan-section .plan-cards-grid');
    if (!grid) return;

    const curLang = lang || getCurrentLanguage();

    // Take top 6 active attractions
    const featuredItems = ATTRACTIONS.slice(0, 6);
    if (!featuredItems.length) return;

    grid.className = 'attractions-cards-grid';
    grid.innerHTML = featuredItems.map(item => {
      const title = getLocalizedField(item, 'title', curLang);
      const loc = getLocalizedField(item, 'location', curLang) || item.elevation;
      const shortDesc = getLocalizedField(item, 'shortDesc', curLang);
      const cat = getLocalizedField(item, 'category', curLang);
      const firstImg = item.images && item.images.length ? item.images[0] : '';
      const waPrompt = getI18n('askWaPrompt', curLang);
      const waText = item.whatsAppText || `${waPrompt}${title}`;
      const waHref = (typeof window.buildWhatsAppLink === 'function')
        ? window.buildWhatsAppLink(waText)
        : `https://wa.me/996700123456?text=${encodeURIComponent(waText)}`;

      return `
        <article class="attraction-card" data-attr-id="${item.id}" data-country="${item.country}" onclick="window.openAttractionModal('${item.id}', event)" title="Click to view full details & photos of ${title}">
          <div class="attraction-media">
            <img src="${firstImg}" alt="${title}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80'" />
            <span class="attraction-badge-top">${item.countryBadge}</span>
            <span class="attraction-category-badge">${cat}</span>
          </div>
          <div class="attraction-body">
            <h3 class="attraction-title">${title}</h3>
            <div class="attraction-location-row">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="10" r="3"/><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/></svg>
              ${loc}
            </div>
            <p class="attraction-desc">${shortDesc}</p>
            <div class="attraction-footer">
              <a href="${item.tourLink || 'group-tours.html'}" class="btn-attraction-tours" onclick="event.stopPropagation()">
                <span>${getI18n('exploreToursCard', curLang) || 'Explore in Tours'}</span>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
              </a>
              <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="btn-card-wa" aria-label="WhatsApp" title="${getI18n('askWa', curLang)}" onclick="event.stopPropagation()">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="#ffffff"><path d="M17.472 14.382c-.301-.15-1.78-.879-2.056-.98-.276-.1-.477-.15-.677.15-.2.301-.777.98-.953 1.18-.175.201-.351.226-.652.076-.301-.151-1.27-.468-2.42-1.493-.896-.798-1.501-1.785-1.677-2.086-.176-.301-.019-.464.132-.614.136-.135.301-.351.452-.527.15-.175.201-.301.301-.502.1-.201.05-.376-.025-.527-.076-.15-.678-1.633-.929-2.236-.244-.588-.493-.508-.678-.517-.175-.01-.376-.01-.577-.01-.201 0-.527.075-.803.376s-1.054 1.03-1.054 2.511c0 1.482 1.08 2.912 1.23 3.113.151.201 2.124 3.243 5.147 4.546.719.31 1.28.496 1.718.635.722.23 1.38.197 1.9.12.58-.087 1.78-.727 2.031-1.43.251-.703.251-1.305.176-1.43-.075-.126-.276-.201-.577-.352z"/><path d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2 22l4.98-1.397C8.423 21.494 10.153 22 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18.2c-1.61 0-3.11-.47-4.38-1.28l-.31-.2-2.96.83.8-2.88-.21-.33C4.09 15.07 3.6 13.59 3.6 12c0-4.63 3.77-8.4 8.4-8.4 4.63 0 8.4 3.77 8.4 8.4 0 4.63-3.77 8.4-8.4 8.4z"/></svg>
              </a>
            </div>
          </div>
        </article>
      `;
    }).join('');
    if (window.elamanI18n && typeof window.elamanI18n.refresh === 'function') {
      window.elamanI18n.refresh();
    }
  }

  // Render cards dynamically on attractions.html
  function renderAttractionsPageCards(lang) {
    const grid = document.getElementById('attractionsGrid');
    if (!grid) return;

    const curLang = lang || getCurrentLanguage();

    grid.innerHTML = ATTRACTIONS.map(item => {
      const title = getLocalizedField(item, 'title', curLang);
      const loc = getLocalizedField(item, 'location', curLang) || item.elevation;
      const shortDesc = getLocalizedField(item, 'shortDesc', curLang);
      const cat = getLocalizedField(item, 'category', curLang);
      const firstImg = item.images && item.images.length ? item.images[0] : '';
      const waPrompt = getI18n('askWaPrompt', curLang);
      const waText = item.whatsAppText || `${waPrompt}${title}`;
      const waHref = (typeof window.buildWhatsAppLink === 'function')
        ? window.buildWhatsAppLink(waText)
        : `https://wa.me/996700123456?text=${encodeURIComponent(waText)}`;

      return `
        <article class="attraction-card" data-attr-id="${item.id}" data-country="${item.country}" data-type="${item.type || 'mountains'}" onclick="window.openAttractionModal('${item.id}', event)">
          <div class="attraction-media">
            <img src="${firstImg}" alt="${title}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80'" />
            <span class="attraction-badge-top">${item.countryBadge}</span>
            <span class="attraction-category-badge">${cat}</span>
          </div>
          <div class="attraction-body">
            <h3 class="attraction-title">${title}</h3>
            <div class="attraction-location-row">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="10" r="3"/><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/></svg>
              ${loc}
            </div>
            <p class="attraction-desc">${shortDesc}</p>
            <div class="attraction-footer">
              <button type="button" class="btn-attr-read-more" onclick="event.stopPropagation(); window.openAttractionModal('${item.id}', event)">
                <span>${getI18n('readMore', curLang)}</span>
              </button>
              <a href="${item.tourLink || 'group-tours.html'}" class="btn-attraction-tours" onclick="event.stopPropagation()">
                <span>${getI18n('exploreToursCard', curLang) || 'Explore in Tours'}</span>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
              </a>
              <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="btn-card-wa" aria-label="WhatsApp" title="${getI18n('askWa', curLang)}" onclick="event.stopPropagation()">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="#ffffff"><path d="M17.472 14.382c-.301-.15-1.78-.879-2.056-.98-.276-.1-.477-.15-.677.15-.2.301-.777.98-.953 1.18-.175.201-.351.226-.652.076-.301-.151-1.27-.468-2.42-1.493-.896-.798-1.501-1.785-1.677-2.086-.176-.301-.019-.464.132-.614.136-.135.301-.351.452-.527.15-.175.201-.301.301-.502.1-.201.05-.376-.025-.527-.076-.15-.678-1.633-.929-2.236-.244-.588-.493-.508-.678-.517-.175-.01-.376-.01-.577-.01-.201 0-.527.075-.803.376s-1.054 1.03-1.054 2.511c0 1.482 1.08 2.912 1.23 3.113.151.201 2.124 3.243 5.147 4.546.719.31 1.28.496 1.718.635.722.23 1.38.197 1.9.12.58-.087 1.78-.727 2.031-1.43.251-.703.251-1.305.176-1.43-.075-.126-.276-.201-.577-.352z"/><path d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2 22l4.98-1.397C8.423 21.494 10.153 22 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18.2c-1.61 0-3.11-.47-4.38-1.28l-.31-.2-2.96.83.8-2.88-.21-.33C4.09 15.07 3.6 13.59 3.6 12c0-4.63 3.77-8.4 8.4-8.4 4.63 0 8.4 3.77 8.4 8.4 0 4.63-3.77 8.4-8.4 8.4z"/></svg>
              </a>
            </div>
          </div>
        </article>
      `;
    }).join('');

    if (window.elamanI18n && typeof window.elamanI18n.refresh === 'function') {
      window.elamanI18n.refresh();
    }

    // Re-apply the current active filter tab
    if (typeof window.applyAttractionsFilter === 'function') {
      window.applyAttractionsFilter();
    }
  }

  // Filter applier function attached to window for attractions.html
  function applyAttractionsFilter() {
    const activeBtn = document.querySelector('#attrFilterTabs .attraction-filter-btn.active');
    const filter = (activeBtn ? activeBtn.getAttribute('data-filter') : 'all') || 'all';
    const cards = document.querySelectorAll('#attractionsGrid .attraction-card');

    cards.forEach(card => {
      const cCountry = (card.getAttribute('data-country') || '').toLowerCase();
      const cType = (card.getAttribute('data-type') || '').toLowerCase();
      const f = filter.toLowerCase();

      if (f === 'all' || cCountry === f || cType === f) {
        card.style.display = 'flex';
      } else {
        card.style.display = 'none';
      }
    });
  }

  // Fetch live attractions from FastAPI backend with language support
  async function fetchLiveAttractions(lang) {
    const targetLang = lang || getCurrentLanguage();
    try {
      const res = await fetch(`${getApiUrl()}/attractions/?lang=${encodeURIComponent(targetLang)}`, {
        cache: 'no-cache',
      });
      if (!res.ok) return;
      const data = await res.json();
      const items = Array.isArray(data) ? data : (data && Array.isArray(data.items) ? data.items : []);
      if (items.length > 0) {
        ATTRACTIONS = items.map(normalizeApiItem).filter(Boolean);
        global.ELAMAN_ATTRACTIONS = ATTRACTIONS;

        // Re-render components with live data
        renderAttractionsPageCards(targetLang);
        initHomepageDestinationPlan(targetLang);
      }
    } catch (err) {
      console.warn('[Elaman Attractions] Live fetch warning (using offline fallback):', err);
    }
  }

  // Language Change Listener
  function onLanguageChanged(e) {
    const newLang = (e && e.detail && e.detail.lang) || getCurrentLanguage();
    fetchLiveAttractions(newLang);
    renderAttractionsPageCards(newLang);
    initHomepageDestinationPlan(newLang);

    // If modal is currently open, refresh its content in the new language!
    const modal = document.getElementById('elamanAttractionModal');
    if (modal && modal.classList.contains('active')) {
      const titleEl = modal.querySelector('.attr-modal-title');
      if (titleEl) {
        const item = getAttractionById(titleEl.textContent.trim());
        if (item) {
          openAttractionModal(item);
        }
      }
    }
  }

  // Expose on global window object
  global.ELAMAN_ATTRACTIONS = ATTRACTIONS;
  global.getAttractionById = getAttractionById;
  global.openAttractionModal = openAttractionModal;
  global.closeAttractionModal = closeAttractionModal;
  global.setAttractionModalMainImage = setAttractionModalMainImage;
  global.applyAttractionsFilter = applyAttractionsFilter;
  global.fetchLiveAttractions = fetchLiveAttractions;

  function runAllInits() {
    injectModalCss();
    ensureAttractionModalDom();
    renderAttractionsPageCards();
    initHomepageDestinationPlan();
    fetchLiveAttractions();
  }

  // Listen for language change events from translations.js
  window.addEventListener('languageChanged', onLanguageChanged);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runAllInits);
  } else {
    runAllInits();
  }

  window.addEventListener('load', runAllInits);

})(window);
