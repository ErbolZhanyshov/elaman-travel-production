import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAdminLang } from '../../context/AdminLanguageContext'
import { API_BASE_URL, PUBLIC_SITE_URL, apiUrl } from '../../config/api'
import { autoTranslateBatch } from '../../utils/i18nAutoTranslate'
import {
  Settings,
  Phone,
  Mail,
  MapPin,
  Clock,
  Share2,
  Send,
  Save,
  CheckCircle,
  ExternalLink,
  Shield,
  Image as ImageIcon,
  Upload,
  Play,
  Layers,
  ListOrdered,
  Sparkles,
  Info,
  Compass,
  Video,
  Film,
  Trash2,
  Link as LinkIcon,
  Globe,
  Plus,
  Heart,
  MessageCircle,
  Loader2,
  RefreshCw,
  CheckCircle2,
  HelpCircle,
  MessageSquare,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
} from 'lucide-react'

function InstagramIcon({ size = 16, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  )
}

const API_URL = API_BASE_URL

// Helper to parse video embed info from various URL formats
function parseVideoEmbed(rawUrl) {
  if (!rawUrl) return null
  const url = String(rawUrl).trim()
  if (/\.(mp4|webm|mov|ogg|m4v)(\?.*)?$/i.test(url) || url.includes('/media/videos/')) {
    return { type: 'direct', src: url }
  }
  const ytRegex = /(?:youtube(?:-nocookie)?\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?|shorts|live)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i
  const ytMatch = url.match(ytRegex)
  if (ytMatch && ytMatch[1]) {
    const id = ytMatch[1]
    return {
      type: 'youtube',
      id,
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0`,
      watchUrl: `https://www.youtube.com/watch?v=${id}`,
    }
  }
  const vimeoRegex = /vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/[^\/]*\/videos\/|album\/(?:\d+)\/video\/|video\/|)(\d+)/i
  const vimeoMatch = url.match(vimeoRegex)
  if (vimeoMatch && vimeoMatch[1]) {
    const id = vimeoMatch[1]
    return {
      type: 'vimeo',
      id,
      embedUrl: `https://player.vimeo.com/video/${id}`,
      watchUrl: `https://vimeo.com/${id}`,
    }
  }
  if (url.includes('youtube.com/embed/') || url.includes('player.vimeo.com/')) {
    return { type: 'embed', embedUrl: url, watchUrl: url }
  }
  return null
}

const TABS = [
  { id: 'logo', label: '0. Сайттын логотиби (Logo)', icon: ImageIcon },
  { id: 'hero', label: '1. Башкы баннер (Hero)', icon: Compass },
  { id: 'history', label: '2. Биздин философия (4 сүрөт)', icon: Layers },
  { id: 'about', label: '3. Биз жөнүндө & Статистика', icon: Info },
  { id: 'values', label: '4. Артыкчылыктар (6 блок)', icon: Shield },
  { id: 'join', label: '5. Кошулуу кадамдары (4 кадам)', icon: ListOrdered },
  { id: 'countries', label: '6. Өлкөлөр & Багыттар', icon: Globe },
  { id: 'instagram_feed', label: '7. Инстаграм лентасы (6 пост)', icon: InstagramIcon },
  { id: 'faq', label: '8. FAQ', icon: MessageCircle },
  { id: 'contacts', label: '9. Байланыш & Соцтармактар', icon: Phone },
  { id: 'shared_inquiry', label: '10. Байланыш & Сурам (Have Questions)', icon: MessageSquare },
  { id: 'ai_gemini', label: '11. 🤖 Gemini AI (Авто-которуу)', icon: Sparkles },
]

const INQUIRY_LANG_TABS = [
  { code: 'tr', label: 'Türkçe', flag: '🇹🇷' },
  { code: 'ky', label: 'Кыргызча', flag: '🇰🇬' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺' },
]

const DEFAULT_INQUIRY_CONFIG = {
  phone: '+996 700 123 456',
  whatsapp: '+996 700 123 456',
  email: 'info@elaman_travel_kg',
  translations: {
    tr: {
      left_badge: '7/24 Seyahat Desteği',
      left_title: 'Bu gezilecek yerleri\ntek bir turda\nbirleştirmek ister misiniz?',
      left_desc: 'Seyahat tasarımcılarımız bu öne çıkan yerlerden herhangi birini konforlu ulaşım ve yerel uzman rehberlerle kusursuz bir grup veya özel rotada birleştirebilir.',
      wa_title: 'Anında WhatsApp Yardımı',
      wa_status: 'Şu an çevrimiçi',
      wa_btn_text: 'Şimdi Yazın',
      direct_contacts_title: 'Doğrudan iletişim',
      address: 'Bişkek, Kırgızistan / Orta Asya',
      form_badge: 'Hızlı Talep',
      form_title: 'Özel Rota Sorgusu',
      form_desc: 'Hangi yerleri görmeyi hayal ettiğinizi bize söyleyin. Sürüş süreleri ve fiyatlandırma ile optimize edilmiş bir rota programı hazırlayalım.',
      name_label: 'Adınız Soyadınız',
      name_placeholder: 'Adınız Soyadınız',
      email_label: 'E-posta Adresi',
      email_placeholder: 'you@example.com',
      phone_label: 'Telefon / WhatsApp',
      phone_placeholder: '+996 ...',
      message_label: 'Mesaj (isteğe bağlı)',
      message_placeholder: 'Planlarınızdan veya sorularınızdan bahsedin...',
      submit_btn_text: 'Gezilecek Yerler Talebini Gönder',
    },
    ky: {
      left_badge: '24/7 Саякат колдоосу',
      left_title: 'Бул кооз жерлерди\nбир турда\nбириктирүүнү каалайсызбы?',
      left_desc: 'Биздин саякат адистерибиз каалаган кооз жайларды ыңгайлуу унаа жана жергиликтүү эксперт гиддер менен бирдиктүү жеке же топтук маршрутка айлантып бере алат.',
      wa_title: 'Ыкчам WhatsApp жардамы',
      wa_status: 'Азыр байланышта',
      wa_btn_text: 'Азыр жазыңыз',
      direct_contacts_title: 'Түз байланыштар',
      address: 'Бишкек шаары, Кыргызстан / Борбордук Азия',
      form_badge: 'Ыкчам сурам',
      form_title: 'Жеке маршрут сурамы',
      form_desc: 'Кайсы жерлерди көрүүнү кыялданып жатканыңызды айтыңыз. Биз жол убактысын жана баасын эске алуу менен эң ыңгайлуу программа түзүп беребиз.',
      name_label: 'Аты-жөнүңүз',
      name_placeholder: 'Аты-жөнүңүздү жазыңыз',
      email_label: 'Электрондук почта',
      email_placeholder: 'you@example.com',
      phone_label: 'Телефон / WhatsApp',
      phone_placeholder: '+996 ...',
      message_label: 'Билдирүү (милдеттүү эмес)',
      message_placeholder: 'Пландарыңыз же суроолоруңуз жөнүндө жазыңыз...',
      submit_btn_text: 'Сурамды жөнөтүү',
    },
    en: {
      left_badge: '24/7 Travel Support',
      left_title: 'Want to combine\nthese attractions\nin one trip?',
      left_desc: 'Our trip designers can link any of these highlights into a seamless group or private itinerary with comfortable transport and local expert guides.',
      wa_title: 'Instant WhatsApp Help',
      wa_status: 'Online now',
      wa_btn_text: 'Chat Now',
      direct_contacts_title: 'Direct contacts',
      address: 'Bishkek, Kyrgyzstan / Central Asia',
      form_badge: 'Quick Inquiry',
      form_title: 'Custom Itinerary Inquiry',
      form_desc: 'Tell us which attractions you dream of seeing. We will prepare an optimized route schedule with drive times and pricing.',
      name_label: 'Your Name',
      name_placeholder: 'e.g. Anton or Maria',
      email_label: 'Email Address',
      email_placeholder: 'you@example.com',
      phone_label: 'WhatsApp / Phone or Email',
      phone_placeholder: '+996 ...',
      message_label: 'Questions or Itinerary Wishes',
      message_placeholder: 'Tell us about your plans or questions...',
      submit_btn_text: 'Send Inquiry',
    },
    ru: {
      left_badge: '24/7 Поддержка путешествий',
      left_title: 'Хотите объединить\nэти места\nв один тур?',
      left_desc: 'Наши тревел-дизайнеры объединят любые из этих достопримечательностей в продуманный групповой или индивидуальный маршрут с комфортным транспортом и местными гидами.',
      wa_title: 'Мгновенная помощь в WhatsApp',
      wa_status: 'Сейчас онлайн',
      wa_btn_text: 'Написать в чат',
      direct_contacts_title: 'Прямые контакты',
      address: 'Бишкек, Кыргызстан / Центральная Азия',
      form_badge: 'Быстрый запрос',
      form_title: 'Запрос на индивидуальный маршрут',
      form_desc: 'Расскажите, какие места вы мечтаете увидеть. Мы составим оптимальную программу с расчетом времени в пути и стоимости.',
      name_label: 'Ваше имя',
      name_placeholder: 'например, Антон или Мария',
      email_label: 'Электронная почта',
      email_placeholder: 'you@example.com',
      phone_label: 'Телефон / WhatsApp',
      phone_placeholder: '+996 ...',
      message_label: 'Сообщение (необязательно)',
      message_placeholder: 'Расскажите о ваших планах или вопросах...',
      submit_btn_text: 'Отправить запрос',
    },
  },
}

const DEFAULT_SOCIAL_CONFIG = {
  cards: [
    {
      id: 'instagram_1',
      platform: 'instagram',
      badge_label: 'Instagram',
      title: '@elaman_travel_kg',
      subtitle: 'Daily stories & reels',
      button_text: 'Follow on Instagram',
      url: 'https://www.instagram.com/elaman_travel_kg/',
      image_url: 'https://images.unsplash.com/photo-1578894381163-e72c17f2d45f?w=800&auto=format&fit=crop&q=80',
      sort_order: 0,
      is_active: true,
    },
    {
      id: 'youtube_1',
      platform: 'youtube',
      badge_label: 'YouTube',
      title: 'Elaman Travel KG',
      subtitle: '4K expedition travel films',
      button_text: 'Watch Expeditions',
      url: 'https://youtube.com/@elamantravel',
      image_url: 'https://images.unsplash.com/photo-1596793393989-9a1ac5a66574?w=800&auto=format&fit=crop&q=80',
      sort_order: 1,
      is_active: true,
    },
    {
      id: 'telegram_1',
      platform: 'telegram',
      badge_label: 'Telegram',
      title: '@elamantravel',
      subtitle: 'Route announcements & chats',
      button_text: 'Join Channel',
      url: 'https://t.me/elamantravel',
      image_url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=800&auto=format&fit=crop&q=80',
      sort_order: 2,
      is_active: true,
    },
    {
      id: 'whatsapp_1',
      platform: 'whatsapp',
      badge_label: 'WhatsApp',
      title: '+996 700 123 456',
      subtitle: 'Direct coordinator support',
      button_text: 'Chat with Us',
      url: 'https://wa.me/996700123456?text=Hi%20Elaman%20Travel!%20I%20have%20questions%20about%20tours.',
      image_url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80',
      sort_order: 3,
      is_active: true,
    },
  ],
  translations: {
    tr: {
      badge: 'Sosyal Medya Topluluğu',
      title: 'Sosyal Medyada Bizi Takip Edin',
      description: 'Yüksek dağ geçitlerinden, turkuaz buzul göllerinden ve tarihi İpek Yolu sokaklarından canlı hikayeler',
      cards: {
        instagram_1: {
          badge_label: 'Instagram',
          title: '@elaman_travel_kg',
          subtitle: 'Günlük hikayeler & reels',
          button_text: "Instagram'da Takip Et",
        },
        youtube_1: {
          badge_label: 'YouTube',
          title: 'Elaman Travel KG',
          subtitle: '4K keşif seyahat filmleri',
          button_text: 'Keşifleri İzle',
        },
        telegram_1: {
          badge_label: 'Telegram',
          title: '@elamantravel',
          subtitle: 'Rota duyuruları & sohbetler',
          button_text: 'Kanala Katıl',
        },
        whatsapp_1: {
          badge_label: 'WhatsApp',
          title: '+996 700 123 456',
          subtitle: 'Doğrudan koordinatör desteği',
          button_text: 'Bizimle Sohbet Edin',
        },
      },
    },
    ky: {
      badge: 'Социалдык тармактар',
      title: 'Бизди социалдык тармактардан көрүңүз',
      description: 'Бийик тоо ашууларынан, бирюза көлдөрдөн жана Улуу Жибек Жолунан түз эфирлер',
      cards: {
        instagram_1: {
          badge_label: 'Instagram',
          title: '@elaman_travel_kg',
          subtitle: 'Күн сайын окуялар & reels',
          button_text: 'Инстаграмдан жазылуу',
        },
        youtube_1: {
          badge_label: 'YouTube',
          title: 'Elaman Travel KG',
          subtitle: '4K форматындагы экспедиция тасмалары',
          button_text: 'Сапарларды көрүү',
        },
        telegram_1: {
          badge_label: 'Telegram',
          title: '@elamantravel',
          subtitle: 'Маршруттар жана талкуулар',
          button_text: 'Каналга кошулуу',
        },
        whatsapp_1: {
          badge_label: 'WhatsApp',
          title: '+996 700 123 456',
          subtitle: 'Түз координатордук колдоо',
          button_text: 'Бизге жазыңыз',
        },
      },
    },
    en: {
      badge: 'Social Community',
      title: 'Follow us on social media',
      description: 'Live stories from high mountain passes, turquoise alpine lakes, and historic Silk Road alleys',
      cards: {
        instagram_1: {
          badge_label: 'Instagram',
          title: '@elaman_travel_kg',
          subtitle: 'Daily stories & reels',
          button_text: 'Follow on Instagram',
        },
        youtube_1: {
          badge_label: 'YouTube',
          title: 'Elaman Travel KG',
          subtitle: '4K expedition travel films',
          button_text: 'Watch Expeditions',
        },
        telegram_1: {
          badge_label: 'Telegram',
          title: '@elamantravel',
          subtitle: 'Route announcements & chats',
          button_text: 'Join Channel',
        },
        whatsapp_1: {
          badge_label: 'WhatsApp',
          title: '+996 700 123 456',
          subtitle: 'Direct coordinator support',
          button_text: 'Chat with Us',
        },
      },
    },
    ru: {
      badge: 'Социальные сети',
      title: 'Следите за нами в соцсетях',
      description: 'Живые истории с горных перевалов, бирюзовых озер и древних улочек Шелкового пути',
      cards: {
        instagram_1: {
          badge_label: 'Instagram',
          title: '@elaman_travel_kg',
          subtitle: 'Ежедневные сторис и рилсы',
          button_text: 'Подписаться в Instagram',
        },
        youtube_1: {
          badge_label: 'YouTube',
          title: 'Elaman Travel KG',
          subtitle: 'Фильмы об экспедициях в 4K',
          button_text: 'Смотреть экспедиции',
        },
        telegram_1: {
          badge_label: 'Telegram',
          title: '@elamantravel',
          subtitle: 'Анонсы маршрутов и чаты',
          button_text: 'Вступить в канал',
        },
        whatsapp_1: {
          badge_label: 'WhatsApp',
          title: '+996 700 123 456',
          subtitle: 'Прямая связь с координатором',
          button_text: 'Написать нам',
        },
      },
    },
  },
}

export default function AdminSettingsPage() {
  const { t, adminLang } = useAdminLang()
  const [activeTab, setActiveTab] = useState('logo')
  const [settings, setSettings] = useState({
    // Google Gemini AI Studio configuration
    gemini_api_key: '',
    gemini_model: 'gemini-2.5-flash',

    // 0. Site Logo & Favicon
    site_logo: '',
    site_logo_hide_text: 'false',
    site_favicon: '',

    // Contacts & Socials
    site_title: 'Elaman Travel',
    phone: '+996 700 000 000',
    whatsapp: '+996 700 000 000',
    email: 'info@elamantravel.kg',
    address: 'Bishkek, Chuy Ave 124, Kyrgyzstan',
    work_hours: 'Дүйшөмбү - Ишемби: 09:00 - 19:00',
    instagram: 'https://instagram.com/elamantravel',
    facebook: 'https://facebook.com/elamantravel',
    telegram: 'https://t.me/elamantravel',
    youtube: 'https://youtube.com/@elamantravel',

    // 1. Hero
    hero_title: 'Discover Kyrgyzstan\nwith Locals',
    hero_subtitle: 'Culturally rich group & private tours throughout Kyrgyzstan and Central Asia',
    hero_bg_image: 'https://images.unsplash.com/photo-1610720684893-619cd7a5cde5?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    hero_badge_1: '🚙 Group & Private Tours',
    hero_badge_2: '🏕️ Authentic Nomadic Routes',
    hero_badge_3: '🌐 🇰🇬 🇹🇷 🇷🇺 🇺🇸 English, Russian, Turkish & Kyrgyz',

    // 2. Our History
    history_tag: 'Our History',
    history_title: "We don't sell trips. We\ncraft journeys.",
    history_quote: '“We built Elaman Travel for the traveler we used to be — curious, budget-aware, and looking for authentic adventures with people who actually cared.”',
    history_card_1_img: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&auto=format&fit=crop&q=80',
    history_card_2_img: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop&q=80',
    history_card_3_img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop&q=80',
    history_card_4_img: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80',

    // 3. About Us & Stats
    about_tag: 'Our Story',
    about_title: 'About us',
    about_desc: 'Elaman Travel is a young and dynamic team of professionals with a fresh perspective on travel. We bring innovation to itineraries and create truly fun trips through the mountains and authentic corners of Central Asia, keeping the nomadic spirit alive in every journey.',
    about_stat_1_num: '5+',
    about_stat_1_label: 'Years of experience',
    about_stat_2_num: '1200+',
    about_stat_2_label: 'Happy travellers',
    about_stat_3_num: '41+',
    about_stat_3_label: 'Routes & Tours',
    about_video_cover: 'https://images.unsplash.com/photo-1596793393989-9a1ac5a66574?w=1200&auto=format&fit=crop&q=80',
    about_video_title: 'Watch: The Magic of Kyrgyzstan (1:45)',
    about_video_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',

    // 4. Core Values
    values_tag: 'Our Standards',
    values_title: 'Built on trust, safety, and care',
    value_1_title: 'Certified Local Guides',
    value_1_desc: 'Native mountain guides fluent in English, Russian, and Turkish. Deep historical knowledge, certified safety training, and authentic Kyrgyz hospitality.',
    value_2_title: 'Comfortable 4x4 Transport',
    value_2_desc: 'Modern off-road expedition vehicles (Land Cruiser, Lexus GX) with professional mountain drivers, climate control, and regular technical inspection.',
    value_3_title: 'Authentic Nomadic Stays',
    value_3_desc: 'Handpicked traditional yurt camps along alpine lakes and boutique guesthouses. Experience real nomadic culture, fresh national cuisine, and starry skies.',
    value_4_title: 'All-Inclusive & Transparent',
    value_4_desc: 'No hidden fees or surprise costs. Accommodation, 3 hot meals daily, national park permits, transport, and equipment are completely covered.',
    value_5_title: 'Safety & 24/7 Assistance',
    value_5_desc: 'Direct WhatsApp concierge, certified mountain first-aid kits, GPS navigation, and vetted high-altitude safety protocols on every remote route.',
    value_6_title: 'Tailored & Small Groups',
    value_6_desc: 'Intimate groups of 6–10 travelers or 100% bespoke private expeditions. Flexible pacing, photo stops whenever you want, and personalized routes.',

    // 5. How To Join
    process_tag: 'Easy Process',
    process_title: 'How to join our tour?',
    process_subtitle: 'From your first dream to watching the sunset over nomadic lakes — joining our expeditions is simple, transparent, and hassle-free.',
    step_1_title: 'Choose Your Tour',
    step_1_desc: 'Browse our upcoming group tours or let our AI Concierge match the perfect route for your schedule and budget.',
    step_1_badge: '10+ Routes Available',
    step_2_title: 'Select Dates & Details',
    step_2_desc: 'Click “Book Now” on any tour page or reach us via WhatsApp. Specify traveler count and any extra services (drones, single room).',
    step_2_badge: 'Fast Online Form',
    step_3_title: 'Pay 30% Deposit',
    step_3_desc: 'Secure your spot in the group with a flexible 30% reservation deposit. We send the official contract, checklist, and group chat link.',
    step_3_badge: '100% Guaranteed Spot',
    step_4_title: 'Meet Group & Explore!',
    step_4_desc: 'Arrive at the meeting point in Bishkek, Tashkent, or Almaty. Meet your mountain guide, hop in comfortable 4x4 transport, and enjoy!',
    step_4_badge: 'All Logistics Handled',
    step_cta_group_btn: 'Explore All Group Tours',
    step_cta_whatsapp_btn: 'Ask Us on WhatsApp',

    // 6. Available Countries
    available_countries: '["Kyrgyzstan", "Kazakhstan", "Uzbekistan", "Tajikistan", "Turkey"]',

    // 7. Instagram 6 Posts
    ig_post_1_url: 'https://www.instagram.com/p/DebRnAYjqhG/?utm_source=ig_web_copy_link&mdxt=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
    ig_post_1_image: apiUrl('/media/images/settings/859d34ee03fb42449f2440a88ad9536f.jpg'),
    ig_post_1_likes: '278',
    ig_post_1_comments: '14',
    ig_post_1_shares: '3',

    ig_post_2_url: 'https://www.instagram.com/elaman_travel_kg/',
    ig_post_2_image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop&q=80',
    ig_post_2_likes: '1.9k',
    ig_post_2_comments: '88',
    ig_post_2_shares: '54',

    ig_post_3_url: 'https://www.instagram.com/elaman_travel_kg/',
    ig_post_3_image: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=800&auto=format&fit=crop&q=80',
    ig_post_3_likes: '3.4k',
    ig_post_3_comments: '164',
    ig_post_3_shares: '120',

    ig_post_4_url: 'https://www.instagram.com/elaman_travel_kg/',
    ig_post_4_image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&auto=format&fit=crop&q=80',
    ig_post_4_likes: '2.2k',
    ig_post_4_comments: '97',
    ig_post_4_shares: '63',

    ig_post_5_url: 'https://www.instagram.com/elaman_travel_kg/',
    ig_post_5_image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80',
    ig_post_5_likes: '4.1k',
    ig_post_5_comments: '245',
    ig_post_5_shares: '178',

    ig_post_6_url: 'https://www.instagram.com/elaman_travel_kg/',
    ig_post_6_image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800&auto=format&fit=crop&q=80',
    ig_post_6_likes: '2.6k',
    ig_post_6_comments: '130',
    ig_post_6_shares: '92',
  })

  const [newCountryInput, setNewCountryInput] = useState('')

  function getCountriesList() {
    try {
      const parsed = JSON.parse(settings.available_countries)
      if (Array.isArray(parsed) && parsed.length) return parsed
    } catch {}
    if (typeof settings.available_countries === 'string' && settings.available_countries) {
      const list = settings.available_countries.split(',').map((s) => s.trim()).filter(Boolean)
      if (list.length) return list
    }
    return ['Kyrgyzstan', 'Kazakhstan', 'Uzbekistan', 'Tajikistan', 'Turkey']
  }

  function handleAddCountry(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault()
    const name = newCountryInput.trim()
    if (!name) return
    const cur = getCountriesList()
    if (cur.some((c) => c.toLowerCase() === name.toLowerCase())) {
      setNewCountryInput('')
      return
    }
    const updated = [...cur, name]
    updateField('available_countries', JSON.stringify(updated))
    setNewCountryInput('')
    setNotice(`«${name}» өлкөсү тизмеге кошулду. Сактоо үчүн "Бардыгын сактоо" баскычын басыңыз.`)
  }

  function handleRemoveCountry(countryName) {
    const cur = getCountriesList()
    if (cur.length <= 1) {
      alert('Тизмеде кеминде 1 өлкө калышы керек.')
      return
    }
    if (!window.confirm(`«${countryName}» өлкөсүн тизмеден өчүрүүнү каалайсызбы?`)) return
    const updated = cur.filter((c) => c !== countryName)
    updateField('available_countries', JSON.stringify(updated))
    setNotice(`«${countryName}» өлкөсү өчүрүлдү. Сактоо үчүн "Бардыгын сактоо" баскычын басыңыз.`)
  }

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingKey, setUploadingKey] = useState('')
  const [uploadingVideo, setUploadingVideo] = useState(false)
  const [videoUploadProgress, setVideoUploadProgress] = useState('')
  const [videoMode, setVideoMode] = useState('url')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [fetchingIgIndex, setFetchingIgIndex] = useState(null)
  const [igFetchStatus, setIgFetchStatus] = useState({})
  const [faqItems, setFaqItems] = useState([])
  const [faqDraft, setFaqDraft] = useState(null)
  const [translatingFaq, setTranslatingFaq] = useState(false)
  const [showGeminiKey, setShowGeminiKey] = useState(false)
  const [testingGemini, setTestingGemini] = useState(false)
  const [geminiTestResult, setGeminiTestResult] = useState(null)
  const navigate = useNavigate()

  async function handleTestGemini() {
    setTestingGemini(true)
    setGeminiTestResult(null)
    try {
      const res = await fetch(`${API_URL}/translations/test-gemini`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ api_key: settings.gemini_api_key || '' }),
      })
      const data = await res.json()
      setGeminiTestResult(data)
    } catch (e) {
      setGeminiTestResult({ ok: false, detail: 'Сервер менен байланышуу катасы: ' + (e.message || '') })
    } finally {
      setTestingGemini(false)
    }
  }

  async function handleAutoFetchIg(idx, overrideUrl) {
    const urlKey = `ig_post_${idx}_url`
    const imgKey = `ig_post_${idx}_image`
    const likesKey = `ig_post_${idx}_likes`
    const commKey = `ig_post_${idx}_comments`
    const sharesKey = `ig_post_${idx}_shares`

    const targetUrl = (overrideUrl || settings[urlKey] || '').trim()
    if (!targetUrl) {
      setIgFetchStatus((prev) => ({
        ...prev,
        [idx]: { type: 'error', msg: 'Алгач Инстаграм посттун шилтемесин жазыңыз.' },
      }))
      return
    }

    setFetchingIgIndex(idx)
    setIgFetchStatus((prev) => ({
      ...prev,
      [idx]: { type: 'loading', msg: 'Инстаграмдан статистика алынууда...' },
    }))

    try {
      const response = await fetch(`${API_URL}/settings/fetch-instagram-post`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetUrl }),
      })

      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }

      const data = await response.json()
      if (!response.ok || !data.success) {
        throw new Error(data.detail || 'Инстаграмдан маалымат алуу мүмкүн болбоду.')
      }

      const formattedImg = data.image_url
        ? data.image_url.startsWith('/')
          ? `${API_URL}${data.image_url}`
          : data.image_url
        : null

      setSettings((prev) => ({
        ...prev,
        [urlKey]: data.url || targetUrl,
        [likesKey]: String(data.likes || '0'),
        [commKey]: String(data.comments || '0'),
        [sharesKey]: String(data.shares || '3'),
        ...(formattedImg ? { [imgKey]: formattedImg } : {}),
      }))

      setIgFetchStatus((prev) => ({
        ...prev,
        [idx]: {
          type: 'success',
          msg: `✓ Ийгиликтүү! ${data.likes} лайк, ${data.comments} коммент жана сүрөт жүктөлдү.`,
        },
      }))
    } catch (err) {
      setIgFetchStatus((prev) => ({
        ...prev,
        [idx]: { type: 'error', msg: err.message || 'Жүктөөдө ката кетти.' },
      }))
    } finally {
      setFetchingIgIndex(null)
    }
  }

  // ── Tab 8: FAQ Management ──
  function detectFaqSourceLang(question, answer) {
    const sample = `${question || ''} ${answer || ''}`.trim()
    if (!sample) return 'tr'

    // 1. Cyrillic check: Kyrgyz vs Russian
    if (/[а-яё]/i.test(sample)) {
      if (
        /[өүң]/i.test(sample) ||
        /(кыргызстан|бишкек|ысык|нарын|талас|баткен|жалал-абад|чуй|ош|жана|менен|үчүн|шаары|көлү|тоолору|капчыгайы|туру|боюнча|кооз|күн|саякат|кантип|кайда|эмне|болобу|керек|баасы|канча)/i.test(sample)
      ) {
        return 'ky'
      }
      return 'ru'
    }

    // 2. Turkish specific characters: ğ, ş, ı, ç
    if (/[ğşıç]/i.test(sample)) {
      return 'tr'
    }

    // 3. Clear English check (keywords that do not exist in Turkish)
    if (/\b(how|what|where|when|why|who|can|is|are|do|does|will|the|and|in|of|for|with|tour|tours|trip|booking|payment|included|cancel|price)\b/i.test(sample)) {
      return 'en'
    }

    // 4. Common Turkish keywords
    if (/\b(nasil|nasıl|nedir|nerede|ne|zaman|neler|dahil|mi|mu|mü|mı|icin|için|ve|veya|tur|turlar|ucret|ücret|iptal|rezervasyon|odeme|ödeme|rehber|otel|konaklama|gunluk|günlük)\b/i.test(sample)) {
      return 'tr'
    }

    // Default for Latin in this Turkish admin panel is 'tr'
    return 'tr'
  }

  function makeEmptyFaqDraft() {
    return {
      id: null,
      question: '',
      answer: '',
      section: 'general',
      target_sections: ['home'],
      translations: {
        ky: { question: '', answer: '' },
        tr: { question: '', answer: '' },
        en: { question: '', answer: '' },
        ru: { question: '', answer: '' },
      },
      is_active: true,
      sort_order: faqItems.length,
    }
  }

  function openEditFaq(item) {
    let trans = item.translations || {}
    if (typeof trans === 'string') {
      try {
        trans = JSON.parse(trans)
      } catch (_) {
        trans = {}
      }
    }
    const defaultTrans = {
      ky: { question: '', answer: '' },
      tr: { question: '', answer: '' },
      en: { question: '', answer: '' },
      ru: { question: '', answer: '' },
    }
    setFaqDraft({
      id: item.id,
      question: item.question || '',
      answer: item.answer || '',
      section: item.section || 'general',
      target_sections: Array.isArray(item.target_sections) && item.target_sections.length ? item.target_sections : ['home'],
      translations: {
        ...defaultTrans,
        ...trans,
      },
      is_active: item.is_active !== false,
      sort_order: item.sort_order ?? 0,
    })
    setError('')
  }

  async function handleAutoTranslateFaq() {
    const q = (faqDraft?.question || '').trim()
    const a = (faqDraft?.answer || '').trim()
    if (!q || !a) {
      setError('Суроо жана жоопту жазыңыз (Soru ve cevap zorunludur).')
      return null
    }

    setTranslatingFaq(true)
    setError('')
    try {
      const srcLang = detectFaqSourceLang(q, a)
      const batchRes = await autoTranslateBatch([q, a], srcLang, API_URL)
      if (!batchRes || !batchRes[q] || !batchRes[a]) {
        throw new Error('Котормо серверинен толук жооп келген жок. Сураныч, кайра аракет кылыңыз.')
      }

      const langs = ['ky', 'tr', 'en', 'ru']
      const newTranslations = {}
      for (const l of langs) {
        const transQ = (batchRes[q]?.[l] || (l === srcLang ? q : '')).trim()
        const transA = (batchRes[a]?.[l] || (l === srcLang ? a : '')).trim()
        if (!transQ || !transA) {
          throw new Error(`FAQ ${l.toUpperCase()} тилине толук которулбай калды. Сактоо токтотулду.`)
        }
        newTranslations[l] = { question: transQ, answer: transA }
      }

      setFaqDraft((prev) => ({
        ...prev,
        translations: newTranslations,
      }))
      setNotice('✨ Суроо жана жооп 4 тилге (KY, TR, EN, RU) ийгиликтүү которулду!')
      setTimeout(() => setNotice(''), 4000)
      return newTranslations
    } catch (err) {
      setError(err.message || 'Которуу катасы кетти.')
      return null
    } finally {
      setTranslatingFaq(false)
    }
  }

  async function fetchFaqs() {
    try {
      const response = await fetch(`${API_URL}/faqs/all`, { credentials: 'include' })
      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }
      if (!response.ok) {
        throw new Error('FAQ verileri alınamadı.')
      }
      const data = await response.json()
      setFaqItems(Array.isArray(data.items) ? data.items : [])
      if (!faqDraft) {
        setFaqDraft(makeEmptyFaqDraft())
      }
    } catch (err) {
      setError(err.message || 'FAQ verileri yüklenemedi.')
    }
  }

  async function saveFaq() {
    const q = (faqDraft?.question || '').trim()
    const a = (faqDraft?.answer || '').trim()
    if (!q || !a) {
      setError('FAQ суроосу жана жообу талап кылынат (Soru ve cevap zorunludur).')
      return
    }

    setSaving(true)
    setError('')

    try {
      const srcLang = detectFaqSourceLang(q, a)

      // Determine if existing translations are already complete and match current q and a
      let translationsToSave = faqDraft.translations || {}
      const hasAllLangs = ['ky', 'tr', 'en', 'ru'].every((l) => {
        const entry = translationsToSave[l]
        return Boolean(entry?.question?.trim() && entry?.answer?.trim())
      })
      const matchesSource = (translationsToSave[srcLang]?.question?.trim() === q &&
                             translationsToSave[srcLang]?.answer?.trim() === a)

      // If translations are missing or out of sync with current text, auto-translate now
      if (!hasAllLangs || !matchesSource) {
        setTranslatingFaq(true)
        const batchRes = await autoTranslateBatch([q, a], srcLang, API_URL)
        setTranslatingFaq(false)

        if (!batchRes || !batchRes[q] || !batchRes[a]) {
          throw new Error('Котормо серверинен толук жооп келген жок. Толук эмес маалыматты сактабоо үчүн токтотулду.')
        }

        const newTranslations = {}
        for (const l of ['ky', 'tr', 'en', 'ru']) {
          const transQ = (batchRes[q]?.[l] || (l === srcLang ? q : '')).trim()
          const transA = (batchRes[a]?.[l] || (l === srcLang ? a : '')).trim()
          if (!transQ || !transA) {
            throw new Error(`FAQ ${l.toUpperCase()} тилине толук которулбай калды. Толук эмес маалыматты сактабоо үчүн токтотулду.`)
          }
          newTranslations[l] = { question: transQ, answer: transA }
        }
        translationsToSave = newTranslations
      }

      // Final strict verification: verify all 4 languages exist with non-empty content
      for (const l of ['ky', 'tr', 'en', 'ru']) {
        const entry = translationsToSave[l]
        if (!entry || !entry.question?.trim() || !entry.answer?.trim()) {
          throw new Error(`Котормо катасы: ${l.toUpperCase()} тилиндеги маалымат толук эмес. Сактоо токтотулду.`)
        }
      }

      const body = {
        question: q,
        answer: a,
        section: faqDraft.section || 'general',
        target_sections: faqDraft.target_sections || ['home'],
        translations: translationsToSave,
        is_active: faqDraft.is_active !== false,
        sort_order: faqDraft.sort_order ?? faqItems.length,
      }

      const method = faqDraft.id ? 'PUT' : 'POST'
      const url = faqDraft.id ? `${API_URL}/faqs/${faqDraft.id}` : `${API_URL}/faqs/`
      const response = await fetch(url, {
        method,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (response.status === 401 || response.status === 403) {
        throw new Error('Сессия бүтүп калды (401/403). Кайра кириңиз.')
      }

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.detail || 'FAQ сакталган жок.')
      }

      setNotice(faqDraft.id ? '✓ FAQ ийгиликтүү жаңыланды (4 тилде сакталды).' : '✓ Жаңы FAQ ийгиликтүү кошулду (4 тилде сакталды).')
      setError('')
      setFaqDraft(makeEmptyFaqDraft())
      await fetchFaqs()
      setTimeout(() => setNotice(''), 4000)
    } catch (err) {
      setError(err.message || 'FAQ сактоодо ката кетти.')
    } finally {
      setSaving(false)
      setTranslatingFaq(false)
    }
  }

  async function deleteFaq(id) {
    if (!id || !window.confirm('Bu FAQ kaydını silmek istediğinize emin misiniz?')) return
    try {
      const response = await fetch(`${API_URL}/faqs/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }
      if (!response.ok) {
        throw new Error('FAQ silinemedi.')
      }
      setNotice('FAQ kaydı silindi.')
      setFaqDraft(null)
      await fetchFaqs()
    } catch (err) {
      setError(err.message || 'FAQ silme hatası.')
    }
  }

  function moveFaq(index, direction) {
    const nextIndex = index + direction
    if (nextIndex < 0 || nextIndex >= faqItems.length) return
    const updated = [...faqItems]
    const [moved] = updated.splice(index, 1)
    updated.splice(nextIndex, 0, moved)
    const reordered = updated.map((item, idx) => ({ ...item, sort_order: idx }))
    setFaqItems(reordered)

    fetch(`${API_URL}/faqs/${reordered[index].id}/reorder`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sort_order: reordered[index].sort_order }),
    }).catch(() => {})
  }

  // ── Tab 10: Shared Contact & Custom Inquiry (Have Questions) ──
  const [inquiryLangTab, setInquiryLangTab] = useState('ky')
  const [inquiryLoading, setInquiryLoading] = useState(false)
  const [inquirySaving, setInquirySaving] = useState(false)
  const [inquiryTranslating, setInquiryTranslating] = useState(false)
  const [inquiryConfig, setInquiryConfig] = useState(JSON.parse(JSON.stringify(DEFAULT_INQUIRY_CONFIG)))

  async function loadSharedInquiryConfig() {
    setInquiryLoading(true)
    try {
      const res = await fetch(`${API_URL}/settings/admin/shared-inquiry`, {
        credentials: 'include',
      })
      if (res.ok) {
        const data = await res.json()
        setInquiryConfig((prev) => ({
          ...prev,
          ...data,
          translations: {
            ...DEFAULT_INQUIRY_CONFIG.translations,
            ...(data.translations || {}),
          },
        }))
      }
    } catch (_) {
      // fallback
    } finally {
      setInquiryLoading(false)
    }
  }

  function getInquiryField(field) {
    return inquiryConfig.translations?.[inquiryLangTab]?.[field] || ''
  }

  function updateInquiryField(field, value) {
    setInquiryConfig((prev) => {
      const next = JSON.parse(JSON.stringify(prev))
      if (!next.translations) next.translations = {}
      if (!next.translations[inquiryLangTab]) next.translations[inquiryLangTab] = {}
      next.translations[inquiryLangTab][field] = value
      return next
    })
  }

  function updateInquiryGeneral(field, value) {
    setInquiryConfig((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  async function handleAutoTranslateInquiry() {
    setInquiryTranslating(true)
    setError('')
    try {
      const currentFields = inquiryConfig.translations?.[inquiryLangTab] || {}
      const res = await fetch(`${API_URL}/settings/admin/shared-inquiry/auto-translate`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source_lang: inquiryLangTab,
          fields: currentFields,
        }),
      })
      if (!res.ok) throw new Error('Otomatik çeviri yapılamadı.')
      const data = await res.json()
      setInquiryConfig((prev) => ({
        ...prev,
        translations: {
          ...prev.translations,
          ...data.translations,
        },
      }))
      setNotice('✨ İletişim kartı ve form alanları 4 dile (TR, KY, EN, RU) başarıyla çevrildi! Sekmelerden kontrol edip kaydedebilirsiniz.')
      setTimeout(() => setNotice(''), 5000)
    } catch (err) {
      setError(err.message || 'Çeviri hatası')
    } finally {
      setInquiryTranslating(false)
    }
  }

  async function handleSaveInquiry() {
    setInquirySaving(true)
    setError('')
    try {
      const res = await fetch(`${API_URL}/settings/admin/shared-inquiry`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inquiryConfig),
      })
      if (!res.ok) throw new Error('Kaydetme işlemi başarısız oldu.')
      setNotice('✓ Ortak iletişim ve talep formu ayarları başarıyla kaydedildi! Sitedeki tüm sayfalarda anında güncellendi.')
      setTimeout(() => setNotice(''), 5000)
    } catch (err) {
      setError(err.message || 'Kaydetme hatası')
    } finally {
      setInquirySaving(false)
    }
  }

  // ── Tab 9: Shared Social Media Cards (Follow Us On Social Media) ──
  const [socialLangTab, setSocialLangTab] = useState('ky')
  const [socialLoading, setSocialLoading] = useState(false)
  const [socialSaving, setSocialSaving] = useState(false)
  const [socialTranslating, setSocialTranslating] = useState(false)
  const [uploadingSocialCardId, setUploadingSocialCardId] = useState(null)
  const [socialConfig, setSocialConfig] = useState(JSON.parse(JSON.stringify(DEFAULT_SOCIAL_CONFIG)))

  async function loadSocialMediaConfig() {
    setSocialLoading(true)
    try {
      const res = await fetch(`${API_URL}/settings/admin/social-media`, {
        credentials: 'include',
      })
      if (res.ok) {
        const data = await res.json()
        setSocialConfig((prev) => ({
          ...prev,
          cards: Array.isArray(data.cards) ? data.cards : prev.cards,
          translations: {
            ...DEFAULT_SOCIAL_CONFIG.translations,
            ...(data.translations || {}),
          },
        }))
      }
    } catch (_) {
      // fallback
    } finally {
      setSocialLoading(false)
    }
  }

  function getSocialHeader(field) {
    return socialConfig.translations?.[socialLangTab]?.[field] || ''
  }

  function updateSocialHeader(field, value) {
    setSocialConfig((prev) => {
      const next = JSON.parse(JSON.stringify(prev))
      if (!next.translations) next.translations = {}
      if (!next.translations[socialLangTab]) next.translations[socialLangTab] = {}
      next.translations[socialLangTab][field] = value
      return next
    })
  }

  function getSocialCardField(cardId, field) {
    const cardTrans = socialConfig.translations?.[socialLangTab]?.cards?.[cardId]
    if (cardTrans && cardTrans[field] !== undefined) {
      return cardTrans[field]
    }
    const card = (socialConfig.cards || []).find((c) => c.id === cardId)
    return card ? (card[field] || '') : ''
  }

  function updateSocialCardField(cardId, field, value) {
    setSocialConfig((prev) => {
      const next = JSON.parse(JSON.stringify(prev))
      if (!next.translations) next.translations = {}
      if (!next.translations[socialLangTab]) next.translations[socialLangTab] = {}
      if (!next.translations[socialLangTab].cards) next.translations[socialLangTab].cards = {}
      if (!next.translations[socialLangTab].cards[cardId]) next.translations[socialLangTab].cards[cardId] = {}
      next.translations[socialLangTab].cards[cardId][field] = value

      const card = (next.cards || []).find((c) => c.id === cardId)
      if (card && (card[field] !== undefined || ['badge_label', 'title', 'subtitle', 'button_text'].includes(field))) {
        card[field] = value
      }
      return next
    })
  }

  function updateSocialCardGeneral(cardId, field, value) {
    setSocialConfig((prev) => {
      const next = JSON.parse(JSON.stringify(prev))
      const card = (next.cards || []).find((c) => c.id === cardId)
      if (card) {
        card[field] = value
      }
      return next
    })
    if (field === 'url') {
      const card = (socialConfig.cards || []).find((c) => c.id === cardId)
      if (card && ['instagram', 'telegram', 'facebook', 'youtube'].includes(card.platform)) {
        setSettings((prev) => ({ ...prev, [card.platform]: value }))
      }
    }
  }

  function handleAddSocialCard() {
    const newId = `social_${Date.now()}`
    const newCard = {
      id: newId,
      platform: 'instagram',
      badge_label: 'Instagram',
      title: '@elaman_travel_kg',
      subtitle: 'Günlük hikayeler & reels',
      button_text: "Instagram'da Takip Et",
      url: 'https://instagram.com/',
      image_url: 'https://images.unsplash.com/photo-1578894381163-e72c17f2d45f?w=800&auto=format&fit=crop&q=80',
      sort_order: (socialConfig.cards || []).length,
      is_active: true,
    }
    setSocialConfig((prev) => {
      const next = JSON.parse(JSON.stringify(prev))
      next.cards = [...(next.cards || []), newCard]
      ;['tr', 'ky', 'en', 'ru'].forEach((l) => {
        if (!next.translations[l]) next.translations[l] = {}
        if (!next.translations[l].cards) next.translations[l].cards = {}
        next.translations[l].cards[newId] = {
          badge_label: newCard.badge_label,
          title: newCard.title,
          subtitle: newCard.subtitle,
          button_text: newCard.button_text,
        }
      })
      return next
    })
  }

  function handleDeleteSocialCard(cardId) {
    setSocialConfig((prev) => {
      const next = JSON.parse(JSON.stringify(prev))
      next.cards = (next.cards || []).filter((c) => c.id !== cardId)
      ;['tr', 'ky', 'en', 'ru'].forEach((l) => {
        if (next.translations?.[l]?.cards?.[cardId]) {
          delete next.translations[l].cards[cardId]
        }
      })
      return next
    })
  }

  function handleMoveSocialCard(index, direction) {
    const targetIdx = index + direction
    if (targetIdx < 0 || targetIdx >= (socialConfig.cards || []).length) return
    setSocialConfig((prev) => {
      const next = JSON.parse(JSON.stringify(prev))
      const list = [...next.cards]
      const temp = list[index]
      list[index] = list[targetIdx]
      list[targetIdx] = temp
      list.forEach((c, idx) => {
        c.sort_order = idx
      })
      next.cards = list
      return next
    })
  }

  async function handleSocialImageUpload(cardId, file) {
    if (!file) return
    const allowed = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowed.includes(file.type)) {
      setError('JPEG, PNG же WebP форматындагы сүрөттү гана тандай аласыз.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Сүрөттүн көлөмү 10 MBтан ашпашы керек.')
      return
    }

    setUploadingSocialCardId(cardId)
    setError('')
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch(`${API_URL}/media/settings/images`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      })
      if (!res.ok) throw new Error('Сүрөттү жүктөө ишке ашкан жок.')
      const data = await res.json()
      const imagePath = data.url || (data.key ? `/media/images/${data.key}` : '')
      const fullUrl = imagePath.startsWith('http') ? imagePath : `${API_URL}${imagePath}`
      updateSocialCardGeneral(cardId, 'image_url', fullUrl)
      setNotice('✓ Сүрөт ийгиликтүү жүктөлдү!')
      setTimeout(() => setNotice(''), 3000)
    } catch (err) {
      setError(err.message || 'Сүрөт жүктөө катасы')
    } finally {
      setUploadingSocialCardId(null)
    }
  }

  async function handleAutoTranslateSocial() {
    setSocialTranslating(true)
    setError('')
    try {
      const currentTrans = socialConfig.translations?.[socialLangTab] || {}
      const cardsObj = {}
      ;(socialConfig.cards || []).forEach((c) => {
        cardsObj[c.id] = {
          badge_label: getSocialCardField(c.id, 'badge_label'),
          title: getSocialCardField(c.id, 'title'),
          subtitle: getSocialCardField(c.id, 'subtitle'),
          button_text: getSocialCardField(c.id, 'button_text'),
        }
      })

      const res = await fetch(`${API_URL}/settings/admin/social-media/auto-translate`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source_lang: socialLangTab,
          badge: currentTrans.badge || '',
          title: currentTrans.title || '',
          description: currentTrans.description || '',
          cards: cardsObj,
        }),
      })

      if (!res.ok) throw new Error('Автоматтык которуу ишке ашкан жок.')
      const data = await res.json()
      setSocialConfig((prev) => ({
        ...prev,
        translations: {
          ...prev.translations,
          ...data.translations,
        },
      }))
      setNotice('✨ Социалдык тармактардын бөлүмү 4 тилге (TR, KY, EN, RU) ийгиликтүү которулду!')
      setTimeout(() => setNotice(''), 5000)
    } catch (err) {
      setError(err.message || 'Которуу катасы')
    } finally {
      setSocialTranslating(false)
    }
  }

  async function handleSaveSocialMedia() {
    setSocialSaving(true)
    setError('')
    try {
      // Sync card URLs into settings
      const updatedSettings = { ...settings }
      ;(socialConfig.cards || []).forEach((c) => {
        if (c.platform && ['instagram', 'telegram', 'facebook', 'youtube'].includes(c.platform) && c.url) {
          updatedSettings[c.platform] = c.url
        }
      })
      const res = await fetch(`${API_URL}/settings/admin/social-media`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cards: socialConfig.cards || [],
          translations: socialConfig.translations || {},
        }),
      })
      if (!res.ok) throw new Error('Социалдык тармактарды сактоодо ката кетти.')

      // Also persist to /settings/bulk so general settings stay synchronized
      await fetch(`${API_URL}/settings/bulk`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings: updatedSettings }),
      }).catch(() => {})

      setNotice('✓ Социалдык тармактар бөлүмү ийгиликтүү сакталды жана бардык баракчаларда жаңыланды!')
      setTimeout(() => setNotice(''), 5000)
    } catch (err) {
      setError(err.message || 'Сактоо ишке ашкан жок.')
    } finally {
      setSocialSaving(false)
    }
  }

  useEffect(() => {
    async function loadSettings() {
      try {
        const response = await fetch(`${API_URL}/settings/admin`, {
          credentials: 'include',
        })
        if (response.status === 401) {
          navigate('/admin/login', { replace: true })
          return
        }
        if (response.ok) {
          const data = await response.json()
          setSettings((prev) => ({ ...prev, ...data }))
        }
      } catch (e) {
        // use defaults
      } finally {
        setLoading(false)
      }
    }
    loadSettings()
    loadSharedInquiryConfig()
    loadSocialMediaConfig()
    fetchFaqs()
  }, [])

  async function handleSave(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault()
    setSaving(true)
    setNotice('')
    setError('')

    try {
      const response = await fetch(`${API_URL}/settings/bulk`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings }),
      })

      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}))
        throw new Error(errData.detail || 'Жөндөөлөрдү сактоодо ката кетти.')
      }

      if (activeTab === 'contacts') {
        try {
          await handleSaveSocialMedia()
        } catch (_) {}
      } else if (activeTab === 'shared_inquiry') {
        try {
          await handleSaveInquiry()
        } catch (_) {}
      }

      // Sync logo & favicon in localStorage & notify admin layout and other windows
      try {
        localStorage.setItem('elaman_site_logo', settings.site_logo || '')
        localStorage.setItem('elaman_site_favicon', settings.site_favicon || '')
        localStorage.setItem('elaman_site_logo_hide_text', settings.site_logo_hide_text || 'false')
        window.dispatchEvent(
          new CustomEvent('site-logo-updated', {
            detail: {
              site_logo: settings.site_logo || '',
              site_favicon: settings.site_favicon || '',
              site_logo_hide_text: settings.site_logo_hide_text || 'false',
            },
          })
        )
      } catch (_) {}

      setNotice('Бардык маалыматтар ийгиликтүү сакталды жана башкы сайтта жаңыланды!')
    } catch (err) {
      setError(err.message || 'Сактоо ишке ашкан жок.')
    } finally {
      setSaving(false)
    }
  }

  async function handleImageUpload(fieldKey, file) {
    if (!file) return
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/x-icon', 'image/vnd.microsoft.icon', 'image/ico']
    if (!allowed.includes(file.type)) {
      setError('JPEG, PNG, WebP же SVG форматындагы сүрөттү гана тандай аласыз.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Сүрөттүн көлөмү 10 MBтан ашпашы керек.')
      return
    }

    setUploadingKey(fieldKey)
    setError('')
    setNotice('')

    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch(`${API_URL}/media/settings/images`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.detail || 'Сүрөт жүктөө ишке ашкан жок.')
      }
      const data = await res.json()
      const imagePath = data.url || (data.key ? `/media/images/${data.key}` : '')
      if (imagePath) {
        const fullUrl = imagePath.startsWith('http') ? imagePath : `${API_URL}${imagePath}`
        setSettings((prev) => ({
          ...prev,
          [fieldKey]: fullUrl,
        }))
        setNotice('Сүрөт ийгиликтүү жүктөлдү! Сактоо үчүн "Бардыгын сактоо" баскычын басыңыз.')
      }
    } catch (err) {
      setError(err.message || 'Сүрөт жүктөөдө ката кетти.')
    } finally {
      setUploadingKey('')
    }
  }

  async function handleVideoUpload(file) {
    if (!file) return
    const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase()
    const allowedExts = ['.mp4', '.webm', '.mov', '.m4v']

    if (!allowedExts.includes(ext) && !file.type.startsWith('video/')) {
      setError('MP4, WebM же MOV форматындагы видео файлдарды гана тандай аласыз.')
      return
    }

    if (file.size > 150 * 1024 * 1024) {
      setError('Видео файлдын көлөмү 150 MBтан ашпашы керек.')
      return
    }

    setUploadingVideo(true)
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1)
    setVideoUploadProgress(`Видео жүктөлүүдө (${sizeMb} MB)... Сураныч, күтө туруңуз...`)
    setError('')
    setNotice('')

    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch(`${API_URL}/media/settings/videos`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      })

      if (res.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.detail || 'Видео жүктөө ишке ашкан жок.')
      }

      const data = await res.json()
      if (data.key) {
        const fullUrl = `${API_URL}/media/videos/${data.key}`
        setSettings((prev) => ({
          ...prev,
          about_video_url: fullUrl,
        }))
        setNotice(`Видео файл («${file.name}», ${sizeMb} MB) ийгиликтүү жүктөлдү! Сактоо үчүн "Бардыгын сактоо" баскычын басыңыз.`)
      }
    } catch (err) {
      setError(err.message || 'Видео жүктөөдө ката кетти.')
    } finally {
      setUploadingVideo(false)
      setVideoUploadProgress('')
    }
  }

  function updateField(key, value) {
    setSettings((prev) => ({ ...prev, [key]: value }))
    if (['instagram', 'telegram', 'facebook', 'youtube'].includes(key)) {
      setSocialConfig((prev) => {
        const cards = (prev.cards || []).map((card) => {
          if (card.platform === key) {
            return { ...card, url: value }
          }
          return card
        })
        return { ...prev, cards }
      })
    }
  }

  const inputClass =
    'w-full rounded-2xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm outline-none focus:border-black focus:bg-white focus:ring-1 focus:ring-black transition'
  const textareaClass =
    'w-full rounded-2xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm outline-none focus:border-black focus:bg-white focus:ring-1 focus:ring-black transition resize-y min-h-[90px]'

  function renderCompactPostImage(fieldKey, label) {
    const isUploading = uploadingKey === fieldKey
    const currentVal = settings[fieldKey] || ''
    const inputId = `fileInput_${fieldKey}`

    return (
      <div className="flex items-center gap-3 p-3 rounded-2xl bg-gray-50 border border-gray-200/80">
        {/* Square Thumbnail Dropzone */}
        <label
          htmlFor={inputId}
          className="relative group/thumb w-20 h-20 rounded-xl border-2 border-dashed border-gray-300 hover:border-black bg-white flex-shrink-0 overflow-hidden cursor-pointer shadow-xs flex items-center justify-center transition"
        >
          <input
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            disabled={isUploading}
            onChange={(e) => {
              if (e.target.files?.[0]) handleImageUpload(fieldKey, e.target.files[0])
            }}
          />
          {currentVal ? (
            <>
              <img
                src={currentVal}
                alt={label}
                className="w-full h-full object-cover transition-transform duration-300 group-hover/thumb:scale-105"
                onError={(e) => { e.currentTarget.style.opacity = '0.3' }}
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[10px] font-bold gap-0.5">
                <Upload size={13} />
                <span>Өзгөртүү</span>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center text-gray-400 group-hover/thumb:text-black transition">
              <Upload size={16} />
              <span className="text-[9px] font-bold mt-1">Жүктөө</span>
            </div>
          )}
          {isUploading && (
            <div className="absolute inset-0 bg-black/75 flex items-center justify-center text-white text-[10px] font-bold">
              Жүктөлүүдө...
            </div>
          )}
        </label>

        {/* Info & URL input */}
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-800 flex items-center gap-1">
              <ImageIcon size={13} className="text-gray-500" /> Сүрөт
            </span>
            <label
              htmlFor={inputId}
              className="text-[11px] font-bold text-blue-600 hover:text-blue-800 cursor-pointer flex items-center gap-1 transition"
            >
              <Upload size={11} /> Компьютерден тандоо
            </label>
          </div>
          <input
            value={currentVal}
            onChange={(e) => updateField(fieldKey, e.target.value)}
            placeholder="Же сүрөттүн URL шилтемесин коюңуз..."
            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-black focus:ring-1 focus:ring-black transition"
          />
        </div>
      </div>
    )
  }

  function renderImagePicker(fieldKey, label, description) {
    const isUploading = uploadingKey === fieldKey
    const currentVal = settings[fieldKey] || ''
    const inputId = `fileInput_${fieldKey}`

    return (
      <div className="space-y-3 p-4 rounded-2xl border border-gray-200 bg-gray-50/40">
        <div className="flex items-center justify-between gap-2">
          <div>
            <label htmlFor={inputId} className="text-xs font-bold uppercase tracking-wider text-gray-800 flex items-center gap-1.5 cursor-pointer">
              <ImageIcon size={14} className="text-gray-500" />
              {label}
            </label>
            {description && <p className="text-[11px] text-gray-400 mt-0.5">{description}</p>}
          </div>
          {currentVal && (
            <button
              type="button"
              onClick={() => updateField(fieldKey, '')}
              className="text-[11px] font-semibold text-red-500 hover:text-red-700 flex items-center gap-1 cursor-pointer transition"
            >
              <Trash2 size={12} /> Өчүрүү
            </button>
          )}
        </div>

        {/* Big Clickable Dropzone */}
        <label
          htmlFor={inputId}
          className="cursor-pointer group relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-white p-5 text-center transition-all hover:border-black hover:bg-gray-50/80 shadow-2xs"
        >
          <input
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            disabled={isUploading}
            onChange={(e) => {
              if (e.target.files?.[0]) handleImageUpload(fieldKey, e.target.files[0])
              e.target.value = ''
            }}
          />

          {currentVal ? (
            <div className="w-full flex flex-col sm:flex-row items-center gap-4">
              <div className="relative group/img overflow-hidden rounded-xl border border-gray-200 w-full sm:w-48 h-28 flex-shrink-0 bg-gray-100">
                <img
                  src={currentVal}
                  alt={label}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  onError={(e) => { e.currentTarget.style.opacity = '0.3' }}
                />
                <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-1.5">
                  <Upload size={14} /> Алмаштыруу
                </div>
              </div>
              <div className="text-left flex-1 space-y-1">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle size={11} /> Сүрөт жүктөлдү
                </span>
                <p className="text-xs font-bold text-gray-800">
                  {isUploading ? 'Жаңы сүрөт жүктөлүүдө...' : 'Башка сүрөт тандагыңыз келсе, ушул жерди басыңыз'}
                </p>
                <p className="text-[11px] text-gray-400">JPG, PNG же WebP · Компьютерден тандоо</p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    document.getElementById(inputId)?.click()
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline cursor-pointer"
                >
                  <Upload size={11} /> Файл тандоо (Басыңыз)
                </button>
              </div>
            </div>
          ) : (
            <div className="py-2 flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 group-hover:scale-110 group-hover:bg-black group-hover:text-white transition-all shadow-xs">
                <Upload size={20} className={isUploading ? 'animate-bounce' : ''} />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900 group-hover:text-black">
                  {isUploading ? 'Сүрөт жүктөлүүдө, күтө туруңуз...' : 'Сүрөт жүктөө үчүн бул жерди басыңыз'}
                </p>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Файлды сүйрөп келиңиз же басып компьютерден тандаңыз (10 MB чейин)
                </p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  document.getElementById(inputId)?.click()
                }}
                className="mt-1 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gray-100 group-hover:bg-black group-hover:text-white text-xs font-bold text-gray-700 transition cursor-pointer"
              >
                <Upload size={13} /> 📁 Компьютерден сүрөт тандоо
              </button>
            </div>
          )}
        </label>

        {/* Optional URL input */}
        <div className="flex items-center gap-2 pt-1">
          <span className="text-[11px] text-gray-400 whitespace-nowrap">Же URL шилтемеси:</span>
          <input
            value={currentVal}
            onChange={(e) => updateField(fieldKey, e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-black font-mono text-gray-600"
          />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 font-sans-brand max-w-5xl w-full min-w-0">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-gray-200 shadow-sm min-w-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="tag-pill-light">
              <Settings size={12} className="text-gray-700" />
              {t('settings_badge', 'Сайттын Контент Башкаруусу (CMS)')}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 truncate">
            {t('settings_title', 'Башкы баракчанын маалыматтарын башкаруу')}
          </h2>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
            {t('settings_sub', 'Башкы баннер, Философия, Биз жөнүндө, Артыкчылыктар жана байланыштарды ушул жерден өзгөртүңүз')}
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <a
            href={PUBLIC_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-initial justify-center btn-pill-outline text-xs py-2 sm:py-2.5 px-3.5 sm:px-4 whitespace-nowrap inline-flex items-center gap-1.5"
          >
            <ExternalLink size={13} />
            {t('btn_view_site', 'Сайтты көрүү')}
          </a>
          <button
            onClick={handleSave}
            disabled={saving || loading}
            className="flex-1 sm:flex-initial justify-center btn-pill-dark text-xs py-2 sm:py-2.5 px-4 sm:px-6 disabled:opacity-60 whitespace-nowrap inline-flex items-center gap-1.5"
          >
            <Save size={14} />
            {saving ? t('btn_saving', 'Сакталууда...') : t('settings_save_btn', 'Бардыгын сактоо')}
          </button>
        </div>
      </div>

      {notice && (
        <div role="status" className="rounded-2xl border border-green-200 bg-green-50 p-4 text-xs font-semibold text-green-800 flex items-center gap-2">
          <CheckCircle size={16} className="text-green-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex overflow-x-auto gap-2 pb-1 scrollbar-none">
        {TABS.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition whitespace-nowrap ${
                isActive
                  ? 'bg-black text-white shadow-sm'
                  : 'bg-white text-gray-600 hover:text-black border border-gray-200 hover:bg-gray-50'
              }`}
            >
              <Icon size={14} className={isActive ? 'text-white' : 'text-gray-400'} />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Main Settings Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* ══════════════════════════════════════════
            TAB 0: LOGO MANAGEMENT (Web sitesi logosu)
        ══════════════════════════════════════════ */}
        {activeTab === 'logo' && (
          <section className="rounded-3xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm space-y-8">
            <div className="border-b border-gray-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold font-heading text-gray-900">
                    0. Сайттын логотиби (Web sitesi logosu)
                  </h3>
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                    R2 Cloud Storage
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Бул жерден жүктөгөн логотип сайттын бардык барактарындагы Header, Footer, Мобилдик меню жана админ панелинде автоматтык түрдө колдонулат.
                </p>
              </div>
              <span className="self-start sm:self-auto text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full flex items-center gap-1.5">
                <CheckCircle2 size={13} /> Борборлоштурулган
              </span>
            </div>

            {/* Logo Upload & Actions Card */}
            <div className="rounded-2xl border border-gray-200 p-5 sm:p-6 bg-[#FAFAFA] space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-gray-900">Логотип файлы</h4>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Компьютериңизден логотип тандаңыз. SVG же тунук фондуу PNG форматы сунушталат.
                  </p>
                </div>
                {settings.site_logo && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Логотипти өчүрүп, баштапкы дефолт 4-төрт бурчтук белгиге кайтууну каалайсызбы?')) {
                        setSettings((prev) => ({
                          ...prev,
                          site_logo: '',
                          site_logo_hide_text: 'false',
                        }))
                        setNotice('Логотип тазаланды. Сактоо үчүн "Бардыгын сактоо" баскычын басыңыз.')
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition"
                  >
                    <Trash2 size={13} />
                    Дефолт белгиге кайтуу
                  </button>
                )}
              </div>

              {/* Upload Dropzone / Current Preview Area */}
              <div className="grid sm:grid-cols-2 gap-4">
                {/* Upload box */}
                <div>
                  <label
                    htmlFor="site_logo_input"
                    className="cursor-pointer group relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-white p-6 text-center transition-all hover:border-black hover:bg-gray-50/80 shadow-2xs min-h-[170px]"
                  >
                    <input
                      id="site_logo_input"
                      type="file"
                      accept="image/png,image/svg+xml,image/webp,image/jpeg"
                      className="hidden"
                      disabled={uploadingKey === 'site_logo'}
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          handleImageUpload('site_logo', e.target.files[0])
                        }
                        e.target.value = ''
                      }}
                    />

                    {uploadingKey === 'site_logo' ? (
                      <div className="flex flex-col items-center gap-2">
                        <Loader2 className="w-8 h-8 animate-spin text-black" />
                        <span className="text-xs font-bold text-gray-700">R2 булутуна жүктөлүүдө...</span>
                        <span className="text-[11px] text-gray-400">Бир нече секунд күтө туруңуз</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-11 h-11 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 group-hover:scale-105 group-hover:bg-gray-200 transition">
                          <Upload size={18} />
                        </div>
                        <span className="text-xs font-bold text-gray-900">
                          {settings.site_logo ? 'Логотипти алмаштыруу' : 'Компьютерден логотип тандоо'}
                        </span>
                        <span className="text-[11px] text-gray-500">
                          SVG, PNG, WebP же JPEG (макс 10 MB)
                        </span>
                      </div>
                    )}
                  </label>
                </div>

                {/* Current Active Logo Card */}
                <div className="rounded-2xl border border-gray-200 bg-white p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Учурдагы логотип
                    </span>
                    {settings.site_logo ? (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        Жеке логотип активдүү
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">
                        Дефолт 4-төрт бурчтук
                      </span>
                    )}
                  </div>

                  {/* Preview container */}
                  <div className="flex-1 flex items-center justify-center p-4 rounded-xl bg-gradient-to-b from-gray-50 to-gray-100/70 border border-dashed border-gray-200 min-h-[90px]">
                    {settings.site_logo ? (
                      <div className="flex items-center gap-2.5">
                        <img
                          src={settings.site_logo}
                          alt="Сайттын логотиби"
                          className="w-[195px] h-[52px] max-w-[210px] object-cover object-center rounded"
                          onError={(e) => {
                            e.currentTarget.style.opacity = '0.3'
                          }}
                        />
                        {String(settings.site_logo_hide_text) !== 'true' && (
                          <span className="font-heading font-extrabold text-base text-gray-900">
                            Elaman Travel
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2.5">
                        <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                          <rect x="2" y="2" width="8" height="8" rx="2" fill="#111827" />
                          <rect x="14" y="2" width="8" height="8" rx="2" fill="#111827" />
                          <rect x="2" y="14" width="8" height="8" rx="2" fill="#111827" />
                          <rect x="14" y="14" width="8" height="8" rx="2" fill="#111827" />
                        </svg>
                        <span className="font-heading font-extrabold text-base text-gray-900">
                          Elaman Travel
                        </span>
                      </div>
                    )}
                  </div>

                  <p className="text-[11px] text-gray-400 mt-2 text-center">
                    {settings.site_logo ? 'Булутта (R2) сакталган файл' : 'Оригиналдуу системалык белги'}
                  </p>
                </div>
              </div>

              {/* Text Visibility Option */}
              <label className="flex items-start gap-3 p-4 rounded-2xl bg-white border border-gray-200 cursor-pointer hover:border-gray-300 transition">
                <input
                  type="checkbox"
                  checked={String(settings.site_logo_hide_text) === 'true'}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      site_logo_hide_text: e.target.checked ? 'true' : 'false',
                    }))
                  }
                  className="mt-0.5 w-4 h-4 rounded text-black focus:ring-black border-gray-300"
                />
                <div>
                  <span className="text-sm font-bold text-gray-900 block">
                    Логотиптин жанындагы "Elaman Travel" текстин жашыруу
                  </span>
                  <span className="text-xs text-gray-500 mt-0.5 block leading-relaxed">
                    Эгер сиз жүктөгөн логотипте компаниянын аталышы камтылган болсо (айкалышкан логотип), сайтта текст эки жолу кайталанбашы үчүн бул жерди белгилеңиз.
                  </span>
                </div>
              </label>

              {/* Direct URL input */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-gray-700 uppercase tracking-wider block">
                  Логотиптин түз шилтемеси (URL же R2 Path)
                </span>
                <input
                  type="text"
                  value={settings.site_logo || ''}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      site_logo: e.target.value,
                    }))
                  }
                  placeholder="https://... же /media/images/settings/..."
                  className="w-full text-xs font-mono bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-black"
                />
                <span className="text-[11px] text-gray-400 block">
                  Сүрөт жүктөлгөндө автоматтык түрдө толтурулат. Зарыл болсо түз URL да жазсаңыз болот.
                </span>
              </div>
            </div>

            {/* ── BROWSER TAB FAVICON (ВКЛАДКАДАГЫ ЛОГОТИП) ── */}
            <div className="rounded-2xl border border-gray-200 p-5 sm:p-6 bg-white space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
                <div>
                  <h4 className="text-sm font-bold text-gray-900">Сайттын Favicon белгиси (Браузер вкладкасындагы логотип)</h4>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Браузердин вкладкасында, кыстармаларда (закладка) жана мобилдик телефондо көрүнүүчү чарчы сөлөкөт.
                  </p>
                </div>
                {settings.site_favicon && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Жеке faviconду тазалап, расмий Elaman Travel белгисине кайтууну каалайсызбы?')) {
                        setSettings((prev) => ({
                          ...prev,
                          site_favicon: '',
                        }))
                        setNotice('Favicon тазаланды. Сактоо үчүн "Бардыгын сактоо" баскычын басыңыз.')
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition"
                  >
                    <Trash2 size={13} />
                    Дефолт белгиге кайтуу
                  </button>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {/* Upload box */}
                <div>
                  <label
                    htmlFor="site_favicon_input"
                    className="cursor-pointer group relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-white p-6 text-center transition-all hover:border-black hover:bg-gray-50/80 shadow-2xs min-h-[150px]"
                  >
                    <input
                      id="site_favicon_input"
                      type="file"
                      accept="image/png,image/svg+xml,image/webp,image/x-icon,image/vnd.microsoft.icon"
                      className="hidden"
                      disabled={uploadingKey === 'site_favicon'}
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          handleImageUpload('site_favicon', e.target.files[0])
                        }
                        e.target.value = ''
                      }}
                    />

                    {uploadingKey === 'site_favicon' ? (
                      <div className="flex flex-col items-center gap-2">
                        <Loader2 className="w-8 h-8 animate-spin text-black" />
                        <span className="text-xs font-bold text-gray-700">R2 булутуна жүктөлүүдө...</span>
                        <span className="text-[11px] text-gray-400">Бир нече секунд күтө туруңуз</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-11 h-11 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 group-hover:scale-105 group-hover:bg-gray-200 transition">
                          <Upload size={18} />
                        </div>
                        <span className="text-xs font-bold text-gray-900">
                          {settings.site_favicon ? 'Faviconду алмаштыруу' : 'Компьютерден Favicon тандоо'}
                        </span>
                        <span className="text-[11px] text-gray-500">
                          Чарчы PNG же ICO форматы (1:1 катыш)
                        </span>
                      </div>
                    )}
                  </label>
                </div>

                {/* Browser Tab Live Simulation */}
                <div className="rounded-2xl border border-gray-200 bg-slate-900 text-white p-5 flex flex-col justify-between shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Браузер вкладкасында кандай чыгат?
                    </span>
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/70 border border-emerald-800 px-2 py-0.5 rounded-full">
                      Активдүү
                    </span>
                  </div>

                  <div className="bg-[#202124] rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 border border-slate-700 max-w-[280px]">
                    <img
                      src={settings.site_favicon || '/favicon.png'}
                      alt="Favicon"
                      className="w-4 h-4 object-contain rounded-xs shrink-0"
                      onError={(e) => { e.currentTarget.src = '/favicon.png' }}
                    />
                    <span className="text-xs font-medium text-slate-200 truncate">
                      Destinations — Elaman Travel
                    </span>
                    <span className="text-slate-500 text-xs ml-auto">✕</span>
                  </div>

                  <p className="text-[11px] text-slate-400 mt-3">
                    {settings.site_favicon ? 'Булуттагы (R2) жеке белги' : 'Расмий тоо-боз үй белгиси (/favicon.png)'}
                  </p>
                </div>
              </div>

              {/* Direct Favicon URL */}
              <div className="space-y-1.5 pt-1">
                <span className="text-xs font-bold text-gray-700 uppercase tracking-wider block">
                  Faviconдун түз шилтемеси (URL)
                </span>
                <input
                  type="text"
                  value={settings.site_favicon || ''}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      site_favicon: e.target.value,
                    }))
                  }
                  placeholder="https://... же бош калтырыңыз (/favicon.png колдонулат)"
                  className="w-full text-xs font-mono bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>
            </div>

            {/* Live Visual Previews */}
            <div className="rounded-2xl border border-gray-200 p-5 sm:p-6 bg-white space-y-6">
              <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold font-heading text-gray-900">
                    Сайтта кандай көрүнөт? (Реалдуу алдын ала көрүү)
                  </h4>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Төмөнкү блоктор сайттын навигация тилкесинде, мобилдик телефондо жана подвалда кандай көрүнөрүн чагылдырат:
                  </p>
                </div>
                <span className="text-[11px] font-bold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                  Live Preview
                </span>
              </div>

              {/* 1. Header Desktop Preview */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-gray-600 uppercase tracking-wider block">
                  1. Башкы навигациялык меню (Desktop Header)
                </span>
                <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs overflow-x-auto">
                  <div className="flex items-center justify-between min-w-[620px] gap-4">
                    <div className="flex items-center gap-2">
                      {settings.site_logo ? (
                        <img
                          src={settings.site_logo}
                          alt="Logo"
                          className="w-[195px] h-[52px] max-w-[210px] object-cover object-center rounded"
                          onError={(e) => { e.currentTarget.style.display = 'none' }}
                        />
                      ) : (
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                          <rect x="2" y="2" width="8" height="8" rx="2" fill="#111827" />
                          <rect x="14" y="2" width="8" height="8" rx="2" fill="#111827" />
                          <rect x="2" y="14" width="8" height="8" rx="2" fill="#111827" />
                          <rect x="14" y="14" width="8" height="8" rx="2" fill="#111827" />
                        </svg>
                      )}
                      {String(settings.site_logo_hide_text) !== 'true' && (
                        <span className="font-heading font-extrabold text-[17px] text-[#111827]">
                          Elaman Travel
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-xs font-medium text-gray-600">
                      <span>Group Tours</span>
                      <span>Private Tours</span>
                      <span>Destinations</span>
                      <span>Attractions</span>
                      <span>Dream Tour</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-gray-700 bg-gray-100 px-2.5 py-1 rounded-full">
                        {settings.phone || '+996 700 123 456'}
                      </span>
                      <span className="text-xs font-bold text-white bg-[#df8a3c] px-3 py-1.5 rounded-full">
                        Брондоо
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Mobile Navbar & Footer Previews Grid */}
              <div className="grid md:grid-cols-2 gap-4">
                {/* Mobile Navbar */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-gray-600 uppercase tracking-wider block">
                    2. Мобилдик меню (Смартфондордо)
                  </span>
                  <div className="rounded-2xl border border-gray-200 bg-white p-3.5 shadow-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {settings.site_logo ? (
                          <img
                            src={settings.site_logo}
                            alt="Logo"
                            className="w-[160px] h-[44px] max-w-[170px] object-cover object-center rounded"
                            onError={(e) => { e.currentTarget.style.display = 'none' }}
                          />
                        ) : (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                            <rect x="2" y="2" width="8" height="8" rx="2" fill="#111827" />
                            <rect x="14" y="2" width="8" height="8" rx="2" fill="#111827" />
                            <rect x="2" y="14" width="8" height="8" rx="2" fill="#111827" />
                            <rect x="14" y="14" width="8" height="8" rx="2" fill="#111827" />
                          </svg>
                        )}
                        {String(settings.site_logo_hide_text) !== 'true' && (
                          <span className="font-heading font-extrabold text-[15px] text-[#111827]">
                            Elaman Travel
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-gray-100 px-2 py-0.5 rounded font-bold text-gray-700">
                          USD / KG
                        </span>
                        <div className="w-7 h-7 rounded-lg bg-gray-100 flex flex-col justify-center items-center gap-1">
                          <span className="w-3.5 h-0.5 bg-gray-700 rounded-full"></span>
                          <span className="w-3.5 h-0.5 bg-gray-700 rounded-full"></span>
                          <span className="w-3.5 h-0.5 bg-gray-700 rounded-full"></span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Brand Preview */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-gray-600 uppercase tracking-wider block">
                    3. Сайттын подвалы (Footer Brand)
                  </span>
                  <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
                    <div className="flex items-center gap-2 mb-2">
                      {settings.site_logo ? (
                        <img
                          src={settings.site_logo}
                          alt="Logo"
                          className="w-[195px] h-[52px] max-w-[210px] object-cover object-center rounded"
                          onError={(e) => { e.currentTarget.style.display = 'none' }}
                        />
                      ) : (
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                          <rect x="2" y="2" width="8" height="8" rx="2" fill="#111827" />
                          <rect x="14" y="2" width="8" height="8" rx="2" fill="#111827" />
                          <rect x="2" y="14" width="8" height="8" rx="2" fill="#111827" />
                          <rect x="14" y="14" width="8" height="8" rx="2" fill="#111827" />
                        </svg>
                      )}
                      {String(settings.site_logo_hide_text) !== 'true' && (
                        <span className="font-heading font-extrabold text-[17px] text-[#111827]">
                          Elaman Travel
                        </span>
                      )}
                    </div>
                    <p className="text-[11.5px] text-gray-500 leading-relaxed max-w-xs">
                      Кыргызстан жана Борбордук Азия боюнча унутулгус топтук жана жеке турлар.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Info and Technical Specs */}
            <div className="rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50/50 border border-amber-200/60 p-4 sm:p-5 flex items-start gap-3.5">
              <Sparkles className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs text-amber-950">
                <p className="font-bold">Логотиптин техникалык шарттары жана кеңештер:</p>
                <ul className="list-disc pl-4 space-y-0.5 text-amber-900/90 text-[11.5px]">
                  <li>Сайтта логотип автоматтык түрдө desktop версияда 28px, мобилдикте 24px бийиктикке пропорциясы бузулбай ылайыкташат.</li>
                  <li>Эң тунук жана так көрүнүш үчүн <strong>SVG же фонсу (transparent) PNG</strong> форматын колдонуу сунушталат.</li>
                  <li>Жүктөлгөн файл Cloudflare R2 булутунда туруктуу сакталат. Өзгөртүүлөрдү бүтүргөндөн кийин төмөнкү <strong>"Бардыгын сактоо"</strong> баскычын басыңыз.</li>
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════
            TAB 1: HERO SECTION
        ══════════════════════════════════════════ */}
        {activeTab === 'hero' && (
          <section className="rounded-3xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
            <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold font-heading text-gray-900">
                  1. Башкы баннер (Hero Section)
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Башкы беттин эң жогору жагындагы чоң тоолордун сүрөтү, баш сөз жана бейжиктер
                </p>
              </div>
              <span className="text-[11px] font-bold text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full">
                1-Скриншот
              </span>
            </div>

            {renderImagePicker('hero_bg_image', 'Башкы чоң сүрөт (Hero Background Image)', 'Тоо көлү же кооз табият сүрөтү')}

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5 sm:col-span-2">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Негизги тема (Title)
                </span>
                <textarea
                  rows={2}
                  value={settings.hero_title}
                  onChange={(e) => updateField('hero_title', e.target.value)}
                  placeholder="Discover Kyrgyzstan with Locals"
                  className={textareaClass}
                />
                <span className="text-[11px] text-gray-400 block">Жаңы сапка түшүрүү үчүн Enter басыңыз</span>
              </label>

              <label className="block space-y-1.5 sm:col-span-2">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Кошумча текст (Subtitle)
                </span>
                <input
                  value={settings.hero_subtitle}
                  onChange={(e) => updateField('hero_subtitle', e.target.value)}
                  placeholder="Culturally rich group & private tours throughout Kyrgyzstan and Central Asia"
                  className={inputClass}
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  1-Бейджик (Төмөнкү тилке)
                </span>
                <input
                  value={settings.hero_badge_1}
                  onChange={(e) => updateField('hero_badge_1', e.target.value)}
                  placeholder="🚙 Group & Private Tours"
                  className={inputClass}
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  2-Бейджик (Төмөнкү тилке)
                </span>
                <input
                  value={settings.hero_badge_2}
                  onChange={(e) => updateField('hero_badge_2', e.target.value)}
                  placeholder="🏕️ Authentic Nomadic Routes"
                  className={inputClass}
                />
              </label>

              <label className="block space-y-1.5 sm:col-span-2">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  3-Бейджик (Тилдер тизмеси)
                </span>
                <input
                  value={settings.hero_badge_3}
                  onChange={(e) => updateField('hero_badge_3', e.target.value)}
                  placeholder="🌐 🇰🇬 🇹🇷 🇷🇺 🇺🇸 English, Russian, Turkish & Kyrgyz"
                  className={inputClass}
                />
              </label>
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════
            TAB 2: OUR HISTORY (4 FANNED CARDS)
        ══════════════════════════════════════════ */}
        {activeTab === 'history' && (
          <section className="rounded-3xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
            <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold font-heading text-gray-900">
                  2. Биздин философия (Our History)
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  «We don't sell trips. We craft journeys» бөлүмү жана 4 кыйгач карточкалардын сүрөттөрү
                </p>
              </div>
              <span className="text-[11px] font-bold text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full">
                2-Скриншот
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Бөлүмдүн теги (Tag)
                </span>
                <input
                  value={settings.history_tag}
                  onChange={(e) => updateField('history_tag', e.target.value)}
                  placeholder="Our History"
                  className={inputClass}
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Негизги баш сөз (Headline)
                </span>
                <input
                  value={settings.history_title}
                  onChange={(e) => updateField('history_title', e.target.value)}
                  placeholder="We don't sell trips. We craft journeys."
                  className={inputClass}
                />
              </label>

              <label className="block space-y-1.5 sm:col-span-2">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Төмөнкү цитата (Quote)
                </span>
                <textarea
                  rows={2}
                  value={settings.history_quote}
                  onChange={(e) => updateField('history_quote', e.target.value)}
                  className={textareaClass}
                />
              </label>
            </div>

            <div className="pt-2 border-t border-gray-100">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 mb-4 flex items-center gap-1.5">
                <Layers size={14} className="text-amber-600" />
                4 кыйгач карточканын сүрөттөрү (Компьютерден же шилтеме аркылуу):
              </h4>
              <div className="grid gap-4 sm:grid-cols-2">
                {renderImagePicker('history_card_1_img', '1-Карта (Токой же жаратылыш)', 'Сол жактагы 1-карта')}
                {renderImagePicker('history_card_2_img', '2-Карта (Бийик тоолор)', 'Ортодогу 2-карта')}
                {renderImagePicker('history_card_3_img', '3-Карта (Заманбап архитектура же шаар)', 'Ортодогу 3-карта')}
                {renderImagePicker('history_card_4_img', '4-Карта (Көл жээги же күндүн батышы)', 'Оң жактагы 4-карта')}
              </div>
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════
            TAB 3: ABOUT US & STATS & VIDEO
        ══════════════════════════════════════════ */}
        {activeTab === 'about' && (
          <section className="rounded-3xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
            <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold font-heading text-gray-900">
                  3. Биз жөнүндө & Статистика (About Us)
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Компания тууралуу баян, 3 негизги сандык көрсөткүч жана таанышуу видеосу
                </p>
              </div>
              <span className="text-[11px] font-bold text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full">
                3-Скриншот
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Тег (Tag)
                </span>
                <input
                  value={settings.about_tag}
                  onChange={(e) => updateField('about_tag', e.target.value)}
                  placeholder="Our Story"
                  className={inputClass}
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Темасы (Headline)
                </span>
                <input
                  value={settings.about_title}
                  onChange={(e) => updateField('about_title', e.target.value)}
                  placeholder="About us"
                  className={inputClass}
                />
              </label>

              <label className="block space-y-1.5 sm:col-span-2">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Биз жөнүндө баян (Description)
                </span>
                <textarea
                  rows={4}
                  value={settings.about_desc}
                  onChange={(e) => updateField('about_desc', e.target.value)}
                  className={textareaClass}
                />
              </label>
            </div>

            {/* 3 Stats */}
            <div className="pt-2 border-t border-gray-100">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 mb-3">
                3 Статистикалык көрсөткүч:
              </h4>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-2">
                  <label className="block text-xs font-bold text-gray-700">
                    1-Көрсөткүч (Сан)
                    <input
                      value={settings.about_stat_1_num}
                      onChange={(e) => updateField('about_stat_1_num', e.target.value)}
                      placeholder="5+"
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-bold"
                    />
                  </label>
                  <label className="block text-xs text-gray-600">
                    Түшүндүрмөсү
                    <input
                      value={settings.about_stat_1_label}
                      onChange={(e) => updateField('about_stat_1_label', e.target.value)}
                      placeholder="Years of experience"
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs"
                    />
                  </label>
                </div>

                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-2">
                  <label className="block text-xs font-bold text-gray-700">
                    2-Көрсөткүч (Сан)
                    <input
                      value={settings.about_stat_2_num}
                      onChange={(e) => updateField('about_stat_2_num', e.target.value)}
                      placeholder="1200+"
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-bold"
                    />
                  </label>
                  <label className="block text-xs text-gray-600">
                    Түшүндүрмөсү
                    <input
                      value={settings.about_stat_2_label}
                      onChange={(e) => updateField('about_stat_2_label', e.target.value)}
                      placeholder="Happy travellers"
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs"
                    />
                  </label>
                </div>

                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-2">
                  <label className="block text-xs font-bold text-gray-700">
                    3-Көрсөткүч (Сан)
                    <input
                      value={settings.about_stat_3_num}
                      onChange={(e) => updateField('about_stat_3_num', e.target.value)}
                      placeholder="41+"
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-bold"
                    />
                  </label>
                  <label className="block text-xs text-gray-600">
                    Түшүндүрмөсү
                    <input
                      value={settings.about_stat_3_label}
                      onChange={(e) => updateField('about_stat_3_label', e.target.value)}
                      placeholder="Routes & Tours"
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Video Player */}
            <div className="pt-2 border-t border-gray-100 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 flex items-center gap-1.5">
                  <Play size={14} className="text-red-600" />
                  Видео блогу (Video Preview & Modal):
                </h4>
                <span className="text-[11px] text-gray-400">
                  Башкы сайттагы «Watch: The Magic of Kyrgyzstan» видеосу
                </span>
              </div>

              {renderImagePicker('about_video_cover', 'Видеонун мукаба сүрөтү (Cover Image)', 'Ойнотуу баскычынын астындагы фон сүрөт')}

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                    Видео бейджи (Текст)
                  </span>
                  <input
                    value={settings.about_video_title}
                    onChange={(e) => updateField('about_video_title', e.target.value)}
                    placeholder="Watch: The Magic of Kyrgyzstan (1:45)"
                    className={inputClass}
                  />
                </label>
              </div>

              {/* Dual-Mode Video Source Control */}
              <div className="p-5 rounded-3xl border border-gray-200 bg-gray-50/50 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-800 flex items-center gap-1.5">
                    <Video size={15} className="text-purple-600" />
                    Видеону коюу ыкмасын тандаңыз:
                  </span>

                  {/* Mode switcher tabs */}
                  <div className="inline-flex rounded-xl bg-gray-200/70 p-1 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setVideoMode('url')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                        videoMode === 'url'
                          ? 'bg-white text-black shadow-2xs'
                          : 'text-gray-600 hover:text-black'
                      }`}
                    >
                      <LinkIcon size={12} />
                      Ссылка аркылуу (YouTube)
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoMode('upload')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                        videoMode === 'upload'
                          ? 'bg-white text-black shadow-2xs'
                          : 'text-gray-600 hover:text-black'
                      }`}
                    >
                      <Upload size={12} />
                      Компьютерден жүктөө (MP4)
                    </button>
                  </div>
                </div>

                {/* Option A: Link / URL */}
                {videoMode === 'url' && (() => {
                  const parsed = parseVideoEmbed(settings.about_video_url)
                  return (
                    <div className="space-y-3">
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                        YouTube же Онлайн видео шилтемеси:
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          value={settings.about_video_url}
                          onChange={(e) => updateField('about_video_url', e.target.value)}
                          placeholder="https://www.youtube.com/watch?v=... же https://youtu.be/..."
                          className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-black"
                        />
                        {settings.about_video_url && (
                          <button
                            type="button"
                            onClick={() => updateField('about_video_url', '')}
                            title="Тазалоо"
                            className="p-3 rounded-2xl border border-gray-200 bg-white hover:bg-rose-50 text-gray-400 hover:text-rose-600 transition"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>

                      {/* Status hint & test button */}
                      {settings.about_video_url ? (
                        parsed?.type === 'youtube' ? (
                          <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                            <span className="font-bold text-emerald-800 flex items-center gap-1.5">
                              <CheckCircle size={14} className="text-emerald-600" />
                              YouTube видеосу туура таанылды (ID: {parsed.id})
                            </span>
                            <a
                              href={parsed.watchUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] font-bold text-emerald-700 hover:underline flex items-center gap-1"
                            >
                              <ExternalLink size={12} /> YouTube'дон ачып көрүү
                            </a>
                          </div>
                        ) : parsed?.type === 'vimeo' ? (
                          <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-200 text-xs font-bold text-sky-800 flex items-center gap-1.5">
                            <CheckCircle size={14} className="text-sky-600" />
                            Vimeo видеосу таанылды (ID: {parsed.id})
                          </div>
                        ) : parsed?.type === 'direct' ? (
                          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                            <CheckCircle size={14} className="text-emerald-600" />
                            Түздөн-түз видео файл (MP4/WebM) шилтемеси
                          </div>
                        ) : (
                          <p className="text-[11px] text-amber-700 bg-amber-50 p-2.5 rounded-xl border border-amber-200">
                            ⚠️ Шилтемени текшериңиз. YouTube (watch?v=, youtu.be/, shorts/) же Vimeo шилтемелерин колдойт.
                          </p>
                        )
                      ) : (
                        <p className="text-[11px] text-gray-500">
                          💡 Каалаган YouTube шилтемесин (мисалы: <code>https://www.youtube.com/watch?v=ABC</code> же <code>https://youtu.be/ABC</code>) койсоңуз, система аны сайтта автоматтык түрдө ойнойт.
                        </p>
                      )}
                    </div>
                  )
                })()}

                {/* Option B: Direct File Upload */}
                {videoMode === 'upload' && (
                  <div className="space-y-3">
                    <div className="border-2 border-dashed border-gray-300 rounded-2xl p-6 text-center bg-white hover:border-black transition">
                      <Film size={32} className="mx-auto text-gray-400 mb-2" />
                      <p className="text-xs font-bold text-gray-900 mb-1">
                        Компьютериңизден видео файлды тандаңыз
                      </p>
                      <p className="text-[11px] text-gray-500 mb-4">
                        MP4, WebM же MOV форматы. 150 MB чейин колдоого алынат.
                      </p>

                      <label className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-black text-white text-xs font-bold hover:bg-gray-800 transition shadow-sm">
                        <Upload size={14} className={uploadingVideo ? 'animate-bounce' : ''} />
                        <span>{uploadingVideo ? 'Жүктөлүүдө...' : 'Видео файл тандоо'}</span>
                        <input
                          type="file"
                          accept="video/mp4,video/webm,video/quicktime,video/x-matroska"
                          className="hidden"
                          disabled={uploadingVideo}
                          onChange={(e) => {
                            if (e.target.files?.[0]) handleVideoUpload(e.target.files[0])
                          }}
                        />
                      </label>

                      {uploadingVideo && (
                        <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold animate-pulse">
                          ⏳ {videoUploadProgress || 'Видео жүктөлүүдө... Сураныч, күтө туруңуз...'}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Active Video Status & Live Preview */}
                {settings.about_video_url && (() => {
                  const parsed = parseVideoEmbed(settings.about_video_url)
                  const isDirect = parsed?.type === 'direct' || settings.about_video_url.includes('/media/videos/') || /\.(mp4|webm|mov|m4v)/i.test(settings.about_video_url)
                  return (
                    <div className="pt-3 border-t border-gray-200 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {isDirect ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold">
                              <CheckCircle size={12} className="text-emerald-600" />
                              Компьютерден жүктөлгөн видео файл активдүү
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-50 text-sky-800 border border-sky-200 text-[11px] font-bold">
                              <LinkIcon size={12} className="text-sky-600" />
                              Онлайн видео шилтемеси активдүү
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => updateField('about_video_url', '')}
                          className="text-xs text-rose-600 hover:text-rose-800 font-bold inline-flex items-center gap-1"
                        >
                          <Trash2 size={13} />
                          Видеону өчүрүү / алмаштыруу
                        </button>
                      </div>

                      {/* Video Player: Direct MP4 or YouTube / Vimeo Iframe */}
                      <div className="mt-2">
                        <p className="text-[11px] text-gray-500 mb-1.5 font-medium">Алдын ала көрүү (Live Preview):</p>
                        {isDirect ? (
                          <video
                            controls
                            playsInline
                            src={settings.about_video_url}
                            className="w-full max-w-lg aspect-video rounded-2xl bg-black shadow-md border border-gray-200"
                          />
                        ) : parsed?.embedUrl ? (
                          <iframe
                            src={parsed.embedUrl}
                            title="Video Preview"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                            className="w-full max-w-lg aspect-video rounded-2xl bg-black shadow-md border border-gray-200"
                          />
                        ) : (
                          <div className="p-4 rounded-xl bg-gray-100 text-xs text-gray-600">
                            Видео дареги: <code>{settings.about_video_url}</code>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })()}
              </div>
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════
            TAB 4: CORE VALUES / STANDARDS (6 CARDS)
        ══════════════════════════════════════════ */}
        {activeTab === 'values' && (
          <section className="rounded-3xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
            <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold font-heading text-gray-900">
                  4. Артыкчылыктар (Built on trust, safety, and care)
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Биздин 6 негизги артыкчылыгыбыз жана сапат стандарттарыбыз
                </p>
              </div>
              <span className="text-[11px] font-bold text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full">
                4-Скриншот
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Бөлүмдүн теги (Tag)
                </span>
                <input
                  value={settings.values_tag}
                  onChange={(e) => updateField('values_tag', e.target.value)}
                  placeholder="Our Standards"
                  className={inputClass}
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Бөлүмдүн темасы (Headline)
                </span>
                <input
                  value={settings.values_title}
                  onChange={(e) => updateField('values_title', e.target.value)}
                  placeholder="Built on trust, safety, and care"
                  className={inputClass}
                />
              </label>
            </div>

            <div className="pt-2 border-t border-gray-100">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 mb-4">
                6 Негизги блок:
              </h4>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((num) => (
                  <div key={num} className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-2">
                    <span className="text-[10px] font-bold bg-white text-gray-700 border border-gray-200 px-2 py-0.5 rounded-full inline-block">
                      Блок #{num}
                    </span>
                    <label className="block text-xs font-bold text-gray-800">
                      Аталышы:
                      <input
                        value={settings[`value_${num}_title`] || ''}
                        onChange={(e) => updateField(`value_${num}_title`, e.target.value)}
                        className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-bold outline-none focus:border-black"
                      />
                    </label>
                    <label className="block text-xs text-gray-600">
                      Баяндамасы:
                      <textarea
                        rows={3}
                        value={settings[`value_${num}_desc`] || ''}
                        onChange={(e) => updateField(`value_${num}_desc`, e.target.value)}
                        className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs outline-none focus:border-black resize-y"
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════
            TAB 5: HOW TO JOIN (4 STEPS)
        ══════════════════════════════════════════ */}
        {activeTab === 'join' && (
          <section className="rounded-3xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
            <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold font-heading text-gray-900">
                  5. Турларга кошулуу тартиби (How to join our tour?)
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Турду тандоодон баштап сапарга чыгууга чейинки 4 жеңил кадам
                </p>
              </div>
              <span className="text-[11px] font-bold text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full">
                5-Скриншот
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Бөлүмдүн теги (Tag)
                </span>
                <input
                  value={settings.process_tag}
                  onChange={(e) => updateField('process_tag', e.target.value)}
                  placeholder="Easy Process"
                  className={inputClass}
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Бөлүмдүн темасы (Headline)
                </span>
                <input
                  value={settings.process_title}
                  onChange={(e) => updateField('process_title', e.target.value)}
                  placeholder="How to join our tour?"
                  className={inputClass}
                />
              </label>

              <label className="block space-y-1.5 sm:col-span-2">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Киришүү баяны (Subtitle)
                </span>
                <textarea
                  rows={2}
                  value={settings.process_subtitle}
                  onChange={(e) => updateField('process_subtitle', e.target.value)}
                  className={textareaClass}
                />
              </label>
            </div>

            <div className="pt-2 border-t border-gray-100">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 mb-4">
                4 Кадамдын маалыматтары:
              </h4>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((step) => (
                  <div key={step} className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-2">
                    <span className="text-xs font-extrabold text-amber-600 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full inline-block">
                      0{step}-кадам
                    </span>
                    <label className="block text-xs font-bold text-gray-800">
                      Аталышы:
                      <input
                        value={settings[`step_${step}_title`] || ''}
                        onChange={(e) => updateField(`step_${step}_title`, e.target.value)}
                        className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-bold outline-none focus:border-black"
                      />
                    </label>
                    <label className="block text-xs text-gray-600">
                      Баяндамасы:
                      <textarea
                        rows={3}
                        value={settings[`step_${step}_desc`] || ''}
                        onChange={(e) => updateField(`step_${step}_desc`, e.target.value)}
                        className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs outline-none focus:border-black resize-y"
                      />
                    </label>
                    <label className="block text-[11px] text-gray-500">
                      Бейджик тексти:
                      <input
                        value={settings[`step_${step}_badge`] || ''}
                        onChange={(e) => updateField(`step_${step}_badge`, e.target.value)}
                        className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-black"
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA Buttons text */}
            <div className="pt-2 border-t border-gray-100">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 mb-3">
                Төмөнкү баскычтардын тексттери:
              </h4>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-gray-700">
                    Кара баскыч (Турларга өтүү)
                  </span>
                  <input
                    value={settings.step_cta_group_btn}
                    onChange={(e) => updateField('step_cta_group_btn', e.target.value)}
                    placeholder="Explore All Group Tours"
                    className={inputClass}
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-gray-700">
                    WhatsApp баскычы
                  </span>
                  <input
                    value={settings.step_cta_whatsapp_btn}
                    onChange={(e) => updateField('step_cta_whatsapp_btn', e.target.value)}
                    placeholder="Ask Us on WhatsApp"
                    className={inputClass}
                  />
                </label>
              </div>
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════
            TAB 6: COUNTRIES & DESTINATIONS
        ══════════════════════════════════════════ */}
        {activeTab === 'countries' && (
          <section className="rounded-3xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
            <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold font-heading text-gray-900 flex items-center gap-2">
                  <Globe size={18} className="text-amber-600" />
                  6. Өлкөлөрдү башкаруу (Жаңы өлкө түзүү жана өчүрүү)
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Бул өлкөлөрдүн тизмеси жаңы тур кошкондо «Өлкө» тандоосунда жана башкы беттеги издөө тилкесинде чыгат
                </p>
              </div>
            </div>

            {/* List of current countries */}
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-700 block">
                Учурдагы жеткиликтүү өлкөлөр ({getCountriesList().length}):
              </span>
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                {getCountriesList().map((country) => (
                  <div
                    key={country}
                    className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 border border-gray-200 hover:border-gray-300 transition shadow-2xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                      <span className="text-sm font-bold text-gray-900">{country}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveCountry(country)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition"
                      title={`«${country}» өлкөсүн өчүрүү`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Add new country input */}
            <div className="pt-4 border-t border-gray-100 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-700 block">
                + Жаңы өлкө кошуу:
              </span>
              <div className="flex gap-2 max-w-md">
                <input
                  type="text"
                  value={newCountryInput}
                  onChange={(e) => setNewCountryInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleAddCountry()
                    }
                  }}
                  placeholder="Мисалы: Tajikistan же Mongolia"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={handleAddCountry}
                  className="px-5 py-2.5 rounded-2xl bg-black text-white text-xs font-bold hover:bg-gray-800 transition flex items-center gap-1.5 shrink-0 shadow-sm"
                >
                  <Plus size={15} />
                  Кошуу
                </button>
              </div>
              <p className="text-[11px] text-gray-400">
                Жаңы өлкөнүн атын жазып «Кошуу» баскычын басыңыз, андан соң жогорудагы «Бардыгын сактоо» баскычын басыңыз.
              </p>
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════
            TAB 7: INSTAGRAM FEED (6 POSTS)
        ══════════════════════════════════════════ */}
        {activeTab === 'instagram_feed' && (
          <div className="space-y-6">
            <section className="rounded-3xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
              <div className="border-b border-gray-100 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-pink-50 text-pink-700 border border-pink-200 mb-2">
                    <InstagramIcon size={14} /> Инстаграм лентасы
                  </div>
                  <h3 className="text-lg font-bold font-heading text-gray-900">
                    Башкы беттеги 6 постту башкаруу
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 max-w-2xl leading-relaxed">
                    Ар бир карточкага өзүнчө Instagram посттун же Reels&apos;тин шилтемесин, сүрөтүн жана лайк/комментарий/шейр сандарын коюңуз. Кардар сүрөттү басканда ошол конкреттүү пост ачылат.
                  </p>
                </div>
                {settings.instagram && (
                  <a
                    href={settings.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-800 transition shrink-0"
                  >
                    <ExternalLink size={13} />
                    Баракчага өтүү
                  </a>
                )}
              </div>

              {/* 2-Column Clean Grid */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                {[1, 2, 3, 4, 5, 6].map((idx) => {
                  const urlKey = `ig_post_${idx}_url`
                  const imgKey = `ig_post_${idx}_image`
                  const likesKey = `ig_post_${idx}_likes`
                  const commKey = `ig_post_${idx}_comments`
                  const sharesKey = `ig_post_${idx}_shares`

                  return (
                    <div
                      key={idx}
                      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs space-y-4 hover:border-gray-400 hover:shadow-md transition-all"
                    >
                      {/* Card Header */}
                      <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-lg bg-black text-white text-xs font-bold flex items-center justify-center shadow-xs">
                            #{idx}
                          </span>
                          <span className="text-sm font-bold text-gray-900">
                            Instagram Пост #{idx}
                          </span>
                        </div>
                        {settings[urlKey] && (
                          <a
                            href={settings[urlKey].startsWith('http') ? settings[urlKey] : `https://${settings[urlKey]}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-bold text-pink-600 hover:text-pink-800 flex items-center gap-1 transition"
                          >
                            <span>Постту ачуу</span>
                            <ExternalLink size={12} />
                          </a>
                        )}
                      </div>

                      {/* 1. Instagram Post URL */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                            <LinkIcon size={12} className="text-gray-500" /> Instagram пост же Reels шилтемеси
                          </label>
                          <button
                            type="button"
                            onClick={() => handleAutoFetchIg(idx)}
                            disabled={fetchingIgIndex === idx}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-pink-600 hover:text-pink-700 bg-pink-50 hover:bg-pink-100 px-2.5 py-1 rounded-lg transition disabled:opacity-50"
                            title="Инстаграмдагы лайк, комментарий жана сүрөттү автоматтык жүктөө"
                          >
                            {fetchingIgIndex === idx ? (
                              <>
                                <Loader2 size={11} className="animate-spin text-pink-600" />
                                <span>Жүктөлүүдө...</span>
                              </>
                            ) : (
                              <>
                                <Sparkles size={11} className="text-pink-500" />
                                <span>Статистиканы автоматтык алуу</span>
                              </>
                            )}
                          </button>
                        </div>
                        <input
                          value={settings[urlKey] || ''}
                          onChange={(e) => updateField(urlKey, e.target.value)}
                          onBlur={(e) => {
                            let val = e.target.value.trim()
                            if (val && !/^https?:\/\//i.test(val)) {
                              if (/^(www\.)?instagram\.com/i.test(val)) {
                                val = 'https://' + val.replace(/^https?:\/\//i, '')
                              } else if (val.startsWith('/') || val.startsWith('p/') || val.startsWith('reel/')) {
                                val = 'https://www.instagram.com/' + val.replace(/^\/+/, '')
                              } else {
                                val = 'https://' + val
                              }
                              updateField(urlKey, val)
                            }
                            if (val && (val.includes('instagram.com/p/') || val.includes('instagram.com/reel/'))) {
                              handleAutoFetchIg(idx, val)
                            }
                          }}
                          placeholder="https://www.instagram.com/reel/C-xyz... же /p/..."
                          className={inputClass}
                        />

                        {/* Realtime fetch status indicator */}
                        {igFetchStatus[idx] && (
                          <div
                            className={`text-[11px] font-semibold px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition-all ${
                              igFetchStatus[idx].type === 'loading'
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : igFetchStatus[idx].type === 'success'
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-red-50 text-red-700 border border-red-200'
                            }`}
                          >
                            {igFetchStatus[idx].type === 'loading' && <Loader2 size={12} className="animate-spin shrink-0 text-amber-600" />}
                            {igFetchStatus[idx].type === 'success' && <CheckCircle2 size={12} className="text-emerald-600 shrink-0" />}
                            <span>{igFetchStatus[idx].msg}</span>
                          </div>
                        )}
                      </div>

                      {/* 2. Compact Photo Picker */}
                      {renderCompactPostImage(imgKey, `Пост #${idx}`)}

                      {/* 3. Engagement Stats */}
                      <div className="pt-2 border-t border-gray-100">
                        <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block mb-1.5">
                          Посттун статистикасы (Лайк, Коммент, Шейр)
                        </label>
                        <div className="grid grid-cols-3 gap-2.5">
                          <div>
                            <div className="flex items-center gap-1 text-[11px] font-semibold text-gray-500 mb-1">
                              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                              </svg>
                              <span>Лайк</span>
                            </div>
                            <input
                              value={settings[likesKey] || ''}
                              onChange={(e) => updateField(likesKey, e.target.value)}
                              onBlur={(e) => updateField(likesKey, e.target.value.replace(/^['"]+|['"]+$/g, '').trim())}
                              placeholder="278"
                              className="w-full rounded-xl border border-gray-200 bg-gray-50/70 px-3 py-2 text-xs font-bold outline-none focus:border-black focus:bg-white focus:ring-1 focus:ring-black transition"
                            />
                          </div>

                          <div>
                            <div className="flex items-center gap-1 text-[11px] font-semibold text-gray-500 mb-1">
                              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                              </svg>
                              <span>Коммент</span>
                            </div>
                            <input
                              value={settings[commKey] || ''}
                              onChange={(e) => updateField(commKey, e.target.value)}
                              onBlur={(e) => updateField(commKey, e.target.value.replace(/^['"]+|['"]+$/g, '').trim())}
                              placeholder="14"
                              className="w-full rounded-xl border border-gray-200 bg-gray-50/70 px-3 py-2 text-xs font-bold outline-none focus:border-black focus:bg-white focus:ring-1 focus:ring-black transition"
                            />
                          </div>

                          <div>
                            <div className="flex items-center gap-1 text-[11px] font-semibold text-gray-500 mb-1">
                              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                <polyline points="17 1 21 5 17 9" />
                                <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                                <polyline points="7 23 3 19 7 15" />
                                <path d="M21 13v2a4 4 0 0 1-4 4H3" />
                              </svg>
                              <span>Шейр</span>
                            </div>
                            <input
                              value={settings[sharesKey] || ''}
                              onChange={(e) => updateField(sharesKey, e.target.value)}
                              onBlur={(e) => updateField(sharesKey, e.target.value.replace(/^['"]+|['"]+$/g, '').trim())}
                              placeholder="3"
                              className="w-full rounded-xl border border-gray-200 bg-gray-50/70 px-3 py-2 text-xs font-bold outline-none focus:border-black focus:bg-white focus:ring-1 focus:ring-black transition"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Helpful Tip */}
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-3">
                <Sparkles size={18} className="text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold">Шилтемени кантип алуу керек?</p>
                  <p className="text-amber-800 leading-relaxed">
                    Инстаграмда каалаган постуңузду же Reels&apos;ти ачып, <strong>«Бөлүшүү / Поделиться»</strong> баскычын басып, андан соң <strong>«Шилтемени көчүрүү / Копировать ссылку»</strong> баскычын басып, бул жерге коюп койсоңуз болот. Өзгөртүүлөрдү киргизгенден кийин ылдыйкы <strong>«Бардыгын сактоо»</strong> баскычын басууну унутпаңыз.
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ══════════════════════════════════════════
            TAB 8: FAQ
        ══════════════════════════════════════════ */}
        {activeTab === 'faq' && (
          <section className="rounded-3xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm space-y-5">
            <div className="border-b border-gray-100 pb-3">
              <h3 className="text-base font-bold font-heading text-gray-900">
                FAQ Yönetimi (Sıkça Sorulan Sorular)
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Admin buradan FAQ kayıtları ekleyip düzenleyebilir, sayfa bazlı gösterim ve çoklu dil çevirilerini yönetebilir.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-bold uppercase tracking-[0.2em] text-gray-500">FAQ listesi</div>
                <button
                  type="button"
                  onClick={() => {
                    setFaqDraft({
                      id: null,
                      question: '',
                      answer: '',
                      section: 'general',
                      target_sections: ['home'],
                      translations: {
                        en: { question: '', answer: '' },
                        ru: { question: '', answer: '' },
                        ky: { question: '', answer: '' },
                        tr: { question: '', answer: '' },
                      },
                      is_active: true,
                      sort_order: faqItems.length,
                    })
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-black px-3 py-2 text-[11px] font-bold text-white cursor-pointer"
                >
                  <Plus size={13} /> Yeni Soru Ekle
                </button>
              </div>

              {faqItems.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 p-6 text-center text-xs text-gray-500">
                  Henüz FAQ kaydı yok. Yeni soru ekleyerek başlatın.
                </div>
              ) : (
                <div className="space-y-3">
                  {faqItems.map((item, index) => (
                    <div key={item.id ?? `draft-${index}`} className="rounded-2xl border border-gray-200 bg-gray-50 p-3">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                          <div className="text-[11px] font-bold uppercase tracking-[0.15em] text-gray-500">#{index + 1}</div>
                          <div className="text-sm font-bold text-gray-900">{item.question || 'Başlıksız soru'}</div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`inline-flex rounded-full px-2 py-1 text-[10px] font-bold ${item.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'}`}>
                            {item.is_active ? 'Aktif' : 'Pasif'}
                          </span>
                          <button type="button" onClick={() => openEditFaq(item)} className="rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-[10px] font-bold text-gray-700 cursor-pointer">Düzenle</button>
                          <button type="button" onClick={() => moveFaq(index, -1)} className="rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-[10px] font-bold text-gray-700 cursor-pointer">Yukarı</button>
                          <button type="button" onClick={() => moveFaq(index, 1)} className="rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-[10px] font-bold text-gray-700 cursor-pointer">Aşağı</button>
                          <button type="button" onClick={() => deleteFaq(item.id)} className="rounded-lg border border-red-200 bg-red-50 px-2 py-1.5 text-[10px] font-bold text-red-600 cursor-pointer">Sil</button>
                        </div>
                      </div>
                      <div className="mt-2 text-xs text-gray-600 line-clamp-2">{item.answer}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* FAQ Draft Form */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold uppercase tracking-[0.2em] text-gray-500">
                  {faqDraft?.id ? 'FAQ Kaydını Düzenle' : 'Yeni FAQ Ekle'}
                </div>
                {faqDraft?.id && (
                  <button
                    type="button"
                    onClick={() => setFaqDraft(makeEmptyFaqDraft())}
                    className="text-[11px] font-bold text-gray-500 hover:text-gray-800 underline cursor-pointer"
                  >
                    + Жаңы кошууга өтүү (Yeni Soru Ekle)
                  </button>
                )}
              </div>

              {/* Exactly ONE Question Input */}
              <label className="block space-y-1">
                <span className="text-xs font-bold text-gray-700">
                  Soru (Суроо / Question) *
                </span>
                <input
                  type="text"
                  required
                  value={faqDraft?.question || ''}
                  onChange={(e) => setFaqDraft((prev) => ({ ...prev, question: e.target.value }))}
                  placeholder="Мисалы: Турга эмне алып келүү керек? же Tura nasıl katılabilirim?"
                  className={inputClass}
                />
              </label>

              {/* Exactly ONE Answer Input */}
              <label className="block space-y-1">
                <span className="text-xs font-bold text-gray-700">
                  Cevap (Жооп / Answer) *
                </span>
                <textarea
                  rows={4}
                  required
                  value={faqDraft?.answer || ''}
                  onChange={(e) => setFaqDraft((prev) => ({ ...prev, answer: e.target.value }))}
                  placeholder="Толук жоопту жазыңыз. Сактаганда автоматтык түрдө 4 тилге (KG, TR, EN, RU) которулат..."
                  className={textareaClass}
                />
              </label>

              {/* 4-Language Status & Auto-translate info */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  <Sparkles size={16} className="text-emerald-600 flex-shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-emerald-950">
                      Автоматтык 4-тилдик котормо
                    </div>
                    <div className="text-[11px] text-emerald-800 mt-0.5">
                      Суроо жана жооп сакталганда автоматтык түрдө 4 тилге (🇰🇬 KG, 🇹🇷 TR, 🇬🇧 EN, 🇷🇺 RU) которулат.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAutoTranslateFaq}
                  disabled={translatingFaq || !faqDraft?.question?.trim() || !faqDraft?.answer?.trim()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition disabled:opacity-50 cursor-pointer shadow-sm"
                >
                  {translatingFaq ? (
                    <>
                      <Loader2 size={13} className="animate-spin" />
                      <span>Которулууда...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={13} />
                      <span>✨ 4 тилге алдын ала которуу</span>
                    </>
                  )}
                </button>
              </div>

              {/* Section, Target Sections, Active Checkbox */}
              <div className="grid gap-4 sm:grid-cols-2 pt-1">
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-gray-700">Gösterileceği alanlar</div>
                  <div className="flex flex-wrap gap-2">
                    {['home', 'tour_detail', 'general'].map((section) => (
                      <label key={section} className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-2.5 py-1.5 text-[10px] font-bold text-gray-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={(faqDraft?.target_sections || []).includes(section)}
                          onChange={(e) => {
                            const checked = e.target.checked
                            setFaqDraft((prev) => {
                              const next = prev?.target_sections || []
                              return {
                                ...prev,
                                target_sections: checked ? [...new Set([...next, section])] : next.filter((item) => item !== section),
                              }
                            })
                          }}
                        />
                        {section === 'home' ? 'Home (Башкы бет)' : section === 'tour_detail' ? 'Tour Detail (Тур барагы)' : section}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-start sm:justify-end gap-3 pt-2 sm:pt-0">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={faqDraft?.is_active ?? true}
                      onChange={(e) => setFaqDraft((prev) => ({ ...prev, is_active: e.target.checked }))}
                      className="rounded border-gray-300 w-4 h-4 text-emerald-600"
                    />
                    <span>{faqDraft?.is_active ?? true ? '🟢 Aktif (Sitede көрсөтүлөт)' : '🟡 Pasif (Жашыруун)'}</span>
                  </label>
                </div>
              </div>

              {/* Save Button */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-200">
                <button
                  type="button"
                  onClick={saveFaq}
                  disabled={saving || translatingFaq}
                  className="inline-flex items-center gap-2 rounded-xl bg-black hover:bg-gray-800 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition cursor-pointer disabled:opacity-50"
                >
                  <Save size={14} />
                  <span>
                    {saving || translatingFaq
                      ? 'Сакталууда...'
                      : faqDraft?.id
                        ? 'Kaydı Güncelle (4 тилде сактоо)'
                        : 'Kaydet (4 тилде сактоо)'}
                  </span>
                </button>
              </div>
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════
            TAB 9: CONTACTS & SOCIALS
        ══════════════════════════════════════════ */}
        {activeTab === 'contacts' && (
          <div className="space-y-6">
            <section className="rounded-3xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm space-y-5">
              <div className="border-b border-gray-100 pb-3">
                <h3 className="text-base font-bold font-heading text-gray-900">
                  Негизги байланыш маалыматтары
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Сайтта кардарлар көрө турган телефон, WhatsApp, почта жана дарек
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                    <Phone size={13} /> Байланыш телефону
                  </span>
                  <input
                    value={settings.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="+996 700 000 000"
                    className={inputClass}
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                    <Phone size={13} /> WhatsApp номери
                  </span>
                  <input
                    value={settings.whatsapp}
                    onChange={(e) => updateField('whatsapp', e.target.value)}
                    placeholder="+996 700 000 000"
                    className={inputClass}
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                    <Mail size={13} /> Электрондук почта (Email)
                  </span>
                  <input
                    type="email"
                    value={settings.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="info@elamantravel.kg"
                    className={inputClass}
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                    <Clock size={13} /> Иш убактысы
                  </span>
                  <input
                    value={settings.work_hours}
                    onChange={(e) => updateField('work_hours', e.target.value)}
                    placeholder="09:00 - 19:00"
                    className={inputClass}
                  />
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                  <MapPin size={13} /> Офистин дареги
                </span>
                <input
                  value={settings.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  placeholder="Бишкек шаары, Чүй проспектиси 124"
                  className={inputClass}
                />
              </label>
            </section>

            <section className="rounded-3xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm space-y-5">
              <div className="border-b border-gray-100 pb-3">
                <h3 className="text-base font-bold font-heading text-gray-900">
                  Социалдык тармактардын шилтемелери
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Сайттын астындагы жана башкы баракчадагы социалдык профилдер
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                    <Share2 size={13} /> Instagram URL
                  </span>
                  <input
                    value={settings.instagram}
                    onChange={(e) => updateField('instagram', e.target.value)}
                    placeholder="https://instagram.com/elamantravel"
                    className={inputClass}
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                    <Send size={13} /> Telegram URL
                  </span>
                  <input
                    value={settings.telegram}
                    onChange={(e) => updateField('telegram', e.target.value)}
                    placeholder="https://t.me/elamantravel"
                    className={inputClass}
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                    Facebook URL
                  </span>
                  <input
                    value={settings.facebook}
                    onChange={(e) => updateField('facebook', e.target.value)}
                    placeholder="https://facebook.com/elamantravel"
                    className={inputClass}
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                    YouTube URL
                  </span>
                  <input
                    value={settings.youtube}
                    onChange={(e) => updateField('youtube', e.target.value)}
                    placeholder="https://youtube.com/@elamantravel"
                    className={inputClass}
                  />
                </label>
              </div>
            </section>

            {/* 3. ДИНАМИКАЛЫК СОЦИАЛДЫК ТАРМАКТАР (5 БАРАКЧА ҮЧҮН) */}
            <section className="rounded-3xl border-2 border-emerald-500/30 bg-gradient-to-br from-white via-emerald-50/20 to-white p-6 sm:p-8 shadow-sm space-y-6">
              {/* Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between pb-5 border-b border-gray-100 gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                      <Sparkles size={12} />
                      5 Баракча үчүн борборлоштурулган
                    </span>
                    <span className="text-xs text-gray-400">
                      (Груп Турлар, Жеке Турлар, Кыял Турлар, Дестинациялар, Көрүүчү Жайлар)
                    </span>
                  </div>
                  <h3 className="text-xl font-bold font-heading text-gray-900">
                    «Бизди социалдык тармактардан ээрчиңиз» бөлүмү
                  </h3>
                  <p className="text-sm text-gray-500">
                    Бул жерден өзгөртүлгөн маалыматтар бардык 5 баракчада дароо чагылдырылат.
                  </p>
                </div>

                {/* Right controls: Language tabs + Auto-translate + Save */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center bg-gray-100 p-1 rounded-xl">
                    {[
                      { code: 'tr', label: 'TR 🇹🇷' },
                      { code: 'ky', label: 'KY 🇰🇬' },
                      { code: 'en', label: 'EN 🇬🇧' },
                      { code: 'ru', label: 'RU 🇷🇺' },
                    ].map((tab) => (
                      <button
                        key={tab.code}
                        type="button"
                        onClick={() => setSocialLangTab(tab.code)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                          socialLangTab === tab.code
                            ? 'bg-white text-emerald-700 shadow-sm'
                            : 'text-gray-500 hover:text-gray-900'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleAutoTranslateSocial}
                    disabled={socialTranslating}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-500/10 text-amber-700 hover:bg-amber-500/20 border border-amber-500/30 transition-all disabled:opacity-50"
                    title="Учурдагы тилдеги маалыматты башка 3 тилге автоматтык түрдө которот"
                  >
                    {socialTranslating ? (
                      <>
                        <Loader2 size={13} className="animate-spin" />
                        <span>Которулууда...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={13} />
                        <span>✨ 4 Тилге Авто-Которуу</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveSocialMedia}
                    disabled={socialSaving}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm transition-all disabled:opacity-50"
                  >
                    {socialSaving ? (
                      <>
                        <Loader2 size={13} className="animate-spin" />
                        <span>Сакталууда...</span>
                      </>
                    ) : (
                      <>
                        <Save size={13} />
                        <span>Сактоо</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Section Main Information */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <Globe size={13} /> Бөлүмдүн башкы тексти ({socialLangTab.toUpperCase()})
                  </h4>
                  <span className="text-xs text-slate-400">
                    Үстүнкү этикетка, башкы тема жана кыска сүрөттөмө
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                      Үстүнкү этикетка (Badge)
                    </span>
                    <input
                      value={getSocialHeader('badge')}
                      onChange={(e) => updateSocialHeader('badge', e.target.value)}
                      placeholder="Sosyal Medya Topluluğu"
                      className={inputClass}
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                      Негизги баш сөз (Title)
                    </span>
                    <input
                      value={getSocialHeader('title')}
                      onChange={(e) => updateSocialHeader('title', e.target.value)}
                      placeholder="Sosyal Medyada Bizi Takip Edin"
                      className={inputClass}
                    />
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                    Түшүндүрмө сүрөттөмө (Description)
                  </span>
                  <textarea
                    rows={2}
                    value={getSocialHeader('description')}
                    onChange={(e) => updateSocialHeader('description', e.target.value)}
                    placeholder="Yüksek dağ geçitlerinden, turkuaz buzul göllerinden..."
                    className={inputClass}
                  />
                </label>
              </div>

              {/* Cards Header & Add Button */}
              <div className="flex items-center justify-between pt-2">
                <div>
                  <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                    <Share2 size={16} className="text-emerald-600" />
                    Социалдык тармак карточкалары ({(socialConfig.cards || []).length})
                  </h4>
                  <p className="text-xs text-gray-400">
                    Инстаграм, YouTube, Telegram, WhatsApp же өзүңүз каалаган кошумча тармакты кошуңуз
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAddSocialCard}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-gray-900 text-white hover:bg-black transition-all shadow-sm"
                >
                  <Plus size={14} />
                  <span>+ Жаңы карточка кошуу</span>
                </button>
              </div>

              {/* Cards List */}
              <div className="space-y-4">
                {(socialConfig.cards || []).map((card, idx) => (
                  <div
                    key={card.id || idx}
                    className={`border rounded-2xl p-5 bg-white shadow-sm space-y-4 transition-all ${
                      card.is_active ? 'border-gray-200' : 'border-dashed border-gray-300 opacity-60'
                    }`}
                  >
                    {/* Card Top bar: Move up/down, Index, Platform, Active switch, Delete */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
                          <button
                            type="button"
                            onClick={() => handleMoveSocialCard(idx, -1)}
                            disabled={idx === 0}
                            className="p-1.5 hover:bg-gray-200 text-gray-600 disabled:opacity-30"
                            title="Өйдө жылдыруу"
                          >
                            <ArrowUp size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveSocialCard(idx, 1)}
                            disabled={idx === (socialConfig.cards.length - 1)}
                            className="p-1.5 hover:bg-gray-200 text-gray-600 disabled:opacity-30 border-l border-gray-200"
                            title="Төмөн жылдыруу"
                          >
                            <ArrowDown size={13} />
                          </button>
                        </div>

                        <span className="text-xs font-bold text-gray-700 bg-gray-100 px-2.5 py-1 rounded-md">
                          #{idx + 1}
                        </span>

                        <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {card.platform || 'custom'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateSocialCardGeneral(card.id, 'is_active', !card.is_active)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                            card.is_active
                              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                          }`}
                        >
                          {card.is_active ? (
                            <>
                              <Eye size={12} /> Күйүк (Активдүү)
                            </>
                          ) : (
                            <>
                              <EyeOff size={12} /> Өчүк (Жашырылган)
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteSocialCard(card.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          title="Карточканы өчүрүү"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="grid gap-5 lg:grid-cols-12">
                      {/* Image Preview & Upload (4 cols) */}
                      <div className="lg:col-span-4 space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block">
                          Карточканын сүрөтү (R2)
                        </label>
                        <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-gray-200 bg-gray-100 group">
                          {card.image_url ? (
                            <img
                              src={card.image_url}
                              alt={card.title || 'Social'}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 gap-1 text-xs">
                              <ImageIcon size={28} />
                              <span>Сүрөт жок</span>
                            </div>
                          )}

                          {uploadingSocialCardId === card.id && (
                            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center text-white text-xs font-bold gap-2">
                              <Loader2 size={18} className="animate-spin" />
                              Жүктөлүүдө...
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <label className="flex-1 cursor-pointer inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all shadow-sm">
                            <Upload size={13} />
                            <span>Сүрөт тандоо</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0]
                                if (f) handleSocialImageUpload(card.id, f)
                              }}
                            />
                          </label>
                        </div>
                        <input
                          type="url"
                          value={card.image_url || ''}
                          onChange={(e) => updateSocialCardGeneral(card.id, 'image_url', e.target.value)}
                          placeholder="Же сүрөттүн түз URL шилтемеси..."
                          className="w-full px-2.5 py-1 text-xs rounded-lg border border-gray-200 text-gray-600 focus:outline-none focus:border-emerald-500"
                        />
                      </div>

                      {/* Fields (8 cols) */}
                      <div className="lg:col-span-8 space-y-3">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <label className="block space-y-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                              Платформа
                            </span>
                            <select
                              value={card.platform || 'instagram'}
                              onChange={(e) => updateSocialCardGeneral(card.id, 'platform', e.target.value)}
                              className={inputClass}
                            >
                              <option value="instagram">Instagram</option>
                              <option value="youtube">YouTube</option>
                              <option value="telegram">Telegram</option>
                              <option value="whatsapp">WhatsApp</option>
                              <option value="facebook">Facebook</option>
                              <option value="tiktok">TikTok</option>
                              <option value="custom">Башка (Custom)</option>
                            </select>
                          </label>

                          <label className="block space-y-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                              Түз шилтеме (URL) *
                            </span>
                            <input
                              type="url"
                              value={card.url || ''}
                              onChange={(e) => updateSocialCardGeneral(card.id, 'url', e.target.value)}
                              placeholder="https://instagram.com/..."
                              className={inputClass}
                            />
                          </label>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <label className="block space-y-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                              Карточка этикеткасы ({socialLangTab.toUpperCase()})
                            </span>
                            <input
                              value={getSocialCardField(card.id, 'badge_label')}
                              onChange={(e) => updateSocialCardField(card.id, 'badge_label', e.target.value)}
                              placeholder="Instagram"
                              className={inputClass}
                            />
                          </label>

                          <label className="block space-y-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                              Аты / Канал / Номер ({socialLangTab.toUpperCase()})
                            </span>
                            <input
                              value={getSocialCardField(card.id, 'title')}
                              onChange={(e) => updateSocialCardField(card.id, 'title', e.target.value)}
                              placeholder="@elaman_travel_kg же +996..."
                              className={inputClass}
                            />
                          </label>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <label className="block space-y-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                              Кыскача сүрөттөмө ({socialLangTab.toUpperCase()})
                            </span>
                            <input
                              value={getSocialCardField(card.id, 'subtitle')}
                              onChange={(e) => updateSocialCardField(card.id, 'subtitle', e.target.value)}
                              placeholder="Daily stories & reels"
                              className={inputClass}
                            />
                          </label>

                          <label className="block space-y-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                              Баскычтын тексти ({socialLangTab.toUpperCase()})
                            </span>
                            <input
                              value={getSocialCardField(card.id, 'button_text')}
                              onChange={(e) => updateSocialCardField(card.id, 'button_text', e.target.value)}
                              placeholder="Follow on Instagram"
                              className={inputClass}
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Bottom save button in section */}
              <div className="pt-3 border-t border-gray-100 flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveSocialMedia}
                  disabled={socialSaving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm transition-all disabled:opacity-50"
                >
                  {socialSaving ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Сакталууда...</span>
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      <span>Социалдык тармактарды сактоо</span>
                    </>
                  )}
                </button>
              </div>
            </section>
          </div>
        )}

        {/* ══════════════════════════════════════════
            TAB 11: GOOGLE GEMINI AI (AUTO-TRANSLATION & CONCIERGE)
        ══════════════════════════════════════════ */}
        {activeTab === 'ai_gemini' && (
          <div className="space-y-6">
            <section className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-100">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="tag-pill-light text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200">
                      <Sparkles size={13} className="text-amber-600" />
                      Google AI Studio Free Tier
                    </span>
                    <span className="tag-pill-light text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      100% Акысыз (Free Tier)
                    </span>
                  </div>
                  <h3 className="text-xl font-bold font-heading text-gray-950">
                    Google Gemini AI — 4 тилге Авто-которуу & AI Concierge
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 max-w-2xl leading-relaxed">
                    Google AI Studio'дон бекер API ачкыч (Free Tier: күнүнө 1,500 суроо акысыз).
                    Бул ачкыч сайттагы турларды, программаларды, сын-пикирлерди жана гиддерди 4 тилге (Кыргызча, Орусча, Англисче, Түркчө) туризм сөздүгү менен 100% катасыз жана толук авто-которуу үчүн колдонулат.
                  </p>
                </div>

                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-pill-dark text-xs py-2.5 px-4 shrink-0 inline-flex items-center gap-1.5"
                >
                  <ExternalLink size={13} />
                  <span>Google'дон бекер ачкыч алуу ↗</span>
                </a>
              </div>

              {/* Gemini Key Input */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-800 mb-1.5">
                    Gemini API Key (Google AI Studio ачкычы)
                  </label>
                  <div className="relative">
                    <input
                      type={showGeminiKey ? 'text' : 'password'}
                      value={settings.gemini_api_key || ''}
                      onChange={(e) => updateField('gemini_api_key', e.target.value)}
                      placeholder={
                        settings.gemini_api_key_configured
                          ? `Сакталган (${settings.gemini_api_key_masked || 'AIza••••••••'}) — жаңыртуу үчүн жаңысын жазыңыз`
                          : 'AIzaSy...'
                      }
                      className="w-full rounded-2xl border border-gray-200 bg-gray-50/60 p-3.5 pr-24 font-mono text-xs text-gray-900 outline-none focus:border-black focus:bg-white transition"
                    />
                    <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setShowGeminiKey(!showGeminiKey)}
                        className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-200/60 transition cursor-pointer"
                        title={showGeminiKey ? 'Жашыруу' : 'Көрсөтүү'}
                      >
                        {showGeminiKey ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] text-gray-400 mt-1.5">
                    Ачкыч формат: <code className="bg-gray-100 px-1 py-0.5 rounded text-gray-700">AIzaSy...</code> менен башталат. Эч кимге көрсөтүлбөйт жана серверде коопсуз сакталат.
                  </p>
                </div>

                {/* Model Selection */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-800 mb-1.5">
                      AI Модели (Gemini Model)
                    </label>
                    <select
                      value={settings.gemini_model || 'gemini-3.5-flash'}
                      onChange={(e) => updateField('gemini_model', e.target.value)}
                      className="w-full rounded-2xl border border-gray-200 bg-gray-50/60 p-3 text-xs font-semibold text-gray-900 outline-none focus:border-black focus:bg-white transition"
                    >
                      <option value="gemini-3.5-flash">Gemini 3.5 Flash (Сунушталат — өтө ылдам жана так)</option>
                      <option value="gemini-3.1-flash-lite">Gemini 3.1 Flash Lite</option>
                      <option value="gemini-3.8-flash">Gemini 3.8 Flash</option>
                    </select>
                  </div>

                  {/* Test Connection Button */}
                  <div className="flex flex-col justify-end">
                    <button
                      type="button"
                      disabled={testingGemini}
                      onClick={handleTestGemini}
                      className="w-full py-3 px-4 rounded-2xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold transition flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                    >
                      <Sparkles size={14} className={testingGemini ? 'animate-spin' : ''} />
                      {testingGemini ? 'Текшерилүүдө...' : '✨ Байланышты текшерүү (Тест)'}
                    </button>
                  </div>
                </div>

                {/* Test Result Message */}
                {geminiTestResult && (
                  <div
                    className={`rounded-2xl p-4 text-xs font-medium border ${
                      geminiTestResult.ok
                        ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                        : 'bg-rose-50 text-rose-900 border-rose-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-bold mb-1">
                      {geminiTestResult.ok ? (
                        <>
                          <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                          <span>{geminiTestResult.message}</span>
                        </>
                      ) : (
                        <>
                          <HelpCircle size={16} className="text-rose-600 shrink-0" />
                          <span>{geminiTestResult.detail}</span>
                        </>
                      )}
                    </div>
                    {geminiTestResult.sample && (
                      <div className="mt-2 pt-2 border-t border-emerald-200/60 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                        <div><span className="font-bold text-emerald-950">KG:</span> {geminiTestResult.sample.ky}</div>
                        <div><span className="font-bold text-emerald-950">RU:</span> {geminiTestResult.sample.ru}</div>
                        <div><span className="font-bold text-emerald-950">EN:</span> {geminiTestResult.sample.en}</div>
                        <div><span className="font-bold text-emerald-950">TR:</span> {geminiTestResult.sample.tr}</div>
                      </div>
                    )}
                  </div>
                )}

                {/* How to get free API key guide */}
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs text-slate-700">
                  <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Info size={14} className="text-slate-500" />
                    Бекер Google Gemini API ачкычын 1 мүнөттө алуу боюнча колдонмо:
                  </h4>
                  <ol className="list-decimal list-inside space-y-1 text-slate-600 pl-1 leading-relaxed">
                    <li>
                      <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="font-bold text-indigo-600 underline">
                        aistudio.google.com/app/apikey
                      </a> баракчасын ачыңыз.
                    </li>
                    <li>Google (Gmail) аккаунтуңуз менен кириңиз.</li>
                    <li>Көк түстөгү <strong>«Create API key»</strong> баскычын басыңыз.</li>
                    <li>Ачылган терезеден чыккан ачкычты көчүрүп алып (Copy), жогорудагы талаага чаптаңыз (Paste).</li>
                    <li><strong>«Байланышты текшерүү»</strong> баскычын басып, андан кийин ылдыйкы <strong>«Бардыгын сактоо»</strong> баскычын басыңыз.</li>
                  </ol>
                </div>
              </div>
            </section>
          </div>
        )}
        {activeTab === 'shared_inquiry' && (
          <div className="space-y-6">
            <section className="rounded-3xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
              {/* Section Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-gray-100 gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 text-white text-[11px] font-bold mb-2">
                    <Sparkles size={12} className="text-amber-400" />
                    <span>Сайттагы бардык негизги баракчалардын орток байланыш жана сурам блогу</span>
                  </div>
                  <h3 className="text-lg font-bold font-heading text-gray-900">
                    10. Байланыш & Сурам (Have Questions)
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 max-w-2xl leading-relaxed">
                    Бул бөлүм <strong>Башкы бет (Home), Тур деталдары (Tour Details), Групптук турлар, Жеке турлар, Кыялдагы турлар, Багыттар жана Кооз жерлер</strong> барактарындагы
                    орток кара байланыш карточкасын жана оң жактагы ак сурам формасын 4 тилде толук башкарат.
                  </p>
                </div>

                <div className="flex items-center gap-2.5 flex-wrap">
                  <button
                    type="button"
                    onClick={handleAutoTranslateInquiry}
                    disabled={inquiryTranslating || inquiryLoading}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold transition shadow-sm disabled:opacity-50"
                  >
                    {inquiryTranslating ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Sparkles size={14} className="text-amber-300" />
                    )}
                    <span>{inquiryTranslating ? 'Которулууда...' : '✨ 4 Тилге Авто-Которуу'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveInquiry}
                    disabled={inquirySaving || inquiryLoading}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-sm disabled:opacity-50"
                  >
                    {inquirySaving ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Save size={14} />
                    )}
                    <span>{inquirySaving ? 'Сакталууда...' : 'Жөндөөлөрдү сактоо'}</span>
                  </button>
                </div>
              </div>

              {/* Language Switcher Bar */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-700">Түзөтүлүүчү тил (Dil Seçimi):</span>
                  <div className="flex gap-1.5 p-1 bg-slate-100 rounded-xl">
                    {INQUIRY_LANG_TABS.map((tab) => (
                      <button
                        key={tab.code}
                        type="button"
                        onClick={() => setInquiryLangTab(tab.code)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${
                          inquiryLangTab === tab.code
                            ? 'bg-slate-900 text-white shadow-sm'
                            : 'text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <span>{tab.flag}</span>
                        <span>{tab.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="text-xs text-slate-500">
                  Учурдагы тил: <strong className="uppercase font-bold text-slate-800">{inquiryLangTab}</strong>
                </div>
              </div>

              {/* Form Grid: Left Box vs Right Box */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* ─────────────────────────────────────────────────────────────
                    LEFT CARD (Sol Koyu İletişim Kartı)
                ───────────────────────────────────────────────────────────── */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-900"></span>
                      <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                        1. Сол Кара Карточка (Dark Support Box)
                      </h4>
                    </div>
                    <span className="text-[10px] font-bold text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200 uppercase">
                      {inquiryLangTab}
                    </span>
                  </div>

                  {/* Sol Üst Etiket */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Үстүнкү бейжик (Üst Etiket)
                    </label>
                    <input
                      type="text"
                      value={getInquiryField('left_badge')}
                      onChange={(e) => updateInquiryField('left_badge', e.target.value)}
                      placeholder="7/24 Seyahat Desteği"
                      className="w-full px-3.5 py-2 text-xs font-medium border border-slate-300 rounded-xl bg-white outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Sol Ana Başlık */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Негизги баш сөз (Ana Başlık)
                    </label>
                    <textarea
                      rows={2}
                      value={getInquiryField('left_title')}
                      onChange={(e) => updateInquiryField('left_title', e.target.value)}
                      placeholder="Bu gezilecek yerleri tek bir turda birleştirmek ister misiniz?"
                      className="w-full px-3.5 py-2 text-xs font-bold border border-slate-300 rounded-xl bg-white outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="text-[10px] text-slate-400">Жаңы сапка түшүрүү үчүн Enter басыңыз.</span>
                  </div>

                  {/* Sol Açıklama */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Кыскача түшүндүрмө (Açıklama Metni)
                    </label>
                    <textarea
                      rows={3}
                      value={getInquiryField('left_desc')}
                      onChange={(e) => updateInquiryField('left_desc', e.target.value)}
                      placeholder="Seyahat tasarımcılarımız bu öne çıkan yerlerden herhangi birini konforlu ulaşım ve yerel uzman rehberlerle kusursuz bir grup veya özel rotada birleştirebilir."
                      className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl bg-white outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* WhatsApp Bölümü */}
                  <div className="p-3.5 bg-emerald-50/70 border border-emerald-200/80 rounded-xl space-y-3">
                    <span className="text-[11px] font-extrabold text-emerald-900 uppercase tracking-wider block">
                      WhatsApp Бөлүгү
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-emerald-950 mb-1">
                          WhatsApp башы (Başlık)
                        </label>
                        <input
                          type="text"
                          value={getInquiryField('wa_title')}
                          onChange={(e) => updateInquiryField('wa_title', e.target.value)}
                          placeholder="Anında WhatsApp Yardımı"
                          className="w-full px-3 py-1.5 text-xs border border-emerald-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-emerald-950 mb-1">
                          Абал тексти (Durum Metni)
                        </label>
                        <input
                          type="text"
                          value={getInquiryField('wa_status')}
                          onChange={(e) => updateInquiryField('wa_status', e.target.value)}
                          placeholder="Şu an çevrimiçi"
                          className="w-full px-3 py-1.5 text-xs border border-emerald-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-emerald-950 mb-1">
                          Баскыч жазуусу (Buton Yazısı)
                        </label>
                        <input
                          type="text"
                          value={getInquiryField('wa_btn_text')}
                          onChange={(e) => updateInquiryField('wa_btn_text', e.target.value)}
                          placeholder="Şimdi Yazın"
                          className="w-full px-3 py-1.5 text-xs font-bold border border-emerald-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-emerald-950 mb-1">
                          WhatsApp Номери (Бардык тилде)
                        </label>
                        <input
                          type="text"
                          value={inquiryConfig.whatsapp || ''}
                          onChange={(e) => updateInquiryGeneral('whatsapp', e.target.value)}
                          placeholder="+996 700 123 456"
                          className="w-full px-3 py-1.5 text-xs font-bold border border-emerald-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Doğrudan İletişim */}
                  <div className="p-3.5 bg-slate-100/90 border border-slate-200 rounded-xl space-y-3">
                    <span className="text-[11px] font-extrabold text-slate-800 uppercase tracking-wider block">
                      Түз Байланыштар Бөлүгү
                    </span>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Бөлүм башы (Doğrudan İletişim Başlığı)
                      </label>
                      <input
                        type="text"
                        value={getInquiryField('direct_contacts_title')}
                        onChange={(e) => updateInquiryField('direct_contacts_title', e.target.value)}
                        placeholder="Doğrudan iletişim"
                        className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Телефон номери (Phone)
                        </label>
                        <input
                          type="text"
                          value={inquiryConfig.phone || ''}
                          onChange={(e) => updateInquiryGeneral('phone', e.target.value)}
                          placeholder="+996 700 123 456"
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Электрондук почта (Email)
                        </label>
                        <input
                          type="email"
                          value={inquiryConfig.email || ''}
                          onChange={(e) => updateInquiryGeneral('email', e.target.value)}
                          placeholder="info@elaman_travel_kg"
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Дарек / Жайгашкан жери (Adres / Konum)
                      </label>
                      <input
                        type="text"
                        value={getInquiryField('address')}
                        onChange={(e) => updateInquiryField('address', e.target.value)}
                        placeholder="Bişkek, Kırgızistan / Orta Asya"
                        className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>

                {/* ─────────────────────────────────────────────────────────────
                    RIGHT CARD (Sağ Beyaz Form Kartı)
                ───────────────────────────────────────────────────────────── */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                      <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                        2. Оң Жак Сурам Формасы (White Inquiry Form)
                      </h4>
                    </div>
                    <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 uppercase">
                      {inquiryLangTab}
                    </span>
                  </div>

                  {/* Form Üst Etiket */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Форма үстүнкү бейжиги (Form Üst Etiketi)
                    </label>
                    <input
                      type="text"
                      value={getInquiryField('form_badge')}
                      onChange={(e) => updateInquiryField('form_badge', e.target.value)}
                      placeholder="Hızlı Talep"
                      className="w-full px-3.5 py-2 text-xs font-medium border border-slate-300 rounded-xl bg-white outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Form Başlığı */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Форма аталышы (Form Başlığı)
                    </label>
                    <input
                      type="text"
                      value={getInquiryField('form_title')}
                      onChange={(e) => updateInquiryField('form_title', e.target.value)}
                      placeholder="Özel Rota Sorgusu"
                      className="w-full px-3.5 py-2 text-xs font-bold border border-slate-300 rounded-xl bg-white outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Form Açıklaması */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Форма түшүндүрмөсү (Form Açıklaması)
                    </label>
                    <textarea
                      rows={2}
                      value={getInquiryField('form_desc')}
                      onChange={(e) => updateInquiryField('form_desc', e.target.value)}
                      placeholder="Hangi yerleri görmeyi hayal ettiğinizi bize söyleyin. Sürüş süreleri ve fiyatlandırma ile optimize edilmiş bir rota programı hazırlayalım."
                      className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl bg-white outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Alan 1: Ad Soyad */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <span className="text-[11px] font-bold text-slate-700 block">
                      1-Талаа: Аты-жөнү (Ad Soyad)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-600 mb-1">
                          Талаа этикеткасы (Label)
                        </label>
                        <input
                          type="text"
                          value={getInquiryField('name_label')}
                          onChange={(e) => updateInquiryField('name_label', e.target.value)}
                          placeholder="Adınız Soyadınız"
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-600 mb-1">
                          Ичиндеги багыттоочу сөз (Placeholder)
                        </label>
                        <input
                          type="text"
                          value={getInquiryField('name_placeholder')}
                          onChange={(e) => updateInquiryField('name_placeholder', e.target.value)}
                          placeholder="Adınız Soyadınız"
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Alan 2: E-posta */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <span className="text-[11px] font-bold text-slate-700 block">
                      2-Талаа: Электрондук почта (Email)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-600 mb-1">
                          Талаа этикеткасы (Label)
                        </label>
                        <input
                          type="text"
                          value={getInquiryField('email_label')}
                          onChange={(e) => updateInquiryField('email_label', e.target.value)}
                          placeholder="E-posta Adresi"
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-600 mb-1">
                          Ичиндеги багыттоочу сөз (Placeholder)
                        </label>
                        <input
                          type="text"
                          value={getInquiryField('email_placeholder')}
                          onChange={(e) => updateInquiryField('email_placeholder', e.target.value)}
                          placeholder="you@example.com"
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Alan 3: Telefon / WhatsApp */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <span className="text-[11px] font-bold text-slate-700 block">
                      3-Талаа: Телефон / WhatsApp
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-600 mb-1">
                          Талаа этикеткасы (Label)
                        </label>
                        <input
                          type="text"
                          value={getInquiryField('phone_label')}
                          onChange={(e) => updateInquiryField('phone_label', e.target.value)}
                          placeholder="Telefon / WhatsApp"
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-600 mb-1">
                          Ичиндеги багыттоочу сөз (Placeholder)
                        </label>
                        <input
                          type="text"
                          value={getInquiryField('phone_placeholder')}
                          onChange={(e) => updateInquiryField('phone_placeholder', e.target.value)}
                          placeholder="+996 ..."
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Alan 4: Mesaj */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <span className="text-[11px] font-bold text-slate-700 block">
                      4-Талаа: Билдирүү (Mesaj)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-600 mb-1">
                          Талаа этикеткасы (Label)
                        </label>
                        <input
                          type="text"
                          value={getInquiryField('message_label')}
                          onChange={(e) => updateInquiryField('message_label', e.target.value)}
                          placeholder="Mesaj (isteğe bağlı)"
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-600 mb-1">
                          Ичиндеги багыттоочу сөз (Placeholder)
                        </label>
                        <input
                          type="text"
                          value={getInquiryField('message_placeholder')}
                          onChange={(e) => updateInquiryField('message_placeholder', e.target.value)}
                          placeholder="Planlarınızdan veya sorularınızdan bahsedin..."
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Gönder Butonu */}
                  <div className="pt-1">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Форма жөнөтүү баскычы (Gönder Butonunun Yazısı)
                    </label>
                    <input
                      type="text"
                      value={getInquiryField('submit_btn_text')}
                      onChange={(e) => updateInquiryField('submit_btn_text', e.target.value)}
                      placeholder="Gezilecek Yerler Talebini Gönder"
                      className="w-full px-3.5 py-2 text-xs font-extrabold text-slate-900 border border-slate-300 rounded-xl bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* ─────────────────────────────────────────────────────────────
                  CANLI GÖRSEL ÖNİZLEME (Public Web Sitedeki Birebir Tasarım)
              ───────────────────────────────────────────────────────────── */}
              <div className="mt-8 pt-6 border-t border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-800">
                      👀 Баракчадагы Реалдуу Көрүнүш Алдын Ала Көрүү (Canlı Önizleme)
                    </span>
                    <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full uppercase">
                      {inquiryLangTab} тилинде
                    </span>
                  </div>
                  <span className="text-xs text-slate-400">
                    Жогорудагы талааларды өзгөрткөн сайын автоматтык жаңыланат
                  </span>
                </div>

                <div className="rounded-3xl p-6 sm:p-8 bg-slate-100/90 border border-slate-300/80">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-5xl mx-auto">
                    {/* Left Dark Preview Box */}
                    <div className="lg:col-span-5 rounded-3xl p-6 sm:p-7 text-white flex flex-col justify-between" style={{ backgroundColor: '#0f172a' }}>
                      <div className="space-y-4">
                        <span className="inline-block px-3 py-1 rounded-full text-[11px] font-extrabold bg-white text-slate-900 shadow-sm">
                          {getInquiryField('left_badge') || '7/24 Seyahat Desteği'}
                        </span>
                        <h3 className="text-xl sm:text-2xl font-black tracking-tight leading-snug whitespace-pre-line text-white">
                          {getInquiryField('left_title') || 'Bu gezilecek yerleri tek bir turda birleştirmek ister misiniz?'}
                        </h3>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {getInquiryField('left_desc') || 'Seyahat tasarımcılarımız bu öne çıkan yerlerden herhangi birini konforlu ulaşım ve yerel uzman rehberlerle kusursuz bir grup veya özel rotada birleştirebilir.'}
                        </p>

                        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-3">
                          <div>
                            <h5 className="text-xs font-bold text-white">
                              {getInquiryField('wa_title') || 'Anında WhatsApp Yardımı'}
                            </h5>
                            <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1.5">
                              <span>{inquiryConfig.whatsapp || '+996 700 123 456'}</span>
                              <span>·</span>
                              <span className="text-emerald-400 font-medium">
                                {getInquiryField('wa_status') || 'Şu an çevrimiçi'}
                              </span>
                            </p>
                          </div>
                          <span className="px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-emerald-500 text-white shrink-0 shadow-sm">
                            {getInquiryField('wa_btn_text') || 'Şimdi Yazın'}
                          </span>
                        </div>
                      </div>

                      <div className="mt-6 pt-5 border-t border-white/10 space-y-2.5">
                        <h6 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          {getInquiryField('direct_contacts_title') || 'Doğrudan iletişim'}
                        </h6>
                        <div className="text-xs text-slate-200 flex items-center gap-2">
                          <Phone size={13} className="text-slate-400" />
                          <span>{inquiryConfig.phone || '+996 700 123 456'}</span>
                        </div>
                        <div className="text-xs text-slate-200 flex items-center gap-2">
                          <Mail size={13} className="text-slate-400" />
                          <span>{inquiryConfig.email || 'info@elaman_travel_kg'}</span>
                        </div>
                        <div className="text-xs text-slate-200 flex items-center gap-2">
                          <MapPin size={13} className="text-slate-400 shrink-0" />
                          <span>{getInquiryField('address') || 'Bişkek, Kırgızistan / Orta Asya'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right White Preview Box */}
                    <div className="lg:col-span-7 rounded-3xl p-6 sm:p-7 bg-white border border-slate-200 shadow-sm space-y-4">
                      <div>
                        <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 mb-2">
                          {getInquiryField('form_badge') || 'Hızlı Talep'}
                        </span>
                        <h3 className="text-lg sm:text-xl font-black text-slate-900">
                          {getInquiryField('form_title') || 'Özel Rota Sorgusu'}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                          {getInquiryField('form_desc') || 'Hangi yerleri görmeyi hayal ettiğinizi bize söyleyin. Sürüş süreleri ve fiyatlandırma ile optimize edilmiş bir rota programı hazırlayalım.'}
                        </p>
                      </div>

                      <div className="space-y-3 pt-2">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            {getInquiryField('name_label') || 'Adınız Soyadınız'} <span className="text-rose-500">*</span>
                          </label>
                          <div className="px-3.5 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 text-slate-400">
                            {getInquiryField('name_placeholder') || 'Adınız Soyadınız'}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              {getInquiryField('email_label') || 'E-posta Adresi'} <span className="text-rose-500">*</span>
                            </label>
                            <div className="px-3.5 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 text-slate-400 truncate">
                              {getInquiryField('email_placeholder') || 'you@example.com'}
                            </div>
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              {getInquiryField('phone_label') || 'Telefon / WhatsApp'} <span className="text-rose-500">*</span>
                            </label>
                            <div className="px-3.5 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 text-slate-400">
                              {getInquiryField('phone_placeholder') || '+996 ...'}
                            </div>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            {getInquiryField('message_label') || 'Mesaj (isteğe bağlı)'}
                          </label>
                          <div className="px-3.5 py-3 text-xs border border-slate-200 rounded-xl bg-slate-50 text-slate-400">
                            {getInquiryField('message_placeholder') || 'Planlarınızdan veya sorularınızdan bahsedin...'}
                          </div>
                        </div>

                        <div className="pt-2">
                          <button
                            type="button"
                            disabled
                            className="w-full py-3 px-6 rounded-2xl text-xs font-black text-white shadow-md text-center"
                            style={{ backgroundColor: '#0f172a' }}
                          >
                            {getInquiryField('submit_btn_text') || 'Gezilecek Yerler Talebini Gönder'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Bottom Sticky Action Bar */}
        <div className="sticky bottom-4 z-20 flex items-center justify-between p-4 rounded-3xl bg-gray-950 text-white shadow-xl">
          <div className="text-xs font-medium pl-2 text-gray-300 hidden sm:block">
            Керектүү өзгөртүүлөрдү киргизип бүткөндөн кийин сактаңыз
          </div>
          <button
            type="submit"
            disabled={saving || loading}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs py-3 px-8 rounded-full transition shadow-md disabled:opacity-60"
          >
            <Save size={15} />
            {saving ? 'Сакталууда...' : 'Бардыгын сактоо'}
          </button>
        </div>
      </form>
    </div>
  )
}
