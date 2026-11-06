import { createContext, useContext, useState, useEffect, useRef } from 'react'

export const ADMIN_LANGUAGES = [
  { code: 'ky', label: 'Кыргызча', short: 'KG', flag: '🇰🇬' },
  { code: 'ru', label: 'Русский', short: 'RU', flag: '🇷🇺' },
  { code: 'tr', label: 'Türkçe', short: 'TR', flag: '🇹🇷' },
]

export const ADMIN_DICTIONARY = {
  ky: {
    // Top Bar & Common Layout
    nav_dashboard: 'Башкы панель',
    nav_all_tours: 'Бардык турлар',
    nav_group_tours: '👥 Group Tours (Топтук)',
    nav_private_tours: '👤 Private Tours (Жеке)',
    nav_dream_tours: '✨ Dream Tour (Конструктор)',
    nav_discounts: '🔥 Скидкадагы турлар',
    nav_route_details: 'Маршрут жана деталдар',
    nav_dates: 'Чыгуу даталары',
    nav_bookings: 'Брондоолор',
    nav_messages: 'Сурамдар & Билдирүүлөр',
    nav_reviews: 'Сын-пикирлер',
    nav_team: 'Гиддер жана команда',
    nav_attractions: '🏞️ Attractions (Көрүнүктүү жерлер)',
    nav_destinations: '🌍 Destinations (Багыттар)',
    nav_settings: 'Сайт контенти & Жөндөөлөр',
    nav_admin_menu: 'Башкаруу менюсу',
    nav_view_site: 'Сайтка өтүү',
    nav_view_site_live: 'Сайтты көрүү (Live)',
    nav_admin_panel: 'Башкаруу панели',
    nav_online: 'Онлайн',
    nav_logout: 'Чыгуу',
    nav_admin_badge: 'Admin',

    // Dashboard
    dash_portal_badge: 'Elaman Travel Башкаруу Борбору',
    dash_welcome: 'Кош келдиңиз',
    dash_welcome_sub: 'Бул жерден сиз турларды, даталарды, маршруттарды, кардарлардын брондоолорун жана команданы оңой башкара аласыз.',
    dash_add_tour: 'Жаңы тур кошуу',
    dash_view_site: 'Сайтты көрүү',
    dash_key_metrics: 'Негизги көрсөткүчтөр',
    dash_refresh: 'Жаңылоо',
    dash_total_tours: 'Жалпы турлар',
    dash_active_tours_hint: 'Базадагы жигердүү турлар',
    dash_all_bookings: 'Бардык брондоолор',
    dash_clients_requests_hint: 'Кардарлардан түшкөн өтүнүчтөр',
    dash_pending_requests: 'Күтүүдөгү сурамдар',
    dash_pending_hint: 'Кароону талап кылган брондор',
    dash_sections: 'Башкаруу бөлүмдөрү',
    dash_sections_sub: 'Төмөнкү бөлүмдөрдүн бирин тандап, маалыматтарды өзгөртө аласыз',

    // Dashboard Cards
    dash_manage_tours: 'Турларды башкаруу',
    dash_manage_tours_desc: 'Жаңы тур кошуу, негизги бааларын, сүрөттөрүн жана активдүүлүгүн өзгөртүү.',
    dash_manage_routes: 'Маршрут & Деталдар',
    dash_manage_routes_desc: 'Турлардын күн боюнча программасын, камтылган кызматтарын жана галереясын толуктоо.',
    dash_manage_dates: 'Чыгуу даталары & График',
    dash_manage_dates_desc: 'Турлардын календарлык даталарын, баа сезондорун жана бош орундарды көзөмөлдөө.',
    dash_manage_bookings: 'Брондоолор тизмеси',
    dash_manage_bookings_desc: 'Келген буйрутмалардын статусун (Ырасталган / Күтүүдө) өзгөртүү жана кардар маалыматы.',
    dash_manage_inquiries: 'Сурамдар & Билдирүүлөр',
    dash_manage_inquiries_desc: 'Жеке турларга (Private Tours) жана форма аркылуу жөнөтүлгөн суроо-талаптар.',
    dash_manage_analytics: 'Аналитика & Графиктер',
    dash_manage_analytics_desc: 'Финансылык отчеттор, айлык киреше графиги, популярдуу турлар жана Excelге экспорттоо.',
    dash_manage_reviews: 'Сын-пикирлерди башкаруу',
    dash_manage_reviews_desc: 'Кардарлардын сайттагы пикирлерин, баалоолорун кошуу, текшерүү жана өчүрүү.',
    dash_manage_team: 'Гиддер жана Команда',
    dash_manage_team_desc: 'Сайттагы команда мүчөлөрүн, гиддердин тажрыйбасын жана профилдерин жаңыртуу.',
    dash_manage_settings: 'Сайттын жөндөөлөрү',
    dash_manage_settings_desc: 'Компаниянын телефон, WhatsApp, Email, дареги жана социалдык тармак шилтемелери.',
    dash_manage_attractions: 'Көрүнүктүү жерлер (Attractions)',
    dash_manage_attractions_desc: 'Сайттагы кооз жерлер, сүрөт галереялары жана 4 тилдеги баяндамалары.',
    dash_manage_destinations: 'Багыттар (Destinations)',
    dash_manage_destinations_desc: 'Кыргызстан, Өзбекстан, Казакстан жана Түркия хабдарынын карталары.',

    // Common Buttons & Labels
    btn_save: 'Сактоо',
    btn_saving: 'Сакталууда...',
    btn_cancel: 'Жокко чыгаруу',
    btn_delete: 'Өчүрүү',
    btn_edit: 'Оңдоо',
    btn_add: 'Кошуу',
    btn_close: 'Жабуу',
    btn_search: 'Издөө...',
    btn_filter: 'Чыпка',
    btn_all: 'Баары',
    btn_status: 'Статусу',
    btn_actions: 'Аракеттер',
    btn_export: 'Excelге экспорттоо',
    btn_refresh: 'Жаңылоо',
    btn_view: 'Көрүү',
    btn_back: 'Артка',
    btn_view_site: 'Сайттан көрүү',
    btn_add_attraction: 'Жаңы жер кошуу',
    btn_add_tour: 'Жаңы тур кошуу',
    btn_add_date: 'Жаңы дата кошуу',
    btn_add_review: 'Жаңы пикир кошуу',
    btn_add_member: 'Жаңы гид кошуу',
    btn_clear: 'Тазалоо',
    btn_confirm_delete: 'Ооба, өчүрүү',

    // Status Badges
    status_active: 'Жигердүү',
    status_inactive: 'Жигерсиз',
    status_pending: 'Күтүүдө',
    status_confirmed: 'Ырасталган',
    status_cancelled: 'Жокко чыгарылган',
    status_completed: 'Аяктаган',
    status_published: 'Жарыяланган',
    status_draft: 'Черновик',

    // Attractions Page
    attractions_badge: 'Landmarks & Landscapes CRM',
    attractions_title: '🏔️ Көрүнүктүү жерлер (Attractions)',
    attractions_sub: 'Сайттагы туристтик жерлерди, сүрөт галереяларын жана 4 тилдеги (KY, EN, RU, TR) сүрөттөмөлөрүн башкаруу',
    search_attractions: 'Аталышы, аймагы же категория боюнча издөө...',
    filter_all_countries: '🌍 Бардык өлкөлөр',
    filter_all_categories: '🏷️ Бардык категориялар',
    filter_all_statuses: 'Бардык статустар',
    filter_published: '🟢 Жарыялангандар',
    filter_draft: '⚪ Черновиктер',
    order_label: 'Ирети',
    photos_count: 'фото',
    no_photo: 'Сүрөт жок',
    loading_attractions: 'Көрүнүктүү жерлер жүктөлүүдө...',
    not_found_attraction: 'Көрүнүктүү жер табылган жок',
    not_found_hint: 'Издөө талаптарына дал келген эч нерсе жок же азырынча кошула элек.',
    btn_add_first_attraction: 'Биринчи жерди кошуу',
    delete_confirm_title: 'Көрүнүктүү жерди өчүрүүнү каалайсызбы?',
    delete_confirm_desc: 'Бул жазуу сайттан жана маалыматтар базасынан толугу менен өчүрүлөт. Бул аракетти артка кайтарууга болбойт.',
    modal_edit_attraction: '✏️ Көрүнүктүү жерди түзөтүү',
    modal_add_attraction: '✨ Жаңы көрүнүктүү жер кошуу',
    modal_lang_hint: 'Маалыматтарды алгач Кыргызча киргизип, автоматтык түрдө 4 тилге которсоңуз болот',

    // Tours & Dates
    tours_badge: 'Турлар бөлүмү',
    tours_title: 'Бардык турлар',
    tours_all: 'Бардык турлар',
    tours_group: '👥 Group Tours (Топтук турлар)',
    tours_private: '👤 Private Tours (Жеке турлар)',
    tours_discounted: '🔥 Скидкадагы турлар',
    tours_main: 'Негизги турлар',
    tours_section: 'Турлар бөлүмү',
    tours_sub: 'Сайттагы турларды кошуу, оңдоо, даталарын жана бааларын башкаруу',
    tours_loading: 'Турлар жүктөлүүдө...',
    tours_empty: 'Азырынча тур жок.',
    tours_empty_discounted: 'Азырынча скидкадагы тур жок.',
    tours_empty_private: 'Азырынча жеке (Private) тур жок.',
    tours_empty_group: 'Азырынча топтогу (Group) тур жок.',
    tours_add_first_discount: 'Биринчи турду скидкага коюу',
    tours_banner_title: 'Discounted Group Tours (Атайын сунуштар)',
    tours_banner_desc: 'Бул бөлүмдөгү бардык турлар башкы беттин (index.html) «Discounted Group Tours» блогунда жеңилдик бейджиги жана эски/жаңы баасы менен сайттын конокторуна көрсөтүлөт.',
    tours_banner_btn: 'Турду скидкага кошуу',
    th_tour_title_cat: 'Турдун аталышы & Категориясы',
    th_duration: 'Мөөнөтү',
    th_price: 'Баасы',
    th_discount: 'Скидка (Жеңилдик)',
    th_status: 'Статусу',
    th_actions: 'Аракеттер',
    th_dates_btn: 'Даталар',
    th_apply_discount: 'Скидка коюу',
    label_savings: 'Үнөмдөө',
    unit_days: 'күн',
    unit_day: 'күн',
    tag_group: '👥 Group',
    tag_private: '👤 Private',
    tag_hit_top1: '🏆 Топ #1 Хит сатуу',
    tag_top_sales: '🔥 Топ',
    modal_discount_title: 'Турду скидкага коюу',
    modal_discount_toggle: 'Скидканы активдештирүү',
    modal_discount_percent: 'Скидка пайызы (%)',
    modal_original_price: 'Баштапкы баасы',
    modal_discounted_price: 'Скидка менен акыркы баасы',
    modal_save_discount: 'Скидканы сактоо',
    modal_remove_discount: 'Скидканы алып салуу',
    btn_edit_tour: 'Турду оңдоо',
    btn_new_tour: 'Жаңы тур түзүү',
    modal_edit_tour: '✏️ Турду түзөтүү',
    modal_new_tour: '✨ Жаңы тур түзүү',
    form_tour_title: 'Турдун аталышы',
    form_tour_title_ph: 'Мисалы: Ысык-Көл жана Сон-Көл туру',
    form_slug: 'Slug (URL дареги)',
    form_tour_category: 'Турдун тиби / Категориясы',
    cat_group_tour: '👥 Group Tour (Топтогу тур — туруктуу чыгуу даталары)',
    cat_private_tour: '👤 Private Tour (Жеке тур — 100% индивидуалдуу)',
    cat_cultural: '🏛️ Cultural (Маданий саякат)',
    cat_adventure: '🧗 Adventure (Тоо / Укмуштуу окуялуу)',
    cat_nature: '🌿 Nature (Жаратылыш / Көлдөр)',
    cat_historical: '🏰 Historical (Тарыхый / Жибек Жолу)',
    form_tour_country: 'Өлкө / Багыты',
    country_kyrgyzstan: '🇰🇬 Кыргызстан (Kyrgyzstan)',
    country_uzbekistan: '🇺🇿 Өзбекстан (Uzbekistan)',
    country_kazakhstan: '🇰🇿 Казакстан (Kazakhstan)',
    country_tajikistan: '🇹🇯 Тажикстан (Tajikistan)',
    country_turkey: '🇹🇷 Түркия (Turkey)',
    country_central_asia: '🌐 Борбордук Азия (Central Asia)',
    form_tour_desc: 'Турдун сүрөттөлүшү (Маалыматы)',
    form_i18n_box_title: '4 тилдеги котормосу (KG · RU · EN · TR)',
    form_i18n_box_desc: 'Жогоруга бир эле тилде жазып, «✨ 4 тилге авто-которуу» баскычын басыңыз. Кааласаңыз ар бир тилдеги текстти табдардан текшерип, кол менен оңдоп сактай аласыз.',
    form_i18n_auto_btn: '✨ 4 тилге авто-которуу',
    form_i18n_translating: 'Которулууда...',
    form_i18n_title_prefix: 'Турдун аталышы —',
    form_i18n_desc_prefix: 'Турдун сүрөттөлүшү —',
    form_i18n_input_ph_title: 'Авто-которулат же өзүңүз жазыңыз...',
    form_i18n_input_ph_desc: 'Авто-которулат же өзүңүз жазыңыз...',
    form_tour_duration: 'Мөөнөтү (күн)',
    form_tour_price: 'Баасы',
    form_tour_currency: 'Валюта',
    form_departures_title: 'Турдун чыгуу даталары',
    form_departures_sub: 'Кардар брондоодо тандай ала турган чыгуу жана аяктоо даталарын кошуңуз.',
    form_departures_add_btn: 'Дата кошуу',
    form_departures_loading: 'Даталар жүктөлүүдө...',
    form_departures_start: 'Башталуу датасы',
    form_departures_end: 'Аяктоо датасы',
    form_departures_active: 'Активдүү',
    form_departures_empty: 'Азырынча дата кошула элек.',
    form_discount_banner: 'Бул турду жеңилдетилген турлар (Discounted Group Tours) бөлүмүндө жарыялоо',
    form_discount_percent: 'Жеңилдик пайызы (%)',
    form_discounted_price_label: 'Жеңилдетилген баасы:',
    form_active_publish: 'Тур сайтта активдүү жарыялансын',
    form_save_changes: 'Өзгөртүүлөрдү сактоо',
    form_add_tour: 'Турду кошуу',
    form_cancel: 'Жокко чыгаруу',
    form_saving: 'Сакталууда...',

    // Dates Page
    dates_badge: 'Календардык график',
    dates_title: 'Группалык турлардын чыгуу даталары',
    dates_sub: 'Сайттын кардарлары брондоо жасоодо тандай турган расмий чыгуу жана аяктоо даталары',
    dates_add_date: 'Жаңы чыгуу күнүн кошуу',
    dates_filter_all: 'Бардык даталар',
    dates_filter_upcoming: 'Алдыдагы даталар',
    dates_filter_past: 'Өткөн даталар',
    dates_th_tour: 'Турдун аталышы',
    dates_th_start: 'Башталуу күнү',
    dates_th_end: 'Аяктоо күнү',
    dates_th_seats: 'Орундар',
    dates_th_price: 'Баасы',
    dates_th_status: 'Статусу',
    dates_th_actions: 'Аракеттер',
    dates_seats_left: 'орун калды',
    dates_guaranteed: 'Кепилденген',
    dates_select_tour: 'Турду тандаңыз',

    // Details & Itinerary
    details_badge: 'Маршрут жана деталдар CRM',
    details_title: 'Турдун программасы жана маршруту',
    details_sub: 'Күндөр боюнча деталдуу план, камтылган кызматтар жана галерея',
    details_select_tour: 'Турду тандаңыз',
    details_select_tour_label: 'Турду тандоо',
    details_select_tour_ph: 'Турду тандаңыз...',
    btn_refresh_data: 'Маалыматтарды жаңылоо',
    details_basic_info: 'Негизги маалыматтар',
    details_manage_countries: 'Өлкө кошуу / өчүрүү',
    details_select_country_ph: 'Өлкөнү тандаңыз...',
    details_group_size: 'Топтун өлчөмү',
    details_difficulty: 'Татаалдык деңгээли',
    details_season: 'Сезон',
    details_hero_image: 'Башкы чоң сүрөт (Hero Banner)',
    details_overview_image: 'Жалпы көрүнүш сүрөтү (Overview)',
    details_overview_description: 'Жалпы сыпаттама',
    details_daily_programme: 'Күндөлүк программа',
    details_day_title: 'Күндүн аталышы',
    details_day_desc: 'Сүрөттөлүшү',
    details_day_hotel: 'Түнөөчү жер / Мейманкана',
    details_map_locations: 'Маршруттагы локациялар жана Карта (A ➔ B навигациясы)',
    details_inclusions_title: 'Турдун баасына камтылган кызматтар (Inclusions)',
    details_exclusions_title: 'Камтылбаган кызматтар (Exclusions)',
    details_extra_services: 'Кошумча кызматтар (Extra Services)',
    details_i18n_box_title: '🌐 4 тилдеги котормосу (KG · RU · EN · TR) — Авто-котормо + Кол менен текшерүү',
    details_i18n_auto_title: 'Бардык деталдарды 4 тилге автоматтык которуу жана текшерүү',
    details_i18n_auto_desc: 'Жогорудагы талааларды 1 эле тилде толтуруп, «✨ 4 тилге авто-которуу» баскычын басыңыз. Туризм сөздүгү (Ысык-Көл, Соң-Көл, Сары-Челек ж.б.) катасыз которот, ал эми сиз ар бир тилди текшерип оңдой аласыз.',
    details_save_all_btn: 'Деталдарды сактоо',
    label_original: 'Түпнуска:',
    label_translation: 'котормосу...',
    details_hide_translations_btn: 'Котормолор тизмесин жашыруу ▲',
    details_show_translations_btn: 'Котормолорду көрүү жана оңдоо',
    label_texts_count: 'текст',
    details_i18n_empty_hint: 'Бул тур үчүн азырынча тексттер жазыла элек. Жогорудагы сыпаттама, күндөр же локацияларды толтуруңуз.',
    field_tour: 'Тур',
    details_day_prefix: 'Программанын',
    details_day_suffix: 'күнү',
    details_day_number: 'Күндүн номери',
    details_day_altitude: 'Бийиктик (м)',
    details_day_walking: 'Жөө басуу аралыгы (км)',
    details_day_vehicle: 'Унаа менен жол (км)',
    details_day_photos: 'Күндүн сүрөттөрү',
    btn_add_item: 'Пункт кошуу',
    label_emoji: 'Эмодзи',
    label_service_title: 'Кызматтын аталышы',
    label_service_price: 'Баасы',
    label_service_active: 'Кызмат активдүү',
    label_service_desc: 'Сыпаттамасы',
    btn_add_service: 'Кошумча кызмат кошуу',
    details_countries_modal_title: 'Өлкөлөрдү башкаруу',
    details_countries_modal_sub: 'Турлар үчүн өлкөлөрдүн тизмеси. Бул жерден жаңы өлкө кошуп же каалабаган өлкөнү өчүрө аласыз:',
    btn_add: 'Кошуу',
    btn_done: 'Даяр',
    details_itinerary_tab: 'Күндөр программасы (Itinerary)',
    details_included_tab: 'Камтылган / Камтылбаган',
    details_gallery_tab: 'Сүрөт галереясы',
    details_map_tab: 'Интерактивдүү карта & Маршрут',
    details_save_all: 'Өзгөртүүлөрдү сактоо',
    details_day: 'Күн',
    details_add_day: 'Жаңы күн кошуу',

    // Reviews
    reviews_badge: 'Кардарлардын сын-пикирлери',
    reviews_title: 'Сын-пикирлерди башкаруу',
    reviews_sub: 'Сайттагы кардарлардын пикирлери жана баалоолору',
    reviews_add_btn: 'Жаңы пикир кошуу',
    reviews_filter_all: 'Бардык пикирлер',
    reviews_filter_approved: 'Жарыялангандар',
    reviews_filter_pending: 'Күтүүдөгүлөр',

    // Team
    team_badge: 'Команда жана гиддер',
    team_title: 'Гиддер жана команданы башкаруу',
    team_sub: 'Сайттагы гиддердин профилдери, тажрыйбасы жана тилдери',
    team_add_btn: 'Жаңы мүчө кошуу',

    // Destinations
    dest_badge: 'Багыттар & Хабдар',
    dest_title: 'Багыттар (Destinations)',
    dest_sub: 'Кыргызстан, Өзбекстан, Казакстан, Түркия хабдарын башкаруу',
    dest_add_btn: 'Жаңы багыт кошуу',

    // Dream Tour
    dream_badge: 'Конструктор сурамдары',
    dream_title: 'Кыялдагы тур (Dream Tour) билдирүүлөрү',
    dream_sub: 'Кардарлардын өздөрү түзгөн жекече саякат сурамдары',

    // Settings
    settings_badge: 'Сайт контенти & Байланыштар',
    settings_title: 'Сайт жөндөөлөрү',
    settings_sub: 'Логотип, байланыш номерлери, социалдык тармактар жана SEO',
    settings_save_btn: 'Жөндөөлөрдү сактоо',
    settings_tab_general: 'Негизги жөндөөлөр',
    settings_tab_contacts: 'Байланыштар & WhatsApp',
    settings_tab_social: 'Социалдык тармактар',
    settings_tab_seo: 'SEO & Метатегдер',

    // CRM & Bookings
    bookings_crm_center: 'CRM & Брондоо борбору',
    bookings_orders_title: 'Кардарлардын буйрутмалары',
    bookings_orders_sub: 'Сайттан түшкөн бардык тур брондоолору, CRM статустары жана кардарлар менен байланыш',
    bookings_export_xlsx: 'Excel ге жүктөө (.xlsx)',
    bookings_search_placeholder: 'Кардардын аты, телефон же тур боюнча издөө...',
    bookings_all: 'Бардык буйрутмалар',
    search_found: 'Табылды',
    items_orders: 'буйрутма',
    items_inquiries: 'сурам',
    messages_client_title: 'Кардарлардын сурамдары',
    messages_client_sub: 'Сайттагы байланыш, кыялдагы тур (Dream Tour) жана суроолордон түшкөн кайрылуулар',
    messages_all: 'Бардык сурамдар',
    messages_search_placeholder: 'Аты, телефону, email же текст боюнча издөө...',
    crm_status_closed: 'Жабылды / Жокко',
    crm_status_pending: 'Жаңы (карала элек)',
    crm_status_contacted: 'Байланышылды (сүйлөшүү жүрүп жатат)',
    crm_status_confirmed: 'Ырасталды / Төлөндү',
    crm_status_cancelled: 'Жокко чыгарылды',

    // Login Page
    login_portal: 'Admin Portal',
    login_welcome: 'Администратор башкаруу панелине кош келиңиз',
    login_username: 'Колдонуучунун аты (Username)',
    login_password: 'Сырсөз (Password)',
    login_btn: 'Кирүү',
    login_checking: 'Текшерилүүдө...',
    login_view_site: '← Сайтты көрүү',
    login_secure: 'Коопсуз кирүү',
    login_copyright: 'Elaman Travel · Бардык укуктар корголгон © 2026',
  },

  ru: {
    // Top Bar & Common Layout
    nav_dashboard: 'Панель управления',
    nav_all_tours: 'Все туры',
    nav_group_tours: '👥 Групповые туры (Group)',
    nav_private_tours: '👤 Индивидуальные туры (Private)',
    nav_dream_tours: '✨ Тур мечты (Конструктор)',
    nav_discounts: '🔥 Туры со скидкой',
    nav_route_details: 'Маршруты и детали',
    nav_dates: 'Даты выездов',
    nav_bookings: 'Бронирования',
    nav_messages: 'Заявки и сообщения',
    nav_reviews: 'Отзывы',
    nav_team: 'Гиды и команда',
    nav_attractions: '🏞️ Достопримечательности',
    nav_destinations: '🌍 Направления (Destinations)',
    nav_settings: 'Контент сайта и настройки',
    nav_admin_menu: 'Меню управления',
    nav_view_site: 'Перейти на сайт',
    nav_view_site_live: 'Открыть сайт (Live)',
    nav_admin_panel: 'Панель управления',
    nav_online: 'В сети',
    nav_logout: 'Выйти',
    nav_admin_badge: 'Админ',

    // Dashboard
    dash_portal_badge: 'Центр управления Elaman Travel',
    dash_welcome: 'Добро пожаловать',
    dash_welcome_sub: 'Здесь вы можете легко управлять турами, датами, маршрутами, бронированиями клиентов и командой.',
    dash_add_tour: 'Добавить тур',
    dash_view_site: 'Посмотреть сайт',
    dash_key_metrics: 'Основные показатели',
    dash_refresh: 'Обновить',
    dash_total_tours: 'Всего туров',
    dash_active_tours_hint: 'Активные туры в базе',
    dash_all_bookings: 'Все бронирования',
    dash_clients_requests_hint: 'Заявки, поступившие от клиентов',
    dash_pending_requests: 'Заявки в ожидании',
    dash_pending_hint: 'Бронирования, требующие обработки',
    dash_sections: 'Разделы управления',
    dash_sections_sub: 'Выберите один из разделов ниже для управления данными',

    // Dashboard Cards
    dash_manage_tours: 'Управление турами',
    dash_manage_tours_desc: 'Добавление новых туров, настройка цен, фотографий и активности.',
    dash_manage_routes: 'Маршруты & Детали',
    dash_manage_routes_desc: 'Программа туров по дням, включенные услуги и галерея фото.',
    dash_manage_dates: 'Даты выездов & График',
    dash_manage_dates_desc: 'Календарь выездов, сезонные цены и контроль свободных мест.',
    dash_manage_bookings: 'Список бронирований',
    dash_manage_bookings_desc: 'Изменение статуса заказов (Подтвержден / В ожидании) и контакты туристов.',
    dash_manage_inquiries: 'Заявки & Сообщения',
    dash_manage_inquiries_desc: 'Запросы на индивидуальные туры (Private Tours) и сообщения с сайта.',
    dash_manage_analytics: 'Аналитика & Графики',
    dash_manage_analytics_desc: 'Финансовые отчеты, график помесячной выручки и экспорт в Excel.',
    dash_manage_reviews: 'Управление отзывами',
    dash_manage_reviews_desc: 'Добавление, проверка, публикация и удаление отзывов туристов.',
    dash_manage_team: 'Гиды и Команда',
    dash_manage_team_desc: 'Члены команды на сайте, гиды, водители, опыт и знание языков.',
    dash_manage_settings: 'Настройки сайта',
    dash_manage_settings_desc: 'Телефон, WhatsApp, Email, адрес компании и ссылки на соцсети.',
    dash_manage_attractions: 'Достопримечательности (Attractions)',
    dash_manage_attractions_desc: 'Туристические локации, фотогалереи и описания на 4 языках.',
    dash_manage_destinations: 'Направления (Destinations)',
    dash_manage_destinations_desc: 'Хабы и карты регионов Кыргызстана, Узбекистана, Казахстана и Турции.',

    // Common Buttons & Labels
    btn_save: 'Сохранить',
    btn_saving: 'Сохранение...',
    btn_cancel: 'Отмена',
    btn_delete: 'Удалить',
    btn_edit: 'Редактировать',
    btn_add: 'Добавить',
    btn_close: 'Закрыть',
    btn_search: 'Поиск...',
    btn_filter: 'Фильтр',
    btn_all: 'Все',
    btn_status: 'Статус',
    btn_actions: 'Действия',
    btn_export: 'Экспорт в Excel',
    btn_refresh: 'Обновить',
    btn_view: 'Просмотр',
    btn_back: 'Назад',
    btn_view_site: 'Сайттан көрүү',
    btn_view_site: 'Посмотреть на сайте',
    btn_add_attraction: 'Добавить место',
    btn_add_tour: 'Добавить новый тур',
    btn_add_date: 'Добавить дату',
    btn_add_review: 'Добавить отзыв',
    btn_add_member: 'Добавить гида',
    btn_clear: 'Очистить',
    btn_confirm_delete: 'Да, удалить',

    // Status Badges
    status_active: 'Активный',
    status_inactive: 'Неактивный',
    status_pending: 'В ожидании',
    status_confirmed: 'Подтвержден',
    status_cancelled: 'Отменен',
    status_completed: 'Завершен',
    status_published: 'Опубликован',
    status_draft: 'Черновик',

    // Attractions Page
    attractions_badge: 'CRM Достопримечательностей и Локаций',
    attractions_title: '🏔️ Достопримечательности (Attractions)',
    attractions_sub: 'Управление туристическими локациями, фотогалереями и описаниями на 4 языках (KY, EN, RU, TR)',
    search_attractions: 'Поиск по названию, региону или категории...',
    filter_all_countries: '🌍 Все страны',
    filter_all_categories: '🏷️ Все категории',
    filter_all_statuses: 'Все статусы',
    filter_published: '🟢 Опубликованные',
    filter_draft: '⚪ Черновики',
    order_label: 'Порядок',
    photos_count: 'фото',
    no_photo: 'Нет фото',
    loading_attractions: 'Загрузка достопримечательностей...',
    not_found_attraction: 'Достопримечательности не найдены',
    not_found_hint: 'Ничего не найдено по критериям поиска или пока не добавлено ни одной записи.',
    btn_add_first_attraction: 'Добавить первое место',
    delete_confirm_title: 'Вы уверены, что хотите удалить эту достопримечательность?',
    delete_confirm_desc: 'Эта запись будет полностью удалена с сайта и из базы данных. Это действие нельзя отменить.',
    modal_edit_attraction: '✏️ Редактировать достопримечательность',
    modal_add_attraction: '✨ Добавить новую достопримечательность',
    modal_lang_hint: 'Сначала заполните данные на кыргызском, затем можно перевести на 4 языка автоматически',

    // Tours & Dates
    tours_badge: 'Раздел туров',
    tours_title: 'Все туры',
    tours_all: 'Все туры',
    tours_group: '👥 Групповые туры (Group)',
    tours_private: '👤 Индивидуальные туры (Private)',
    tours_discounted: '🔥 Туры со скидкой',
    tours_main: 'Основные туры',
    tours_section: 'Раздел туров',
    tours_sub: 'Управление турами, датами и ценами на сайте',
    tours_loading: 'Туры загружаются...',
    tours_empty: 'Пока нет туров.',
    tours_empty_discounted: 'Пока нет туров со скидкой.',
    tours_empty_private: 'Пока нет индивидуальных туров.',
    tours_empty_group: 'Пока нет групповых туров.',
    tours_add_first_discount: 'Добавить первый тур со скидкой',
    tours_banner_title: 'Discounted Group Tours (Специальные предложения)',
    tours_banner_desc: 'Все туры в этом разделе отображаются на главной странице сайта (index.html) в блоке «Discounted Group Tours» со скидочным бейджем и старой/новой ценой.',
    tours_banner_btn: 'Добавить тур со скидкой',
    th_tour_title_cat: 'Название тура & Категория',
    th_duration: 'Длительность',
    th_price: 'Цена',
    th_discount: 'Скидка',
    th_status: 'Статус',
    th_actions: 'Действия',
    th_dates_btn: 'Даты',
    th_apply_discount: 'Сделать скидку',
    label_savings: 'Экономия',
    unit_days: 'дн.',
    unit_day: 'день',
    tag_group: '👥 Group',
    tag_private: '👤 Private',
    tag_hit_top1: '🏆 Топ #1 Хит продаж',
    tag_top_sales: '🔥 Топ',
    modal_discount_title: 'Настройка скидки на тур',
    modal_discount_toggle: 'Активировать скидку',
    modal_discount_percent: 'Процент скидки (%)',
    modal_original_price: 'Исходная цена',
    modal_discounted_price: 'Итоговая цена со скидкой',
    modal_save_discount: 'Сохранить скидку',
    modal_remove_discount: 'Убрать скидку',
    btn_edit_tour: 'Редактировать тур',
    btn_new_tour: 'Создать новый тур',
    modal_edit_tour: '✏️ Редактировать тур',
    modal_new_tour: '✨ Создать новый тур',
    form_tour_title: 'Название тура',
    form_tour_title_ph: 'Например: Тур на Иссык-Куль и Сон-Куль',
    form_slug: 'Slug (URL адрес)',
    form_tour_category: 'Тип тура / Категория',
    cat_group_tour: '👥 Group Tour (Групповой тур — фиксированные даты)',
    cat_private_tour: '👤 Private Tour (Индивидуальный тур — 100% персональный)',
    cat_cultural: '🏛️ Cultural (Культурный тур)',
    cat_adventure: '🧗 Adventure (Приключенческий / Горный)',
    cat_nature: '🌿 Nature (Природа / Озёра)',
    cat_historical: '🏰 Historical (Исторический / Шелковый Путь)',
    form_tour_country: 'Страна / Направление',
    country_kyrgyzstan: '🇰🇬 Кыргызстан (Kyrgyzstan)',
    country_uzbekistan: '🇺🇿 Узбекистан (Uzbekistan)',
    country_kazakhstan: '🇰🇿 Казахстан (Kazakhstan)',
    country_tajikistan: '🇹🇯 Таджикистан (Tajikistan)',
    country_turkey: '🇹🇷 Турция (Turkey)',
    country_central_asia: '🌐 Центральная Азия (Central Asia)',
    form_tour_desc: 'Описание тура (Информация)',
    form_i18n_box_title: 'Перевод на 4 языка (KG · RU · EN · TR)',
    form_i18n_box_desc: 'Заполните поля выше на любом языке и нажмите кнопку «✨ Автоперевод на 4 языка». При необходимости проверьте и отредактируйте тексты на каждой вкладке вручную.',
    form_i18n_auto_btn: '✨ Автоперевод на 4 языка',
    form_i18n_translating: 'Переводится...',
    form_i18n_title_prefix: 'Название тура —',
    form_i18n_desc_prefix: 'Описание тура —',
    form_i18n_input_ph_title: 'Переведется автоматически или введите сами...',
    form_i18n_input_ph_desc: 'Переведется автоматически или введите сами...',
    form_tour_duration: 'Длительность (дней)',
    form_tour_price: 'Цена',
    form_tour_currency: 'Валюта',
    form_departures_title: 'Даты выездов тура',
    form_departures_sub: 'Добавьте даты начала и окончания тура, которые клиент сможет выбрать при бронировании.',
    form_departures_add_btn: 'Добавить дату',
    form_departures_loading: 'Даты загружаются...',
    form_departures_start: 'Дата начала',
    form_departures_end: 'Дата окончания',
    form_departures_active: 'Активно',
    form_departures_empty: 'Пока нет добавленных дат.',
    form_discount_banner: 'Опубликовать этот тур в разделе туров со скидкой (Discounted Group Tours)',
    form_discount_percent: 'Процент скидки (%)',
    form_discounted_price_label: 'Цена со скидкой:',
    form_active_publish: 'Опубликовать тур на сайте (активный статус)',
    form_save_changes: 'Сохранить изменения',
    form_add_tour: 'Добавить тур',
    form_cancel: 'Отмена',
    form_saving: 'Сохранение...',

    // Dates Page
    dates_badge: 'Календарный график',
    dates_title: 'Даты выездов групповых туров',
    dates_sub: 'Официальные даты начала и завершения, выбираемые клиентами при бронировании',
    dates_add_date: 'Добавить дату выезда',
    dates_filter_all: 'Все даты',
    dates_filter_upcoming: 'Предстоящие даты',
    dates_filter_past: 'Прошедшие даты',
    dates_th_tour: 'Название тура',
    dates_th_start: 'Дата начала',
    dates_th_end: 'Дата окончания',
    dates_th_seats: 'Места',
    dates_th_price: 'Цена',
    dates_th_status: 'Статус',
    dates_th_actions: 'Действия',
    dates_seats_left: 'мест осталось',
    dates_guaranteed: 'Гарантирован',
    dates_select_tour: 'Выберите тур',

    // Details & Itinerary
    details_badge: 'Маршруты и детали CRM',
    details_title: 'Программа и маршрут тура',
    details_sub: 'Подневный план тура, включенные услуги и галерея',
    details_select_tour: 'Выберите тур',
    details_select_tour_label: 'Выбор тура',
    details_select_tour_ph: 'Выберите тур...',
    btn_refresh_data: 'Обновить данные',
    details_basic_info: 'Основные сведения',
    details_manage_countries: 'Добавить / убрать страны',
    details_select_country_ph: 'Выберите страну...',
    details_group_size: 'Размер группы',
    details_difficulty: 'Уровень сложности',
    details_season: 'Сезонность',
    details_hero_image: 'Главный баннер (Hero Banner)',
    details_overview_image: 'Фото общего вида (Overview)',
    details_overview_description: 'Общее описание тура',
    details_daily_programme: 'Ежедневная программа',
    details_day_title: 'Название дня',
    details_day_desc: 'Описание дня',
    details_day_hotel: 'Ночлег / Отель',
    details_map_locations: 'Локации маршрута и Карта (Навигация A ➔ B)',
    details_inclusions_title: 'Включено в стоимость тура (Inclusions)',
    details_exclusions_title: 'Не включено в стоимость (Exclusions)',
    details_extra_services: 'Дополнительные услуги (Extra Services)',
    details_i18n_box_title: '🌐 Перевод на 4 языка (KG · RU · EN · TR) — Автоперевод + Ручная проверка',
    details_i18n_auto_title: 'Автоматический перевод и проверка всех деталей на 4 языка',
    details_i18n_auto_desc: 'Заполните поля выше на одном языке и нажмите кнопку «✨ Автоперевод на 4 языка». Туристический глоссарий переведет названия без ошибок, а вы сможете проверить и отредактировать тексты на каждой вкладке.',
    details_save_all_btn: 'Сохранить детали',
    label_original: 'Оригинал:',
    label_translation: 'перевод...',
    details_hide_translations_btn: 'Скрыть список переводов ▲',
    details_show_translations_btn: 'Посмотреть и изменить переводы',
    label_texts_count: 'текстов',
    details_i18n_empty_hint: 'Для этого тура пока нет текстов. Заполните описание, программу дней или локации выше.',
    field_tour: 'Тур',
    details_day_prefix: 'Программа дня',
    details_day_suffix: '',
    details_day_number: 'Номер дня',
    details_day_altitude: 'Высота над уровнем моря (м)',
    details_day_walking: 'Пешая дистанция (км)',
    details_day_vehicle: 'Расстояние на авто (км)',
    details_day_photos: 'Фотографии дня',
    btn_add_item: 'Добавить пункт',
    label_emoji: 'Эмодзи',
    label_service_title: 'Название услуги',
    label_service_price: 'Стоимость',
    label_service_active: 'Услуга активна',
    label_service_desc: 'Описание',
    btn_add_service: 'Добавить услугу',
    details_countries_modal_title: 'Управление странами',
    details_countries_modal_sub: 'Список стран для туров. Здесь вы можете добавить новую страну или удалить ненужную:',
    btn_add: 'Добавить',
    btn_done: 'Готово',
    details_itinerary_tab: 'Программа по дням',
    details_included_tab: 'Включено / Не включено',
    details_gallery_tab: 'Фотогалерея',
    details_map_tab: 'Интерактивная карта & Маршрут',
    details_save_all: 'Сохранить изменения',
    details_day: 'День',
    details_add_day: 'Добавить день',

    // Reviews
    reviews_badge: 'Отзывы клиентов',
    reviews_title: 'Управление отзывами',
    reviews_sub: 'Отзывы и оценки клиентов на сайте',
    reviews_add_btn: 'Добавить отзыв',
    reviews_filter_all: 'Все отзывы',
    reviews_filter_approved: 'Опубликованные',
    reviews_filter_pending: 'На модерации',

    // Team
    team_badge: 'Команда и гиды',
    team_title: 'Управление командой и гидами',
    team_sub: 'Профили гидов, опыт и языки на сайте',
    team_add_btn: 'Добавить участника',

    // Destinations
    dest_badge: 'Направления & Хабы',
    dest_title: 'Направления (Destinations)',
    dest_sub: 'Управление хабами Кыргызстана, Узбекистана, Казахстана, Турции',
    dest_add_btn: 'Добавить направление',

    // Dream Tour
    dream_badge: 'Заявки конструктора',
    dream_title: 'Заявки «Тур мечты» (Dream Tour)',
    dream_sub: 'Индивидуальные заявки на туры, созданные пользователями сайта',

    // Settings
    settings_badge: 'Контент сайта & Контакты',
    settings_title: 'Настройки сайта',
    settings_sub: 'Логотип, контакты, соцсети и SEO',
    settings_save_btn: 'Сохранить настройки',
    settings_tab_general: 'Основные настройки',
    settings_tab_contacts: 'Контакты & WhatsApp',
    settings_tab_social: 'Соцсети',
    settings_tab_seo: 'SEO & Метатеги',

    // CRM & Bookings
    bookings_crm_center: 'CRM & Центр бронирования',
    bookings_orders_title: 'Заказы клиентов',
    bookings_orders_sub: 'Все бронирования туров с сайта, CRM статусы и связь с клиентами',
    bookings_export_xlsx: 'Выгрузить в Excel (.xlsx)',
    bookings_search_placeholder: 'Поиск по имени, телефону или туру...',
    bookings_all: 'Все бронирования',
    search_found: 'Найдено',
    items_orders: 'заказов',
    items_inquiries: 'запросов',
    messages_client_title: 'Запросы клиентов',
    messages_client_sub: 'Обращения из формы контактов, конструктора туров мечты (Dream Tour) и вопросов',
    messages_all: 'Все запросы',
    messages_search_placeholder: 'Поиск по имени, телефону, email или тексту...',
    crm_status_closed: 'Закрыто / Отклонено',
    crm_status_pending: 'Новые (в ожидании)',
    crm_status_contacted: 'Связались (переговоры)',
    crm_status_confirmed: 'Подтверждено / Оплачено',
    crm_status_cancelled: 'Отменено',

    // Login Page
    login_portal: 'Admin Portal',
    login_welcome: 'Добро пожаловать в панель управления администратора',
    login_username: 'Имя пользователя (Username)',
    login_password: 'Пароль (Password)',
    login_btn: 'Войти',
    login_checking: 'Проверка...',
    login_view_site: '← Перейти на сайт',
    login_secure: 'Безопасный вход',
    login_copyright: 'Elaman Travel · Все права защищены © 2026',
  },

  tr: {
    // Top Bar & Common Layout
    nav_dashboard: 'Kontrol Paneli',
    nav_all_tours: 'Tüm Turlar',
    nav_group_tours: '👥 Grup Turları (Grup)',
    nav_private_tours: '👤 Özel Turlar (Kişiye Özel)',
    nav_dream_tours: '✨ Hayal Turu (Oluşturucu)',
    nav_discounts: '🔥 İndirimli Turlar',
    nav_route_details: 'Güzergah ve Detaylar',
    nav_dates: 'Çıkış Tarihleri',
    nav_bookings: 'Rezervasyonlar',
    nav_messages: 'Talepler ve Mesajlar',
    nav_reviews: 'Yorumlar',
    nav_team: 'Rehberler ve Ekip',
    nav_attractions: '🏞️ Gezilecek Yerler (Attractions)',
    nav_destinations: '🌍 Destinasyonlar (Destinations)',
    nav_settings: 'Site İçeriği ve Ayarlar',
    nav_admin_menu: 'Yönetim Menüsü',
    nav_view_site: 'Siteye Git',
    nav_view_site_live: 'Siteyi Gör (Canlı)',
    nav_admin_panel: 'Yönetici Paneli',
    nav_online: 'Çevrimiçi',
    nav_logout: 'Çıkış Yap',
    nav_admin_badge: 'Yönetici',

    // Dashboard
    dash_portal_badge: 'Elaman Travel Yönetim Merkezi',
    dash_welcome: 'Hoş geldiniz',
    dash_welcome_sub: 'Buradan turları, tarihleri, rotaları, müşteri rezervasyonlarını ve ekibi kolayca yönetebilirsiniz.',
    dash_add_tour: 'Yeni Tur Ekle',
    dash_view_site: 'Siteyi Gör',
    dash_key_metrics: 'Temel Göstergeler',
    dash_refresh: 'Yenile',
    dash_total_tours: 'Toplam Turlar',
    dash_active_tours_hint: 'Veritabanındaki aktif turlar',
    dash_all_bookings: 'Tüm Rezervasyonlar',
    dash_clients_requests_hint: 'Müşterilerden gelen talepler',
    dash_pending_requests: 'Bekleyen Talepler',
    dash_pending_hint: 'İşlem bekleyen rezervasyonlar',
    dash_sections: 'Yönetim Bölümleri',
    dash_sections_sub: 'Verileri düzenlemek için aşağıdaki bölümlerden birini seçin',

    // Dashboard Cards
    dash_manage_tours: 'Tur Yönetimi',
    dash_manage_tours_desc: 'Yeni tur ekleme, fiyatlandırma, fotoğraflar ve aktiflik durumunu düzenleme.',
    dash_manage_routes: 'Güzergah & Detaylar',
    dash_manage_routes_desc: 'Günlük tur programı, dahil olan hizmetler ve fotoğraf galerisi.',
    dash_manage_dates: 'Çıkış Tarihleri & Takvim',
    dash_manage_dates_desc: 'Tur takvimi, sezon fiyatları ve müsait koltuk kontrolü.',
    dash_manage_bookings: 'Rezervasyon Listesi',
    dash_manage_bookings_desc: 'Sipariş durumunu güncelleme (Onaylandı / Beklemede) ve müşteri bilgileri.',
    dash_manage_inquiries: 'Talepler & Mesajlar',
    dash_manage_inquiries_desc: 'Özel tur talepleri (Private Tours) ve site iletişim mesajları.',
    dash_manage_analytics: 'Analitik & Grafikler',
    dash_manage_analytics_desc: 'Finansal raporlar, aylık gelir grafikleri ve Excel formatında dışa aktarma.',
    dash_manage_reviews: 'Yorum Yönetimi',
    dash_manage_reviews_desc: 'Gezgin yorumlarını inceleme, yanıtlama, onaylama ve kaldırma.',
    dash_manage_team: 'Rehberler ve Ekip',
    dash_manage_team_desc: 'Ekip üyeleri, sertifikalı rehberler, şoförler ve bilinen diller.',
    dash_manage_settings: 'Site Ayarları',
    dash_manage_settings_desc: 'Şirket telefonu, WhatsApp, E-posta, adres ve sosyal medya bağlantıları.',
    dash_manage_attractions: 'Gezilecek Yerler (Attractions)',
    dash_manage_attractions_desc: 'Turistik mekanlar, fotoğraf galerileri ve 4 dilde açıklamalar.',
    dash_manage_destinations: 'Destinasyonlar (Destinations)',
    dash_manage_destinations_desc: 'Kırgızistan, Özbekistan, Kazakistan ve Türkiye rota merkezleri.',

    // Common Buttons & Labels
    btn_save: 'Kaydet',
    btn_saving: 'Kaydediliyor...',
    btn_cancel: 'İptal',
    btn_delete: 'Sil',
    btn_edit: 'Düzenle',
    btn_add: 'Ekle',
    btn_close: 'Kapat',
    btn_search: 'Ara...',
    btn_filter: 'Filtrele',
    btn_all: 'Tümü',
    btn_status: 'Durum',
    btn_actions: 'İşlemler',
    btn_export: "Excel'e Aktar",
    btn_refresh: 'Yenile',
    btn_view: 'Görüntüle',
    btn_back: 'Geri',
    btn_view_site: 'Sitede Gör',
    btn_add_attraction: 'Yeni Yer Ekle',
    btn_add_tour: 'Yeni Tur Ekle',
    btn_add_date: 'Yeni Tarih Ekle',
    btn_add_review: 'Yeni Yorum Ekle',
    btn_add_member: 'Yeni Rehber Ekle',
    btn_clear: 'Temizle',
    btn_confirm_delete: 'Evet, Sil',

    // Status Badges
    status_active: 'Aktif',
    status_inactive: 'Pasif',
    status_pending: 'Beklemede',
    status_confirmed: 'Onaylandı',
    status_cancelled: 'İptal edildi',
    status_completed: 'Tamamlandı',
    status_published: 'Yayınlandı',
    status_draft: 'Taslak',

    // Attractions Page
    attractions_badge: 'Gezilecek Yerler & Manzaralar CRM',
    attractions_title: '🏔️ Gezilecek Yerler (Attractions)',
    attractions_sub: 'Turistik yerler, fotoğraf galerileri ve 4 dildeki (KY, EN, RU, TR) açıklamaların yönetimi',
    search_attractions: 'İsim, bölge veya kategoriye göre ara...',
    filter_all_countries: '🌍 Tüm Ülkeler',
    filter_all_categories: '🏷️ Tüm Kategoriler',
    filter_all_statuses: 'Tüm Durumlar',
    filter_published: '🟢 Yayınlananlar',
    filter_draft: '⚪ Taslaklar',
    order_label: 'Sıra',
    photos_count: 'fotoğraf',
    no_photo: 'Fotoğraf yok',
    loading_attractions: 'Gezilecek yerler yükleniyor...',
    not_found_attraction: 'Gezilecek yer bulunamadı',
    not_found_hint: 'Arama kriterlerine uygun sonuç bulunamadı veya henüz hiçbir yer eklenmedi.',
    btn_add_first_attraction: 'İlk yeri ekle',
    delete_confirm_title: 'Bu gezilecek yeri silmek istediğinizden emin misiniz?',
    delete_confirm_desc: 'Bu kayıt siteden ve veritabanından tamamen silinecektir. Bu işlem geri alınamaz.',
    modal_edit_attraction: '✏️ Gezilecek Yeri Düzenle',
    modal_add_attraction: '✨ Yeni Gezilecek Yer Ekle',
    modal_lang_hint: 'Bilgileri önce Kırgızca girip otomatik olarak 4 dile çevirebilirsiniz',

    // Tours & Dates
    tours_badge: 'Turlar Bölümü',
    tours_title: 'Tüm Turlar',
    tours_all: 'Tüm Turlar',
    tours_group: '👥 Grup Turları (Grup)',
    tours_private: '👤 Özel Turlar (Kişiye Özel)',
    tours_discounted: '🔥 İndirimli Turlar',
    tours_main: 'Ana Turlar',
    tours_section: 'Turlar Bölümü',
    tours_sub: 'Sitedeki turları ekleme, düzenleme, tarih ve fiyatlarını yönetme',
    tours_loading: 'Turlar yükleniyor...',
    tours_empty: 'Henüz tur bulunmuyor.',
    tours_empty_discounted: 'Henüz indirimli tur bulunmuyor.',
    tours_empty_private: 'Henüz özel tur bulunmuyor.',
    tours_empty_group: 'Henüz grup turu bulunmuyor.',
    tours_add_first_discount: 'İlk turu indirime ekle',
    tours_banner_title: 'Discounted Group Tours (Özel Fırsatlar)',
    tours_banner_desc: 'Bu bölümdeki tüm turlar ana sayfadaki (index.html) «Discounted Group Tours» bölümünde indirim etiketi ve eski/yeni fiyatla gösterilir.',
    tours_banner_btn: 'Turu indirime ekle',
    th_tour_title_cat: 'Tur Başlığı & Kategori',
    th_duration: 'Süre',
    th_price: 'Fiyat',
    th_discount: 'İndirim',
    th_status: 'Durum',
    th_actions: 'İşlemler',
    th_dates_btn: 'Tarihler',
    th_apply_discount: 'İndirim Yap',
    label_savings: 'Tasarruf',
    unit_days: 'gün',
    unit_day: 'gün',
    tag_group: '👥 Grup',
    tag_private: '👤 Özel',
    tag_hit_top1: '🏆 #1 En Çok Satan',
    tag_top_sales: '🔥 Çok Satan',
    modal_discount_title: 'Tur İndirim Ayarı',
    modal_discount_toggle: 'İndirimi etkinleştir',
    modal_discount_percent: 'İndirim yüzdesi (%)',
    modal_original_price: 'Orijinal Fiyat',
    modal_discounted_price: 'İndirimli Son Fiyat',
    modal_save_discount: 'İndirimi Kaydet',
    modal_remove_discount: 'İndirimi Kaldır',
    btn_edit_tour: 'Turu Düzenle',
    btn_new_tour: 'Yeni Tur Oluştur',
    modal_edit_tour: '✏️ Turu Düzenle',
    modal_new_tour: '✨ Yeni Tur Oluştur',
    form_tour_title: 'Tur Başlığı',
    form_tour_title_ph: 'Örnek: Issık Göl ve Son Göl Turu',
    form_slug: 'Slug (URL adresi)',
    form_tour_category: 'Tur Tipi / Kategori',
    cat_group_tour: '👥 Group Tour (Grup Turu — sabit çıkış tarihleri)',
    cat_private_tour: '👤 Private Tour (Özel Tur — %100 bireysel)',
    cat_cultural: '🏛️ Cultural (Kültürel Tur)',
    cat_adventure: '🧗 Adventure (Macera / Dağcılık)',
    cat_nature: '🌿 Nature (Doğa / Göller)',
    cat_historical: '🏰 Historical (Tarihi / İpek Yolu)',
    form_tour_country: 'Ülke / Destinasyon',
    country_kyrgyzstan: '🇰🇬 Kırgızistan (Kyrgyzstan)',
    country_uzbekistan: '🇺🇿 Özbekistan (Uzbekistan)',
    country_kazakhstan: '🇰🇿 Kazakistan (Kazakhstan)',
    country_tajikistan: '🇹🇯 Tacikistan (Tajikistan)',
    country_turkey: '🇹🇷 Türkiye (Turkey)',
    country_central_asia: '🌐 Orta Asya (Central Asia)',
    form_tour_desc: 'Tur Açıklaması (Bilgi)',
    form_i18n_box_title: '4 Dilde Çeviri (KG · RU · EN · TR)',
    form_i18n_box_desc: 'Yukarıdaki alanları herhangi bir dilde yazıp «✨ 4 Dile Otomatik Çevir» butonuna tıklayın. İsterseniz her dildeki metni sekmelerden kontrol edip düzenleyebilirsiniz.',
    form_i18n_auto_btn: '✨ 4 Dile Otomatik Çevir',
    form_i18n_translating: 'Çevriliyor...',
    form_i18n_title_prefix: 'Tur Adı —',
    form_i18n_desc_prefix: 'Tur Açıklaması —',
    form_i18n_input_ph_title: 'Otomatik çevrilir veya kendiniz yazın...',
    form_i18n_input_ph_desc: 'Otomatik çevrilir veya kendiniz yazın...',
    form_tour_duration: 'Süre (gün)',
    form_tour_price: 'Fiyat',
    form_tour_currency: 'Para Birimi',
    form_departures_title: 'Tur Çıkış Tarihleri',
    form_departures_sub: 'Müşterinin rezervasyon yaparken seçebileceği başlangıç ve bitiş tarihlerini ekleyin.',
    form_departures_add_btn: 'Tarih Ekle',
    form_departures_loading: 'Tarihler yükleniyor...',
    form_departures_start: 'Başlangıç Tarihi',
    form_departures_end: 'Bitiş Tarihi',
    form_departures_active: 'Aktif',
    form_departures_empty: 'Henüz tarih eklenmedi.',
    form_discount_banner: 'Bu turu indirimli turlar (Discounted Group Tours) bölümünde yayınla',
    form_discount_percent: 'İndirim Yüzdesi (%)',
    form_discounted_price_label: 'İndirimli Fiyat:',
    form_active_publish: 'Turu sitede aktif olarak yayınla',
    form_save_changes: 'Değişiklikleri Kaydet',
    form_add_tour: 'Turu Ekle',
    form_cancel: 'İptal',
    form_saving: 'Kaydediliyor...',

    // Dates Page
    dates_badge: 'Takvim Grafiği',
    dates_title: 'Grup Turlarının Çıkış Tarihleri',
    dates_sub: 'Müşterilerin rezervasyon yaparken seçeceği resmi çıkış ve dönüş tarihleri',
    dates_add_date: 'Yeni Çıkış Tarihi Ekle',
    dates_filter_all: 'Tüm Tarihler',
    dates_filter_upcoming: 'Gelecek Tarihler',
    dates_filter_past: 'Geçmiş Tarihler',
    dates_th_tour: 'Tur Başlığı',
    dates_th_start: 'Başlangıç Tarihi',
    dates_th_end: 'Bitiş Tarihi',
    dates_th_seats: 'Koltuklar',
    dates_th_price: 'Fiyat',
    dates_th_status: 'Durum',
    dates_th_actions: 'İşlemler',
    dates_seats_left: 'koltuk kaldı',
    dates_guaranteed: 'Garantili',
    dates_select_tour: 'Tur Seçin',

    // Details & Itinerary
    details_badge: 'Güzergah ve Detaylar CRM',
    details_title: 'Tur Programı ve Güzergahı',
    details_sub: 'Günlük tur planı, dahil olan hizmetler ve galeri',
    details_select_tour: 'Turu Seçin',
    details_select_tour_label: 'Tur Seçimi',
    details_select_tour_ph: 'Tur seçiniz...',
    btn_refresh_data: 'Verileri Yenile',
    details_basic_info: 'Temel Bilgiler',
    details_manage_countries: 'Ülke Ekle / Kaldır',
    details_select_country_ph: 'Ülke seçiniz...',
    details_group_size: 'Grup Boyutu',
    details_difficulty: 'Zorluk Seviyesi',
    details_season: 'Sezon',
    details_hero_image: 'Ana Başlık Görseli (Hero Banner)',
    details_overview_image: 'Genel Bakış Görseli (Overview)',
    details_overview_description: 'Genel Tur Açıklaması',
    details_daily_programme: 'Günlük Program',
    details_day_title: 'Gün Başlığı',
    details_day_desc: 'Gün Açıklaması',
    details_day_hotel: 'Konaklama / Otel',
    details_map_locations: 'Güzergah Noktaları ve Harita (A ➔ B Navigasyon)',
    details_inclusions_title: 'Tura Dahil Olan Hizmetler (Inclusions)',
    details_exclusions_title: 'Tura Dahil Olmayanlar (Exclusions)',
    details_extra_services: 'Ekstra Hizmetler (Extra Services)',
    details_i18n_box_title: '🌐 4 Dilde Çeviri (KG · RU · EN · TR) — Otomatik Çeviri + Manuel Kontrol',
    details_i18n_auto_title: 'Tüm Detayları 4 Dile Otomatik Çevir ve Kontrol Et',
    details_i18n_auto_desc: 'Yukarıdaki alanları tek bir dilde doldurun ve «✨ 4 Dile Otomatik Çevir» butonuna tıklayın. Turizm sözlüğü isimleri hatasız çevirir, siz de sekmelerden dilediğiniz gibi kontrol edebilirsiniz.',
    details_save_all_btn: 'Detayları Kaydet',
    label_original: 'Orijinal:',
    label_translation: 'çevirisi...',
    details_hide_translations_btn: 'Çeviri listesini gizle ▲',
    details_show_translations_btn: 'Çevirileri gör ve düzenle',
    label_texts_count: 'metin',
    details_i18n_empty_hint: 'Bu tur için henüz metin yazılmamış. Lütfen yukarıdaki açıklama, günler veya lokasyonları doldurun.',
    field_tour: 'Tur',
    details_day_prefix: 'Program',
    details_day_suffix: '. Gün',
    details_day_number: 'Gün Numarası',
    details_day_altitude: 'Rakım (m)',
    details_day_walking: 'Yürüyüş Mesafesi (km)',
    details_day_vehicle: 'Araçla Mesafe (km)',
    details_day_photos: 'Günün Fotoğrafları',
    btn_add_item: 'Madde Ekle',
    label_emoji: 'Emoji',
    label_service_title: 'Hizmet Başlığı',
    label_service_price: 'Fiyat',
    label_service_active: 'Hizmet Aktif',
    label_service_desc: 'Açıklama',
    btn_add_service: 'Ekstra Hizmet Ekle',
    details_countries_modal_title: 'Ülke Yönetimi',
    details_countries_modal_sub: 'Turlar için ülke listesi. Buradan yeni ülke ekleyebilir veya silebilirsiniz:',
    btn_add: 'Ekle',
    btn_done: 'Tamam',
    details_itinerary_tab: 'Günlük Program',
    details_included_tab: 'Dahil / Dahil Değil',
    details_gallery_tab: 'Fotoğraf Galerisi',
    details_map_tab: 'İnteraktif Harita & Güzergah',
    details_save_all: 'Değişiklikleri Kaydet',
    details_day: 'Gün',
    details_add_day: 'Yeni Gün Ekle',

    // Reviews
    reviews_badge: 'Müşteri Yorumları',
    reviews_title: 'Yorum Yönetimi',
    reviews_sub: 'Sitedeki müşteri değerlendirme ve puanları',
    reviews_add_btn: 'Yeni Yorum Ekle',
    reviews_filter_all: 'Tüm Yorumlar',
    reviews_filter_approved: 'Yayınlananlar',
    reviews_filter_pending: 'Onay Bekleyenler',

    // Team
    team_badge: 'Ekip ve Rehberler',
    team_title: 'Ekip ve Rehber Yönetimi',
    team_sub: 'Sitedeki rehber profilleri, tecrübe ve dilleri',
    team_add_btn: 'Yeni Üye Ekle',

    // Destinations
    dest_badge: 'Destinasyonlar & Merkezler',
    dest_title: 'Destinasyonlar (Destinations)',
    dest_sub: 'Kırgızistan, Özbekistan, Kazakistan, Türkiye merkezlerinin yönetimi',
    dest_add_btn: 'Yeni Destinasyon Ekle',

    // Dream Tour
    dream_badge: 'Tur Sihirbazı Talepleri',
    dream_title: 'Hayal Turu (Dream Tour) Talepleri',
    dream_sub: 'Kullanıcıların kendi oluşturduğu özel seyahat talepleri',

    // Settings
    settings_badge: 'Site İçeriği & İletişim',
    settings_title: 'Site Ayarları',
    settings_sub: 'Logo, iletişim, sosyal medya ve SEO',
    settings_save_btn: 'Ayarları Kaydet',
    settings_tab_general: 'Genel Ayarlar',
    settings_tab_contacts: 'İletişim & WhatsApp',
    settings_tab_social: 'Sosyal Medya',
    settings_tab_seo: 'SEO & Meta Etiketler',

    // CRM & Bookings
    bookings_crm_center: 'CRM & Rezervasyon Merkezi',
    bookings_orders_title: 'Müşteri Siparişleri',
    bookings_orders_sub: 'Siteden gelen tüm tur rezervasyonları, CRM durumları ve müşteri iletişimi',
    bookings_export_xlsx: "Excel'e Aktar (.xlsx)",
    bookings_search_placeholder: 'İsim, telefon veya tur ile ara...',
    bookings_all: 'Tüm Rezervasyonlar',
    search_found: 'Bulundu',
    items_orders: 'sipariş',
    items_inquiries: 'talep',
    messages_client_title: 'Müşteri Talepleri',
    messages_client_sub: 'İletişim formu, hayal turu (Dream Tour) ve sorulardan gelen başvurular',
    messages_all: 'Tüm Talepler',
    messages_search_placeholder: 'İsim, telefon, e-posta veya metin ile ara...',
    crm_status_closed: 'Kapatıldı / İptal',
    crm_status_pending: 'Yeni (Beklemede)',
    crm_status_contacted: 'İletişime Geçildi (Görüşülüyor)',
    crm_status_confirmed: 'Onaylandı / Ödendi',
    crm_status_cancelled: 'İptal Edildi',

    // Login Page
    login_portal: 'Yönetici Portalı',
    login_welcome: 'Yönetici kontrol paneline hoş geldiniz',
    login_username: 'Kullanıcı Adı (Username)',
    login_password: 'Şifre (Password)',
    login_btn: 'Giriş Yap',
    login_checking: 'Doğrulanıyor...',
    login_view_site: '← Siteye Git',
    login_secure: 'Güvenli Giriş',
    login_copyright: 'Elaman Travel · Tüm hakları saklıdır © 2026',
  },
}

// Normalized phrase dictionary for comprehensive DOM replacement
const ADMIN_DOM_MAP = [
  // Header / CRM Labels
  {
    ky: 'Landmarks & Landscapes CRM',
    ru: 'CRM Достопримечательностей и Локаций',
    tr: 'Gezilecek Yerler & Manzaralar CRM',
  },
  {
    ky: '🏔️ Көрүнүктүү жерлер (Attractions)',
    ru: '🏔️ Достопримечательности (Attractions)',
    tr: '🏔️ Gezilecek Yerler (Attractions)',
  },
  {
    ky: 'Көрүнүктүү жерлер (Attractions)',
    ru: 'Достопримечательности (Attractions)',
    tr: 'Gezilecek Yerler (Attractions)',
  },
  {
    ky: 'Сайттагы туристтик жерлерди, сүрөт галереяларын жана 4 тилдеги (KY, EN, RU, TR) сүрөттөмөлөрүн башкаруу',
    ru: 'Управление туристическими локациями, фотогалереями и описаниями на 4 языках (KY, EN, RU, TR)',
    tr: 'Turistik yerler, fotoğraf galerileri ve 4 dildeki (KY, EN, RU, TR) açıklamaların yönetimi',
  },
  {
    ky: 'Сайттан көрүү',
    ru: 'Посмотреть на сайте',
    tr: 'Sitede Gör',
  },
  {
    ky: 'Жаңы жер кошуу',
    ru: 'Добавить место',
    tr: 'Yeni Yer Ekle',
  },
  {
    ky: 'Аталышы, аймагы же категория боюнча издөө...',
    ru: 'Поиск по названию, региону или категории...',
    tr: 'İsim, bölge veya kategoriye göre ara...',
  },
  {
    ky: '🌍 Бардык өлкөлөр',
    ru: '🌍 Все страны',
    tr: '🌍 Tüm Ülkeler',
  },
  {
    ky: 'Бардык өлкөлөр',
    ru: 'Все страны',
    tr: 'Tüm Ülkeler',
  },
  {
    ky: '🏷️ Бардык категориялар',
    ru: '🏷️ Все категории',
    tr: '🏷️ Tüm Kategoriler',
  },
  {
    ky: 'Бардык категориялар',
    ru: 'Все категории',
    tr: 'Tüm Kategoriler',
  },
  {
    ky: 'Бардык статустар',
    ru: 'Все статусы',
    tr: 'Tüm Durumlar',
  },
  {
    ky: '🟢 Жарыялангандар',
    ru: '🟢 Опубликованные',
    tr: '🟢 Yayınlananlar',
  },
  {
    ky: '⚪ Черновиктер',
    ru: '⚪ Черновики',
    tr: '⚪ Taslaklar',
  },
  {
    ky: 'Жарыялангандар',
    ru: 'Опубликованные',
    tr: 'Yayınlananlar',
  },
  {
    ky: 'Черновиктер',
    ru: 'Черновики',
    tr: 'Taslaklar',
  },
  {
    ky: 'Жарыяланган',
    ru: 'Опубликован',
    tr: 'Yayında',
  },
  {
    ky: 'Черновик',
    ru: 'Черновик',
    tr: 'Taslak',
  },
  {
    ky: 'Сүрөт жок',
    ru: 'Нет фото',
    tr: 'Fotoğraf yok',
  },
  {
    ky: 'Көрүнүктүү жер табылган жок',
    ru: 'Достопримечательности не найдены',
    tr: 'Gezilecek yer bulunamadı',
  },
  {
    ky: 'Көрүнүктүү жерлер жүктөлүүдө...',
    ru: 'Загрузка достопримечательностей...',
    tr: 'Gezilecek yerler yükleniyor...',
  },
  {
    ky: 'Биринчи жерди кошуу',
    ru: 'Добавить первое место',
    tr: 'İlk yeri ekle',
  },
  {
    ky: 'Издөө талаптарына дал келген эч нерсе жок.',
    ru: 'Ничего не найдено по критериям поиска.',
    tr: 'Arama kriterlerine uygun sonuç bulunamadı.',
  },
  {
    ky: 'Азырынча эч кандай көрүнүктүү жер кошула элек.',
    ru: 'Пока не добавлено ни одной достопримечательности.',
    tr: 'Henüz hiçbir gezilecek yer eklenmedi.',
  },
  {
    ky: 'Ирети',
    ru: 'Порядок',
    tr: 'Sıra',
  },
  {
    ky: 'Түзөтүү',
    ru: 'Редактировать',
    tr: 'Düzenle',
  },
  {
    ky: 'Өчүрүү',
    ru: 'Удалить',
    tr: 'Sil',
  },
  {
    ky: 'Көрүнүктүү жерди өчүрүүнү каалайсызбы?',
    ru: 'Вы уверены, что хотите удалить эту достопримечательность?',
    tr: 'Bu gezilecek yeri silmek istediğinizden emin misiniz?',
  },
  {
    ky: 'Бул жазуу сайттан жана маалыматтар базасынан толугу менен өчүрүлөт. Бул аракетти артка кайтарууга болбойт.',
    ru: 'Эта запись будет полностью удалена с сайта и из базы данных. Это действие нельзя отменить.',
    tr: 'Bu kayıt siteden ve veritabanından tamamen silinecektir. Bu işlem geri alınamaz.',
  },
  {
    ky: 'Ооба, өчүрүү',
    ru: 'Да, удалить',
    tr: 'Evet, Sil',
  },
  {
    ky: 'Жокко чыгаруу',
    ru: 'Отмена',
    tr: 'İptal',
  },
  {
    ky: '✏️ Көрүнүктүү жерди түзөтүү',
    ru: '✏️ Редактировать достопримечательность',
    tr: '✏️ Gezilecek Yeri Düzenle',
  },
  {
    ky: '✨ Жаңы көрүнүктүү жер кошуу',
    ru: '✨ Добавить новую достопримечательность',
    tr: '✨ Yeni Gezilecek Yer Ekle',
  },
  {
    ky: 'Маалыматтарды алгач Кыргызча киргизип, автоматтык түрдө 4 тилге которсоңуз болот',
    ru: 'Сначала заполните данные на кыргызском, затем можно перевести на 4 языка автоматически',
    tr: 'Bilgileri önce Kırgızca girip otomatik olarak 4 dile çevirebilirsiniz',
  },
  {
    ky: 'Сайттагы абалы (Статус)',
    ru: 'Статус на сайте',
    tr: 'Sitedeki Durum',
  },
  {
    ky: 'Сайтка чыгаруу (Активдүү)',
    ru: 'Опубликовать (Активный)',
    tr: 'Sitede Yayınla (Aktif)',
  },
  {
    ky: 'Ирети (Sort order)',
    ru: 'Порядок сортировки',
    tr: 'Sıralama Sırası',
  },
  {
    ky: 'Жайгашкан аймагы (Location)',
    ru: 'Локация / Регион',
    tr: 'Konum / Bölge',
  },
  {
    ky: 'Деңиз деңгээлинен бийиктиги (Elevation)',
    ru: 'Высота над уровнем моря',
    tr: 'Rakım (Yükseklik)',
  },
  {
    ky: 'Аралыгы (Distance)',
    ru: 'Расстояние',
    tr: 'Mesafe',
  },
  {
    ky: 'Эң ыңгайлуу мезгили (Best season)',
    ru: 'Лучший сезон',
    tr: 'En Uygun Sezon',
  },
  {
    ky: 'Сүрөттөр галереясы',
    ru: 'Фотогалерея',
    tr: 'Fotoğraf Galerisi',
  },
  {
    ky: 'Сүрөт кошуу',
    ru: 'Добавить фото',
    tr: 'Fotoğraf Ekle',
  },
  {
    ky: 'Сүрөттү жүктөө',
    ru: 'Загрузить фото',
    tr: 'Fotoğraf Yükle',
  },
  {
    ky: 'Негизги кылуу',
    ru: 'Сделать главным',
    tr: 'Kapak Yap',
  },
  {
    ky: 'Кыскача сүрөттөмө',
    ru: 'Краткое описание',
    tr: 'Kısa Açıklama',
  },
  {
    ky: 'Толук сүрөттөмө',
    ru: 'Полное описание',
    tr: 'Tam Açıklama',
  },
  {
    ky: 'Тур шилтемеси',
    ru: 'Ссылка на тур',
    tr: 'Tur Bağlantısı',
  },
  {
    ky: 'Сактоо',
    ru: 'Сохранить',
    tr: 'Kaydet',
  },
  {
    ky: 'Сакталууда...',
    ru: 'Сохранение...',
    tr: 'Kaydediliyor...',
  },
  // Tours & Dates
  {
    ky: 'Турлар бөлүмү',
    ru: 'Раздел туров',
    tr: 'Turlar Bölümü',
  },
  {
    ky: 'Сайттагы турларды кошуу, оңдоо, даталарын жана бааларын башкаруу',
    ru: 'Управление турами, датами и ценами на сайте',
    tr: 'Sitedeki turları ekleme, düzenleme, tarih ve fiyatlarını yönetme',
  },
  {
    ky: 'Бардык турларды Excel (.xlsx) форматында жүктөө',
    ru: 'Скачать все туры в формате Excel (.xlsx)',
    tr: 'Tüm turları Excel (.xlsx) formatında indir',
  },
  {
    ky: 'Жаңы тур кошуу',
    ru: 'Добавить новый тур',
    tr: 'Yeni Tur Ekle',
  },
  {
    ky: 'Календардык график',
    ru: 'Календарный график',
    tr: 'Takvim Grafiği',
  },
  {
    ky: 'Группалык турлардын чыгуу даталары',
    ru: 'Даты выездов групповых туров',
    tr: 'Grup Turlarının Çıkış Tarihleri',
  },
  {
    ky: 'Сайттын кардарлары брондоо жасоодо тандай турган расмий чыгуу жана аяктоо даталары',
    ru: 'Официальные даты начала и завершения, выбираемые клиентами при бронировании',
    tr: 'Müşterilerin rezervasyon yaparken seçeceği resmi çıkış ve dönüş tarihleri',
  },
  {
    ky: 'Датаны график тизмесинен өчүрүү',
    ru: 'Удалить дату из расписания',
    tr: 'Tarihi takvimden sil',
  },
  // Reviews & Team
  {
    ky: 'Кардарлардын сын-пикирлери',
    ru: 'Отзывы клиентов',
    tr: 'Müşteri Yorumları',
  },
  {
    ky: 'Сын-пикирлерди башкаруу',
    ru: 'Управление отзывами',
    tr: 'Yorumları Yönet',
  },
  {
    ky: 'Сайттагы кардарлардын пикирлерин, баалоолорун кошуу, текшерүү жана өчүрүү',
    ru: 'Добавление, проверка и удаление отзывов клиентов на сайте',
    tr: 'Sitedeki müşteri değerlendirmelerini ve puanlarını ekleme, kontrol etme ve silme',
  },
  {
    ky: 'Жаңы сын-пикир кошуу',
    ru: 'Добавить отзыв',
    tr: 'Yeni Yorum Ekle',
  },
  {
    ky: 'Команда жана гиддер',
    ru: 'Команда и гиды',
    tr: 'Ekip ve Rehberler',
  },
  {
    ky: 'Гиддер жана команда',
    ru: 'Гиды и команда',
    tr: 'Rehberler ve Ekip',
  },
  {
    ky: 'Сайттагы команда мүчөлөрүн, гиддердин тажрыйбасын жана профилдерин жаңыртуу',
    ru: 'Обновление профилей членов команды, гидов и их опыта',
    tr: 'Ekip üyelerini, rehberlerin deneyimlerini ve profillerini güncelleme',
  },
  {
    ky: 'Жаңы гид кошуу',
    ru: 'Добавить гида',
    tr: 'Yeni Rehber Ekle',
  },
  {
    ky: 'Сайт контенти & Жөндөөлөр',
    ru: 'Контент сайта и настройки',
    tr: 'Site İçeriği ve Ayarlar',
  },
  {
    ky: 'Сайттын жөндөөлөрү',
    ru: 'Настройки сайта',
    tr: 'Site Ayarları',
  },
  {
    ky: 'Багыттар (Destinations)',
    ru: 'Направления (Destinations)',
    tr: 'Destinasyonlar (Destinations)',
  },
  {
    ky: 'Yolculuk Destinasyonları',
    ru: 'Направления путешествий',
    tr: 'Yolculuk Destinasyonları',
    ky: 'Саякат багыттары',
  },
  {
    ky: 'Sayfa Üst Bilgileri & 4 Özellik (4 Dile Çeviri)',
    ru: 'Шапка страницы и 4 преимущества (Перевод на 4 языка)',
    tr: 'Sayfa Üst Bilgileri & 4 Özellik (4 Dile Çeviri)',
    ky: 'Башкы маалымат жана 4 өзгөчөлүк (4 тилде)',
  },
  {
    ky: 'Seyahat Merkezleri (Travel Hubs)',
    ru: 'Туристические центры (Travel Hubs)',
    tr: 'Seyahat Merkezleri (Travel Hubs)',
    ky: 'Саякат хабдары (Travel Hubs)',
  },
  {
    ky: 'Ülke Destinasyonları (Kyrgyzstan, Uzbekistan, Kazakhstan)',
    ru: 'Направления по странам (Кыргызстан, Узбекистан, Казахстан)',
    tr: 'Ülke Destinasyonları (Kırgızistan, Özbekistan, Kazakistan)',
    ky: 'Өлкө багыттары (Кыргызстан, Өзбекстан, Казакстан)',
  },
  // Tours Table & Details
  {
    ky: 'Бардык турлар',
    ru: 'Все туры',
    tr: 'Tüm Turlar',
  },
  {
    ky: 'Турдун аталышы & Категориясы',
    ru: 'Название тура & Категория',
    tr: 'Tur Başlığı & Kategori',
  },
  {
    ky: 'Мөөнөтү',
    ru: 'Длительность',
    tr: 'Süre',
  },
  {
    ky: 'Баасы',
    ru: 'Цена',
    tr: 'Fiyat',
  },
  {
    ky: 'Скидка (Жеңилдик)',
    ru: 'Скидка',
    tr: 'İndirim',
  },
  {
    ky: 'Статусу',
    ru: 'Статус',
    tr: 'Durum',
  },
  {
    ky: 'Аракеттер',
    ru: 'Действия',
    tr: 'İşlemler',
  },
  {
    ky: 'Скидка коюу',
    ru: 'Задать скидку',
    tr: 'İndirim Belirle',
  },
  {
    ky: 'Скидканы өзгөртүү же алып салуу',
    ru: 'Изменить или убрать скидку',
    tr: 'İndirimi Düzenle veya Kaldır',
  },
  {
    ky: 'Бул турга скидка коюу',
    ru: 'Поставить скидку на этот тур',
    tr: 'Bu tura indirim belirle',
  },
  {
    ky: 'Активдүү',
    ru: 'Активный',
    tr: 'Aktif',
  },
  {
    ky: 'Өчүк',
    ru: 'Неактивный',
    tr: 'Pasif',
  },
  {
    ky: 'Скидкадагы турлар',
    ru: 'Туры со скидкой',
    tr: 'İndirimli Turlar',
  },
  {
    ky: 'Негизги турлар',
    ru: 'Основные туры',
    tr: 'Ana Turlar',
  },
  {
    ky: 'Турду скидкага кошуу',
    ru: 'Добавить тур в скидки',
    tr: 'Turu İndirime Ekle',
  },
  {
    ky: 'Биринчи турду скидкага коюу',
    ru: 'Поставить первый тур на скидку',
    tr: 'İlk turu indirime koy',
  },
  {
    ky: 'Турлар жүктөлүүдө...',
    ru: 'Загрузка туров...',
    tr: 'Turlar yükleniyor...',
  },
  {
    ky: 'Тур өчүрүлдү.',
    ru: 'Тур удален.',
    tr: 'Tur silindi.',
  },
  {
    ky: 'Азырынча скидкадагы тур жок.',
    ru: 'Пока нет туров со скидкой.',
    tr: 'Henüz indirimli tur yok.',
  },
  {
    ky: 'Азырынча жеке (Private) тур жок.',
    ru: 'Пока нет индивидуальных туров.',
    tr: 'Henüz özel tur yok.',
  },
  {
    ky: 'Азырынча топтогу (Group) тур жок.',
    ru: 'Пока нет групповых туров.',
    tr: 'Henüz grup turu yok.',
  },
  {
    ky: 'Азырынча тур жок.',
    ru: 'Пока нет туров.',
    tr: 'Henüz tur yok.',
  },
  {
    ky: 'Толук маалыматы жана күндөр программасы',
    ru: 'Полная информация и программа по дням',
    tr: 'Detaylı bilgi ve günlük program',
  },
  {
    ky: 'Интерактивдүү Маршрут & Карта',
    ru: 'Интерактивный маршрут и карта',
    tr: 'Etkileşimli Güzergah ve Harita',
  },
  {
    ky: 'Даталарды башкаруу',
    ru: 'Управление датами',
    tr: 'Tarihleri Yönet',
  },
  {
    ky: 'Турду түзөтүү',
    ru: 'Редактировать тур',
    tr: 'Turu Düzenle',
  },
  {
    ky: 'Жаңы тур түзүү',
    ru: 'Создать новый тур',
    tr: 'Yeni Tur Oluştur',
  },
  {
    ky: 'Өзгөртүүлөрдү сактоо',
    ru: 'Сохранить изменения',
    tr: 'Değişiklikleri Kaydet',
  },
  {
    ky: 'Турду кошуу',
    ru: 'Добавить тур',
    tr: 'Tur Ekle',
  },
  {
    ky: 'Турдун аталышы',
    ru: 'Название тура',
    tr: 'Tur Başlığı',
  },
  {
    ky: 'Жеңилдик пайызы (%)',
    ru: 'Процент скидки (%)',
    tr: 'İndirim Yüzdesi (%)',
  },
  {
    ky: 'Жеңилдетилген баасы:',
    ru: 'Цена со скидкой:',
    tr: 'İndirimli Fiyat:',
  },
  {
    ky: 'Тур сайтта активдүү жарыялансын',
    ru: 'Опубликовать тур на сайте',
    tr: 'Tur sitede aktif yayınlansın',
  },
  {
    ky: 'Турдун тиби / Категориясы',
    ru: 'Тип тура / Категория',
    tr: 'Tur Tipi / Kategori',
  },
  {
    ky: 'Өлкө / Багыты',
    ru: 'Страна / Направление',
    tr: 'Ülke / Destinasyon',
  },
  {
    ky: 'Турдун сүрөттөлүшү (Маалыматы)',
    ru: 'Описание тура (Информация)',
    tr: 'Tur Açıklaması (Bilgi)',
  },
  {
    ky: '4 тилдеги котормосу (KG · RU · EN · TR)',
    ru: 'Перевод на 4 языка (KG · RU · EN · TR)',
    tr: '4 Dilde Çeviri (KG · RU · EN · TR)',
  },
  {
    ky: 'Жогоруга бир эле тилде жазып, «✨ 4 тилге авто-которуу» баскычын басыңыз. Кааласаңыз ар бир тилдеги текстти табдардан текшерип, кол менен оңдоп сактай аласыз.',
    ru: 'Заполните поля выше на любом языке и нажмите «✨ Автоперевод на 4 языка». При необходимости проверьте и отредактируйте тексты на каждой вкладке вручную.',
    tr: 'Yukarıdaki alanları herhangi bir dilde yazıp «✨ 4 Dile Otomatik Çevir» butonuna tıklayın. İsterseniz her dildeki metni sekmelerden kontrol edip düzenleyebilirsiniz.',
  },
  {
    ky: '✨ 4 тилге авто-которуу',
    ru: '✨ Автоперевод на 4 языка',
    tr: '✨ 4 Dile Otomatik Çevir',
  },
  {
    ky: '4 тилге авто-которуу',
    ru: 'Автоперевод на 4 языка',
    tr: '4 Dile Otomatik Çevir',
  },
  {
    ky: 'Турдун аталышы —',
    ru: 'Название тура —',
    tr: 'Tur Adı —',
  },
  {
    ky: 'Турдун сүрөттөлүшү —',
    ru: 'Описание тура —',
    tr: 'Tur Açıklaması —',
  },
  {
    ky: 'Мөөнөтү (күн)',
    ru: 'Длительность (дней)',
    tr: 'Süre (gün)',
  },
  {
    ky: 'Валюта',
    ru: 'Валюта',
    tr: 'Para Birimi',
  },
  {
    ky: 'Турдун чыгуу даталары',
    ru: 'Даты выездов тура',
    tr: 'Tur Çıkış Tarihleri',
  },
  {
    ky: 'Кардар брондоодо тандай ала турган чыгуу жана аяктоо даталарын кошуңуз.',
    ru: 'Добавьте даты начала и окончания тура, которые клиент сможет выбрать при бронировании.',
    tr: 'Müşterinin rezervasyon yaparken seçebileceği başlangıç ve bitiş tarihlerini ekleyin.',
  },
  {
    ky: 'Дата кошуу',
    ru: 'Добавить дату',
    tr: 'Tarih Ekle',
  },
  {
    ky: 'Башталуу датасы',
    ru: 'Дата начала',
    tr: 'Başlangıç Tarihi',
  },
  {
    ky: 'Аяктоо датасы',
    ru: 'Дата окончания',
    tr: 'Bitiş Tarihi',
  },
  {
    ky: 'Азырынча дата кошула элек.',
    ru: 'Пока нет добавленных дат.',
    tr: 'Henüz tarih eklenmedi.',
  },
  {
    ky: 'Бул турду жеңилдетилген турлар (Discounted Group Tours) бөлүмүндө жарыялоо',
    ru: 'Опубликовать этот тур в разделе туров со скидкой (Discounted Group Tours)',
    tr: 'Bu turu indirimli turlar (Discounted Group Tours) bölümünde yayınla',
  },
  {
    ky: 'Жокко чыгаруу',
    ru: 'Отмена',
    tr: 'İptal',
  },
  {
    ky: 'Турду тандоо',
    ru: 'Выбор тура',
    tr: 'Tur Seçimi',
  },
  {
    ky: 'Маалыматтарды жаңылоо',
    ru: 'Обновить данные',
    tr: 'Verileri Yenile',
  },
  {
    ky: 'Негизги маалыматтар',
    ru: 'Основные сведения',
    tr: 'Temel Bilgiler',
  },
  {
    ky: 'Тур чыгуу даталары',
    ru: 'Даты выездов тура',
    tr: 'Tur Çıkış Tarihleri',
  },
  {
    ky: 'Бул даталарды кардарлар сайтта брондоо учурунда тандай алышат.',
    ru: 'Эти даты клиенты могут выбрать при бронировании на сайте.',
    tr: 'Bu tarihleri müşteriler sitede rezervasyon yaparken seçebilirler.',
  },
  {
    ky: 'Дата аралыгын кошуу',
    ru: 'Добавить период дат',
    tr: 'Tarih Aralığı Ekle',
  },
  {
    ky: 'Даталарды сактоо',
    ru: 'Сохранить даты',
    tr: 'Tarihleri Kaydet',
  },
  {
    ky: 'Деталдарды сактоо',
    ru: 'Сохранить детали',
    tr: 'Detayları Kaydet',
  },
  {
    ky: 'Бардык деталдарды 4 тилге автоматтык которуу жана текшерүү',
    ru: 'Автоматический перевод и проверка всех деталей на 4 языка',
    tr: 'Tüm Detayları 4 Dile Otomatik Çevir ve Kontrol Et',
  },
  {
    ky: 'Топтун өлчөмү',
    ru: 'Размер группы',
    tr: 'Grup Boyutu',
  },
  {
    ky: 'Татаалдык деңгээли',
    ru: 'Уровень сложности',
    tr: 'Zorluk Seviyesi',
  },
  {
    ky: 'Сезон',
    ru: 'Сезонность',
    tr: 'Sezon',
  },
  {
    ky: 'Жалпы сыпаттама',
    ru: 'Общее описание',
    tr: 'Genel Açıklama',
  },
  {
    ky: 'Күндөлүк программа',
    ru: 'Ежедневная программа',
    tr: 'Günlük Program',
  },
  {
    ky: 'Жаңы күн кошуу',
    ru: 'Добавить день',
    tr: 'Yeni Gün Ekle',
  },
  {
    ky: 'Күндүн аталышы',
    ru: 'Название дня',
    tr: 'Gün Başlığı',
  },
  {
    ky: 'Түнөөчү жер / Мейманкана',
    ru: 'Ночлег / Отель',
    tr: 'Konaklama / Otel',
  },
  {
    ky: 'Маршруттагы локациялар жана Карта (A ➔ B навигациясы)',
    ru: 'Локации маршрута и Карта (Навигация A ➔ B)',
    tr: 'Güzergah Noktaları ve Harita (A ➔ B Navigasyon)',
  },
  {
    ky: 'Турдун баасына камтылган кызматтар (Inclusions)',
    ru: 'Включено в стоимость тура (Inclusions)',
    tr: 'Tura Dahil Olan Hizmetler (Inclusions)',
  },
  {
    ky: 'Камтылбаган кызматтар (Exclusions)',
    ru: 'Не включено в стоимость (Exclusions)',
    tr: 'Tura Dahil Olmayanlar (Exclusions)',
  },
  {
    ky: 'Кошумча кызматтар (Extra Services)',
    ru: 'Дополнительные услуги (Extra Services)',
    tr: 'Ekstra Hizmetler (Extra Services)',
  },
  {
    ky: 'Башкы чоң сүрөт (Hero Banner)',
    ru: 'Главный баннер (Hero Banner)',
    tr: 'Ana Başlık Görseli (Hero Banner)',
  },
  {
    ky: 'Жалпы көрүнүш сүрөтү (Overview)',
    ru: 'Фото общего вида (Overview)',
    tr: 'Genel Bakış Görseli (Overview)',
  },
  {
    ky: 'Түпнуска:',
    ru: 'Оригинал:',
    tr: 'Orijinal:',
  },
  {
    ky: 'Өлкө кошуу / өчүрүү',
    ru: 'Добавить / убрать страны',
    tr: 'Ülke Ekle / Kaldır',
  },
  {
    ky: 'Өлкөлөрдү башкаруу',
    ru: 'Управление странами',
    tr: 'Ülke Yönetimi',
  },
  {
    ky: 'Котормолор тизмесин жашыруу ▲',
    ru: 'Скрыть список переводов ▲',
    tr: 'Çeviri listesini gizle ▲',
  },
  {
    ky: 'Котормолорду көрүү жана оңдоо',
    ru: 'Посмотреть и изменить переводы',
    tr: 'Çevirileri gör ve düzenle',
  },
  {
    ky: 'Бийиктик (м)',
    ru: 'Высота над уровнем моря (м)',
    tr: 'Rakım (m)',
  },
  {
    ky: 'Жөө басуу аралыгы (км)',
    ru: 'Пешая дистанция (км)',
    tr: 'Yürüyüş Mesafesi (km)',
  },
  {
    ky: 'Унаа менен жол (км)',
    ru: 'Расстояние на авто (км)',
    tr: 'Araçla Mesafe (km)',
  },
  {
    ky: 'Күндүн сүрөттөрү',
    ru: 'Фотографии дня',
    tr: 'Günün Fotoğrafları',
  },
  {
    ky: 'Пункт кошуу',
    ru: 'Добавить пункт',
    tr: 'Madde Ekle',
  },
  {
    ky: 'Кошумча кызмат кошуу',
    ru: 'Добавить услугу',
    tr: 'Ekstra Hizmet Ekle',
  },
  {
    ky: 'Кызмат активдүү',
    ru: 'Услуга активна',
    tr: 'Hizmet Aktif',
  },
  {
    ky: 'Даяр',
    ru: 'Готово',
    tr: 'Tamam',
  },

  // ── Destinations & Travel Hubs ──
  {
    ky: 'Багытты түзөтүү',
    ru: 'Редактировать направление',
    tr: 'Destinasyonu Düzenle',
  },
  {
    ky: 'Жаңы багыт кошуу',
    ru: 'Добавить новое направление',
    tr: 'Yeni Destinasyon Ekle',
  },
  {
    ky: 'Саякат борборун түзөтүү',
    ru: 'Редактировать туристический центр',
    tr: 'Seyahat Merkezini Düzenle',
  },
  {
    ky: 'Жаңы саякат борборун кошуу',
    ru: 'Добавить туристический центр',
    tr: 'Yeni Seyahat Merkezi Ekle',
  },
  {
    ky: 'Желек (Emoji)',
    ru: 'Флаг (Emoji)',
    tr: 'Bayrak (Emoji)',
  },
  {
    ky: 'Желек (Эмодзи)',
    ru: 'Флаг (Эмодзи)',
    tr: 'Bayrak (Emoji)',
  },
  {
    ky: 'Өлкөнүн аталышы',
    ru: 'Название страны',
    tr: 'Ülke Adı',
  },
  {
    ky: 'Өлкөнүн аталышы *',
    ru: 'Название страны *',
    tr: 'Ülke Adı *',
  },
  {
    ky: 'Башкы сүрөт (Обложка)',
    ru: 'Обложка (фото)',
    tr: 'Kapak Fotoğrafı',
  },
  {
    ky: 'Башкы сүрөт',
    ru: 'Обложка (фото)',
    tr: 'Kapak Fotoğrafı',
  },
  {
    ky: 'Сүрөт жүктөө (R2)',
    ru: 'Загрузить фото (R2)',
    tr: 'Fotoğraf Yükle (R2)',
  },
  {
    ky: 'Сүрөт жүктөө',
    ru: 'Загрузить фото',
    tr: 'Fotoğraf Yükle',
  },
  {
    ky: 'Сүрөттөлүшү (Description)',
    ru: 'Описание (Description)',
    tr: 'Açıklama (Description)',
  },
  {
    ky: 'Борбору / Хаб',
    ru: 'Столица / Хаб',
    tr: 'Başkent / Merkez',
  },
  {
    ky: 'Ылайыктуу мезгил',
    ru: 'Лучший сезон',
    tr: 'En Uygun Sezon',
  },
  {
    ky: 'Жаратылышы / Ландшафт',
    ru: 'Природа / Ландшафт',
    tr: 'Doğal Yapı / Coğrafya',
  },
  {
    ky: 'Негизги жерлер (кыскача)',
    ru: 'Главные места (кратко)',
    tr: 'Öne Çıkanlar (Özet Metin)',
  },
  {
    ky: 'Көрүнүктүү туристтик жерлер (Highlight Tags / Chips)',
    ru: 'Популярные места (Теги / Чипы)',
    tr: 'Öne Çıkan Turistik Yerler (Highlight Tags / Chips)',
  },
  {
    ky: 'Сайтта тег катары көрүнөт',
    ru: 'Отображается на сайте в виде тегов',
    tr: 'Sitede yuvarlak etiket (chip) olarak görünür',
  },
  {
    ky: 'Сайтта көрүнөт (Активдүү)',
    ru: 'Опубликовано (на сайте)',
    tr: 'Yayında (Sitede Görünür)',
  },
  {
    ky: 'Сайтта активдүү',
    ru: 'Активно на сайте',
    tr: 'Sitede aktif',
  },
  {
    ky: 'Жашыруун',
    ru: 'Скрыто',
    tr: 'Gizli',
  },
  {
    ky: 'Багыттар жүктөлүүдө...',
    ru: 'Загрузка направлений...',
    tr: 'Destinasyonlar yükleniyor...',
  },
  {
    ky: 'Багыттар табылган жок',
    ru: 'Направления не найдены',
    tr: 'Destinasyon bulunamadı',
  },
  {
    ky: 'Багыт өчүрүлдү!',
    ru: 'Направление удалено!',
    tr: 'Destinasyon silindi!',
  },
  {
    ky: 'Багыт ийгиликтүү жаңыртылды!',
    ru: 'Направление успешно обновлено!',
    tr: 'Destinasyon başarıyla güncellendi!',
  },
  {
    ky: 'Сактоо оңунан чыккан жок',
    ru: 'Ошибка сохранения',
    tr: 'Kaydetme işlemi başarısız',
  },
  {
    ky: 'Багыттар баракчасынын башындагы аталыш, түшүндүрмө жана 4 артыкчылык',
    ru: 'Заголовок, описание и 4 преимущества на странице направлений',
    tr: 'Destinasyonlar sayfasının en üstündeki başlık, açıklama ve 4 özellik alanı',
  },
  {
    ky: 'Башкы бөлүм (Hero Header) жана Артыкчылыктар',
    ru: 'Шапка страницы (Hero Header) & Преимущества',
    tr: 'Sayfa Üst Bölümü (Hero Header) & Özellikler',
  },
  {
    ky: 'Сактоо жана жарыялоо',
    ru: 'Сохранить и опубликовать',
    tr: 'Kaydet ve Canlıda Yayınla',
  },
  {
    ky: 'Түзөтүлүүчү тил:',
    ru: 'Язык редактирования:',
    tr: 'Düzenlenen Dil:',
  },
  {
    ky: 'Саякат хабдарынын карталары',
    ru: 'Карточки туристических центров',
    tr: 'Seyahat Merkezi Kartları',
  },
  {
    ky: 'Жаңы хаб кошуу',
    ru: 'Добавить туристический центр',
    tr: 'Yeni Merkez Ekle',
  },
  {
    ky: 'Аталышты сактоо',
    ru: 'Сохранить заголовок',
    tr: 'Başlığı Kaydet',
  },

  // ── Tour Details & Day Photos Dropzone ──
  {
    ky: 'Бул күнгө сүрөт кошуу үчүн бул жерди басыңыз',
    ru: 'Нажмите сюда, чтобы добавить фото для этого дня',
    tr: 'Bu güne fotoğraf eklemek için buraya tıklayın',
  },
  {
    ky: 'Бир эле учурда бир нече сүрөт тандасаңыз болот (Компьютерден тандоо)',
    ru: 'Можно выбрать сразу несколько фото (с компьютера)',
    tr: 'Aynı anda birden fazla fotoğraf seçebilirsiniz (Bilgisayardan)',
  },
  {
    ky: 'Сүрөттөрдү тандоо',
    ru: 'Выбрать фото',
    tr: 'Fotoğraf seç',
  },
  {
    ky: 'Жүктөө алдын ала көрүнүшү',
    ru: 'Предпросмотр перед загрузкой',
    tr: 'Yükleme önizlemesi',
  },
  {
    ky: 'Сүрөттөрдү жүктөө',
    ru: 'Загрузить фотографии',
    tr: 'Fotoğrafları yükle',
  },
  {
    ky: 'Сүрөттөрдү азыр жүктөө',
    ru: 'Загрузить фото сейчас',
    tr: 'Fotoğrafları şimdi yükle',
  },
  {
    ky: 'Серверге жүктөлүүдө...',
    ru: 'Загрузка на сервер...',
    tr: 'Sunucuya yükleniyor...',
  },
  {
    ky: 'Солго жылдыруу',
    ru: 'Сдвинуть влево',
    tr: 'Sola kaydır',
  },
  {
    ky: 'Оңго жылдыруу',
    ru: 'Сдвинуть вправо',
    tr: 'Sağa kaydır',
  },
  {
    ky: 'Тазалоо',
    ru: 'Очистить',
    tr: 'Temizle',
  },
  {
    ky: 'Күндүн сүрөттөрү',
    ru: 'Фотографии дня',
    tr: 'Günün Fotoğrafları',
  },
  {
    ky: 'Түнөөчү жер / Мейманкана',
    ru: 'Ночлег / Отель',
    tr: 'Konaklama / Otel',
  },
  {
    ky: 'Бийиктик (м)',
    ru: 'Высота над уровнем моря (м)',
    tr: 'Rakım (m)',
  },
  {
    ky: 'Жөө басуу аралыгы (км)',
    ru: 'Пешая дистанция (км)',
    tr: 'Yürüyüş Mesafesi (km)',
  },
  {
    ky: 'Унаа менен жол (км)',
    ru: 'Расстояние на авто (км)',
    tr: 'Araçla Mesafe (km)',
  },

  // ── Dream Tour CMS & Builder ──
  {
    ky: '✨ Dream Tour (Конструктор)',
    ru: '✨ Тур мечты (Конструктор)',
    tr: '✨ Hayal Turu (Oluşturucu)',
  },
  {
    ky: 'Түшкөн сурамдар',
    ru: 'Входящие заявки',
    tr: 'Gelen Talepler',
  },
  {
    ky: 'Баракчанын мазмуну & Конструктор (CMS)',
    ru: 'Контент страницы и Конструктор (CMS)',
    tr: 'Sayfa İçeriği & Oluşturucu (CMS)',
  },
  {
    ky: 'Тилди тандоо жана Авто-Которуу',
    ru: 'Выбор языка и авто-перевод',
    tr: 'Dil Seçimi ve Otomatik Çeviri',
  },
  {
    ky: 'Адегенде Кыргызча толтуруп, андан соң бир баскыч менен 4 тилге автоматтык которуп коюңуз.',
    ru: 'Сначала заполните на одном языке, затем одной кнопкой переведите на все 4 языка.',
    tr: 'Önce tek bir dilde doldurun, ardından tek butonla 4 dile otomatik çevirin.',
  },
  {
    ky: 'Кантип иштейт:',
    ru: 'Как это работает:',
    tr: 'Nasıl çalışır:',
  },
  {
    ky: '✨ 4 Тилге Авто-Которуу',
    ru: '✨ Авто-перевод на 4 языка',
    tr: '✨ 4 Dile Otomatik Çevir',
  },
  {
    ky: '1. Башкы баннер (Hero Header)',
    ru: '1. Главный баннер (Hero Header)',
    tr: '1. Ana Başlık (Hero Header)',
  },
  {
    ky: 'Энбелги (Badge)',
    ru: 'Бейдж (Badge)',
    tr: 'Rozet (Badge)',
  },
  {
    ky: 'Негизги аталышы (Main Title)',
    ru: 'Основной заголовок (Main Title)',
    tr: 'Ana Başlık (Main Title)',
  },
  {
    ky: 'Түшүндүрмөсү (Subtitle / Description)',
    ru: 'Подзаголовок / Описание (Subtitle)',
    tr: 'Alt Başlık / Açıklama (Subtitle)',
  },
  {
    ky: '2. Навигация жана Прогресс баскычтары (Navigation & Progress)',
    ru: '2. Навигация и прогресс (Navigation & Progress)',
    tr: '2. Navigasyon ve İlerleme (Navigation & Progress)',
  },
  {
    ky: '"Артка" баскычы',
    ru: 'Кнопка "Назад"',
    tr: '"Geri" Butonu',
  },
  {
    ky: '"Кийинки кадам" баскычы',
    ru: 'Кнопка "Следующий шаг"',
    tr: '"Sonraki Adım" Butonu',
  },
  {
    ky: '"Кадам" сөзү',
    ru: 'Слово "Шаг"',
    tr: '"Adım" Kelimesi',
  },
  {
    ky: '"ичинен" сөзү (of / /)',
    ru: 'Слово "из" (of / /)',
    tr: '"/" Kelimesi (of / /)',
  },
  {
    ky: '"Аяктады" тексти (Completed)',
    ru: 'Текст "Завершено" (Completed)',
    tr: '"Tamamlandı" Metni (Completed)',
  },
  {
    ky: '3. Тур куруучунун 8 кадамы жана суроолору (8 Steps Builder)',
    ru: '3. 8 шагов и вопросов конструктора тура (8 Steps Builder)',
    tr: '3. Tur Oluşturucunun 8 Adımı ve Soruları (8 Steps Builder)',
  },
  {
    ky: 'Кадам энбелгиси (Question Tag)',
    ru: 'Тег вопроса (Question Tag)',
    tr: 'Soru Etiketi (Question Tag)',
  },
  {
    ky: 'Суроонун аталышы (Question Title)',
    ru: 'Текст вопроса (Question Title)',
    tr: 'Soru Başlığı (Question Title)',
  },
  {
    ky: '4. Эмне үчүн биз менен? (Why Plan With Us)',
    ru: '4. Почему выбирают нас? (Why Plan With Us)',
    tr: '4. Neden Bizimle? (Why Plan With Us)',
  },
  {
    ky: 'Баштапкы 4 тил',
    ru: 'Сброс на 4 языка',
    tr: 'Fabrika Ayarları',
  },

  // ── Attractions Table & Modal ──
  {
    ky: 'Сайттагы ирети (Sort Order)',
    ru: 'Порядок на сайте (Sort Order)',
    tr: 'Sitedeki Sırası (Sort Order)',
  },
  {
    ky: 'Тур бейджи (Tour Badge)',
    ru: 'Бейдж тура (Tour Badge)',
    tr: 'Tur Rozeti (Tour Badge)',
  },
  {
    ky: 'Тур шилтемеси (Tour Link)',
    ru: 'Ссылка на тур (Tour Link)',
    tr: 'Tur Bağlantısı (Tour Link)',
  },
  {
    ky: 'Тур шилтемеси (Tour Link) — оңой тандоо:',
    ru: 'Ссылка на тур (Tour Link) — удобный выбор:',
    tr: 'Tur Bağlantısı (Tour Link) — Kolay Seçim:',
  },
  {
    ky: 'Шилтемени ачып көрүү ↗',
    ru: 'Открыть ссылку ↗',
    tr: 'Bağlantıyı Aç ↗',
  },
  {
    ky: 'Шилтеме дареги:',
    ru: 'Адрес ссылки:',
    tr: 'Bağlantı adresi:',
  },
  {
    ky: 'Сайттын Favicon белгиси (Браузер вкладкасындагы логотип)',
    ru: 'Favicon сайта (Логотип во вкладке браузера)',
    tr: 'Site Favicon Simgesi (Tarayıcı Sekmesi Logosu)',
  },
  {
    ky: 'Браузердин вкладкасында, кыстармаларда (закладка) жана мобилдик телефондо көрүнүүчү чарчы сөлөкөт.',
    ru: 'Квадратный значок, отображаемый во вкладке браузера, закладках и на мобильных устройствах.',
    tr: 'Tarayıcı sekmesinde, yer imlerinde ve mobilde görünen kare simge.',
  },
  {
    ky: 'Браузер вкладкасында кандай чыгат?',
    ru: 'Как отображается во вкладке браузера?',
    tr: 'Tarayıcı sekmesinde nasıl görünür?',
  },
  {
    ky: 'Faviconду алмаштыруу',
    ru: 'Заменить Favicon',
    tr: 'Favicon Değiştir',
  },
  {
    ky: 'Компьютерден Favicon тандоо',
    ru: 'Выбрать Favicon с компьютера',
    tr: 'Bilgisayardan Favicon Seç',
  },
  {
    ky: 'Чарчы PNG же ICO форматы (1:1 катыш)',
    ru: 'Квадратный формат PNG или ICO (соотношение 1:1)',
    tr: 'Kare PNG veya ICO formatı (1:1 oran)',
  },
  {
    ky: 'Faviconдун түз шилтемеси (URL)',
    ru: 'Прямая ссылка на Favicon (URL)',
    tr: 'Favicon Doğrudan Bağlantısı (URL)',
  },
  {
    ky: '4 тилдеги котормосу:',
    ru: 'Перевод на 4 языка:',
    tr: '4 Dildeki Çevirisi:',
  },
  {
    ky: 'Көрүнүктүү жердин сүрөттөрү',
    ru: 'Фотографии достопримечательности',
    tr: 'Gezilecek Yerin Fotoğrafları',
  },
  {
    ky: 'Көрүнүктүү жер кошуу',
    ru: 'Добавить достопримечательность',
    tr: 'Gezilecek Yer Ekle',
  },
  {
    ky: 'Көрүнүктүү жерди оңдоо',
    ru: 'Редактировать достопримечательность',
    tr: 'Gezilecek Yeri Düzenle',
  },

  // ── Sidebar & Common Actions ──
  {
    ky: 'Башкы панель',
    ru: 'Панель управления',
    tr: 'Kontrol Paneli',
  },
  {
    ky: '👥 Group Tours (Топтук)',
    ru: '👥 Групповые туры (Group)',
    tr: '👥 Grup Turları (Grup)',
  },
  {
    ky: '👤 Private Tours (Жеке)',
    ru: '👤 Индивидуальные туры (Private)',
    tr: '👤 Özel Turlar (Kişiye Özel)',
  },
  {
    ky: '🔥 Скидкадагы турлар',
    ru: '🔥 Туры со скидкой',
    tr: '🔥 İndirimli Turlar',
  },
  {
    ky: 'Маршрут жана деталдар',
    ru: 'Маршруты и детали',
    tr: 'Güzergah ve Detaylar',
  },
  {
    ky: 'Чыгуу даталары',
    ru: 'Даты выездов',
    tr: 'Hareket Tarihleri',
  },
  {
    ky: 'Брондоолор',
    ru: 'Бронирования',
    tr: 'Rezervasyonlar',
  },
  {
    ky: 'Сурамдар & Билдирүүлөр',
    ru: 'Заявки и сообщения',
    tr: 'Talepler ve Mesajlar',
  },
  {
    ky: 'Сын-пикирлер',
    ru: 'Отзывы',
    tr: 'Müşteri Yorumları',
  },
  {
    ky: 'Гиддер жана команда',
    ru: 'Гиды и команда',
    tr: 'Rehberler ve Ekip',
  },
  {
    ky: 'Көрүнүктүү жерлер',
    ru: 'Достопримечательности',
    tr: 'Gezilecek Yerler',
  },
  {
    ky: 'Багыттар (Destinations)',
    ru: 'Направления (Destinations)',
    tr: 'Destinasyonlar (Destinations)',
  },
  {
    ky: 'Сайт контенти & Жөндөөлөр',
    ru: 'Контент сайта и настройки',
    tr: 'Site İçeriği ve Ayarlar',
  },
  {
    ky: 'Башкаруу менюсу',
    ru: 'Меню управления',
    tr: 'Yönetim Menüsü',
  },
  {
    ky: 'Сайтка өтүү',
    ru: 'Перейти на сайт',
    tr: 'Siteye Git',
  },
  {
    ky: 'Сактоо',
    ru: 'Сохранить',
    tr: 'Kaydet',
  },
  {
    ky: 'Сакталууда...',
    ru: 'Сохранение...',
    tr: 'Kaydediliyor...',
  },
  {
    ky: 'Жокко чыгаруу',
    ru: 'Отмена',
    tr: 'İptal',
  },
  {
    ky: 'Өчүрүү',
    ru: 'Удалить',
    tr: 'Sil',
  },
  {
    ky: 'Оңдоо',
    ru: 'Редактировать',
    tr: 'Düzenle',
  },
  {
    ky: 'Кошуу',
    ru: 'Добавить',
    tr: 'Ekle',
  },
  {
    ky: 'Жаңылоо',
    ru: 'Обновить',
    tr: 'Yenile',
  },
  {
    ky: 'Активдүү',
    ru: 'Активный',
    tr: 'Aktif',
  },
  {
    ky: 'Жашыруун',
    ru: 'Скрыто',
    tr: 'Gizli',
  },
]

// Build fast normalized lookup tables
const NORM_LOOKUP = new Map()

function normKey(s) {
  if (!s) return ''
  return String(s).trim().replace(/\s+/g, ' ').toLowerCase()
}

ADMIN_DOM_MAP.forEach((item) => {
  const kKy = normKey(item.ky)
  const kRu = normKey(item.ru)
  const kTr = normKey(item.tr)
  if (kKy) NORM_LOOKUP.set(kKy, item)
  if (kRu) NORM_LOOKUP.set(kRu, item)
  if (kTr) NORM_LOOKUP.set(kTr, item)
})

const AdminLanguageContext = createContext({
  adminLang: 'ky',
  setAdminLang: () => {},
  t: (key, fallback = '') => fallback || key,
  languages: ADMIN_LANGUAGES,
})

export function AdminLanguageProvider({ children }) {
  const [adminLang, setAdminLangState] = useState(() => {
    try {
      const stored = localStorage.getItem('elaman_admin_lang')
      if (stored && (stored === 'ky' || stored === 'ru' || stored === 'tr')) {
        return stored
      }
      const siteStored = localStorage.getItem('elaman_lang')
      if (siteStored && (siteStored === 'ky' || siteStored === 'ru' || siteStored === 'tr')) {
        return siteStored
      }
    } catch (_) {}
    return 'ky'
  })

  function setAdminLang(code) {
    if (code !== 'ky' && code !== 'ru' && code !== 'tr') return
    setAdminLangState(code)
    try {
      localStorage.setItem('elaman_admin_lang', code)
      window.dispatchEvent(new CustomEvent('admin-lang-changed', { detail: { lang: code } }))
    } catch (_) {}
  }

  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === 'elaman_admin_lang' && e.newValue) {
        if (['ky', 'ru', 'tr'].includes(e.newValue)) {
          setAdminLangState(e.newValue)
        }
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  // Automatic DOM Translator for Admin UI Chrome
  const isTranslatingRef = useRef(false)

  useEffect(() => {
    if (typeof document === 'undefined') return

    function translateDomTree() {
      if (isTranslatingRef.current) return
      isTranslatingRef.current = true

      try {
        const root = document.getElementById('root') || document.body
        if (!root) return

        // 1. Text Nodes Walker (Translates between KY, RU, and TR symmetrically)
        const walker = document.createTreeWalker(
          root,
          NodeFilter.SHOW_TEXT,
          {
            acceptNode(node) {
              const p = node.parentElement
              if (!p) return NodeFilter.FILTER_REJECT
              const tag = p.tagName
              if (
                tag === 'SCRIPT' ||
                tag === 'STYLE' ||
                tag === 'NOSCRIPT' ||
                tag === 'CODE' ||
                tag === 'PRE' ||
                tag === 'TEXTAREA'
              ) {
                return NodeFilter.FILTER_REJECT
              }
              // Skip user data inputs or excluded sections
              if (p.closest('[data-no-i18n]') || p.closest('.lang-selector-exclude')) {
                return NodeFilter.FILTER_REJECT
              }
              if (!node.nodeValue || !node.nodeValue.trim()) {
                return NodeFilter.FILTER_REJECT
              }
              return NodeFilter.FILTER_ACCEPT
            },
          }
        )

        const textNodes = []
        while (walker.nextNode()) {
          textNodes.push(walker.currentNode)
        }

        for (const node of textNodes) {
          const currentVal = node.nodeValue || ''
          const trimmedVal = currentVal.trim()

          // Do NOT touch pure numbers, counts in parentheses, e.g. "(3)", "0", "$1,200"
          if (/^\s*\(?\s*[\d,.]+\s*\)?\s*$/.test(trimmedVal)) {
            continue
          }

          if (node._origAdminText === undefined || (node._lastSetTrText !== undefined && node.nodeValue !== node._lastSetTrText)) {
            node._origAdminText = currentVal
          }

          const raw = node._origAdminText
          const trimmed = raw.trim()
          if (!trimmed) continue

          // 1. Handle regex for "Ирети: #X"
          const sortOrderMatch = trimmedVal.match(/^Ирети:\s*#(\d+)$/i) || trimmed.match(/^Ирети:\s*#(\d+)$/i)
          if (sortOrderMatch) {
            const num = sortOrderMatch[1]
            let trText = `Ирети: #${num}`
            if (adminLang === 'ru') trText = `Порядок: #${num}`
            if (adminLang === 'tr') trText = `Sıra: #${num}`
            if (node.nodeValue !== trText) {
              node.nodeValue = trText
              node._adminTranslated = true
            }
            continue
          }

          // 2. Handle regex for "X фото"
          const photoMatch = trimmedVal.match(/^(\d+)\s+фото$/i) || trimmed.match(/^(\d+)\s+фото$/i)
          if (photoMatch) {
            const count = photoMatch[1]
            let trText = `${count} фото`
            if (adminLang === 'tr') trText = `${count} fotoğraf`
            if (node.nodeValue !== trText) {
              node.nodeValue = trText
              node._adminTranslated = true
            }
            continue
          }

          // 7. Handle regex for "{N} күн"
          const daysMatch = trimmedVal.match(/^([0-9]+)\s+күн$/i) || trimmed.match(/^([0-9]+)\s+күн$/i)
          if (daysMatch) {
            const days = daysMatch[1]
            let trText = `${days} күн`
            if (adminLang === 'ru') trText = `${days} дн.`
            if (adminLang === 'tr') trText = `${days} gün`
            if (node.nodeValue !== trText) {
              node.nodeValue = trText
              node._adminTranslated = true
            }
            continue
          }

          // 8. Handle regex for "{N} брондоо ({M} турист)"
          const bookTurMatch = trimmedVal.match(/^(?:·\s*📦\s*)?([0-9]+)\s+брондоо\s*\(([0-9]+)\s+турист\)$/i) || trimmed.match(/^(?:·\s*📦\s*)?([0-9]+)\s+брондоо\s*\(([0-9]+)\s+турист\)$/i)
          if (bookTurMatch) {
            const b = bookTurMatch[1]
            const tC = bookTurMatch[2]
            let trText = `· 📦 ${b} брондоо (${tC} турист)`
            if (adminLang === 'ru') trText = `· 📦 ${b} бронир. (${tC} туристов)`
            if (adminLang === 'tr') trText = `· 📦 ${b} rezervasyon (${tC} turist)`
            if (node.nodeValue !== trText) {
              node.nodeValue = trText
              node._adminTranslated = true
            }
            continue
          }

          // 9. Handle regex for "Үнөмдөө: {amount}"
          const savingMatch = trimmedVal.match(/^Үнөмдөө:\s*(.+)$/i) || trimmed.match(/^Үнөмдөө:\s*(.+)$/i)
          if (savingMatch) {
            const amt = savingMatch[1]
            let trText = `Үнөмдөө: ${amt}`
            if (adminLang === 'ru') trText = `Экономия: ${amt}`
            if (adminLang === 'tr') trText = `Tasarruf: ${amt}`
            if (node.nodeValue !== trText) {
              node.nodeValue = trText
              node._adminTranslated = true
            }
            continue
          }

          // 10. Handle "🏆 Топ #1 Хит сатуу"
          if (/^🏆\s*Топ\s*#1\s*Хит\s*сатуу$/i.test(trimmedVal) || /^🏆\s*Топ\s*#1\s*Хит\s*сатуу$/i.test(trimmed)) {
            let trText = '🏆 Топ #1 Хит сатуу'
            if (adminLang === 'ru') trText = '🏆 Топ #1 Хит продаж'
            if (adminLang === 'tr') trText = '🏆 #1 En Çok Satan'
            if (node.nodeValue !== trText) {
              node.nodeValue = trText
              node._adminTranslated = true
            }
            continue
          }

          // 11. Handle "🔥 Топ #{rank}"
          const rankMatch = trimmedVal.match(/^🔥\s*Топ\s*#([0-9]+)$/i) || trimmed.match(/^🔥\s*Топ\s*#([0-9]+)$/i)
          if (rankMatch) {
            const rank = rankMatch[1]
            let trText = `🔥 Топ #${rank}`
            if (adminLang === 'ru') trText = `🔥 Топ #${rank}`
            if (adminLang === 'tr') trText = `🔥 Çok Satan #${rank}`
            if (node.nodeValue !== trText) {
              node.nodeValue = trText
              node._adminTranslated = true
            }
            continue
          }

          // 12. Handle "JPG, PNG же WebP · 10 сүрөткө чейин · "
          const webpMatch = trimmedVal.match(/^JPG,\s*PNG\s*же\s*WebP\s*[·•]\s*10\s*сүрөткө\s*чейин\s*[·•]?\s*$/i) ||
                            trimmed.match(/^JPG,\s*PNG\s*же\s*WebP\s*[·•]\s*10\s*сүрөткө\s*чейин\s*[·•]?\s*$/i) ||
                            trimmedVal.match(/^JPG,\s*PNG\s*или\s*WebP\s*[·•]\s*до\s*10\s*фото\s*[·•]?\s*$/i) ||
                            trimmed.match(/^JPG,\s*PNG\s*или\s*WebP\s*[·•]\s*до\s*10\s*фото\s*[·•]?\s*$/i)
          if (webpMatch) {
            let trText = 'JPG, PNG же WebP · 10 сүрөткө чейин · '
            if (adminLang === 'ru') trText = 'JPG, PNG или WebP · до 10 фото · '
            if (adminLang === 'tr') trText = 'JPG, PNG veya WebP · 10 fotoğrafa kadar · '
            if (node.nodeValue !== trText) {
              node.nodeValue = trText
              node._adminTranslated = true
            }
            continue
          }

          const entry = NORM_LOOKUP.get(normKey(trimmed)) || NORM_LOOKUP.get(normKey(trimmedVal))
          if (entry) {
            const target = entry[adminLang] || entry.ky || raw
            const leading = currentVal.match(/^\s*/)[0]
            const trailing = currentVal.match(/\s*$/)[0]
            const nextVal = leading + target + trailing
            if (node.nodeValue !== nextVal) {
              node.nodeValue = nextVal
              node._adminTranslated = true
              node._lastSetTrText = nextVal
            }
          } else if (node._adminTranslated && node._origAdminText !== undefined) {
            node.nodeValue = node._origAdminText
            node._adminTranslated = false
            node._lastSetTrText = node._origAdminText
          }
        }

        // 2. Select Options
        root.querySelectorAll('select option').forEach((opt) => {
          const text = (opt.textContent || '').trim()
          if (opt._origAdminText === undefined) {
            opt._origAdminText = opt.textContent || ''
          }
          const raw = opt._origAdminText.trim()
          const entry = NORM_LOOKUP.get(normKey(raw)) || NORM_LOOKUP.get(normKey(text))
          if (entry) {
            const target = entry[adminLang] || entry.ky || raw
            if (opt.textContent !== target) {
              opt.textContent = target
              opt._adminTranslated = true
            }
          } else if (opt._adminTranslated && opt._origAdminText !== undefined) {
            opt.textContent = opt._origAdminText
            opt._adminTranslated = false
          }
        })

        // 3. Input & Textarea Placeholders
        root.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((el) => {
          const ph = (el.getAttribute('placeholder') || '').trim()
          if (el._origAdminPlaceholder === undefined) {
            el._origAdminPlaceholder = el.getAttribute('placeholder') || ''
          }
          const raw = el._origAdminPlaceholder.trim()
          const entry = NORM_LOOKUP.get(normKey(raw)) || NORM_LOOKUP.get(normKey(ph))
          if (entry) {
            const target = entry[adminLang] || entry.ky || raw
            if (el.getAttribute('placeholder') !== target) {
              el.setAttribute('placeholder', target)
              el._adminTranslated = true
            }
          } else if (el._adminTranslated && el._origAdminPlaceholder !== undefined) {
            el.setAttribute('placeholder', el._origAdminPlaceholder)
            el._adminTranslated = false
          }
        })

        // 4. Buttons and Links [title]
        root.querySelectorAll('[title]').forEach((el) => {
          const tVal = (el.getAttribute('title') || '').trim()
          if (el._origAdminTitle === undefined) {
            el._origAdminTitle = el.getAttribute('title') || ''
          }
          const raw = el._origAdminTitle.trim()
          const entry = NORM_LOOKUP.get(normKey(raw)) || NORM_LOOKUP.get(normKey(tVal))
          if (entry) {
            const target = entry[adminLang] || entry.ky || raw
            if (el.getAttribute('title') !== target) {
              el.setAttribute('title', target)
              el._adminTranslated = true
            }
          } else if (el._adminTranslated && el._origAdminTitle !== undefined) {
            el.setAttribute('title', el._origAdminTitle)
            el._adminTranslated = false
          }
        })
      } finally {
        isTranslatingRef.current = false
      }
    }

    // Run immediately
    translateDomTree()

    // Mutation Observer with debounce
    let timeoutId = null
    const observer = new MutationObserver(() => {
      if (timeoutId) clearTimeout(timeoutId)
      timeoutId = setTimeout(translateDomTree, 40)
    })

    const root = document.getElementById('root') || document.body
    if (root) {
      observer.observe(root, { childList: true, subtree: true })
    }

    return () => {
      observer.disconnect()
      if (timeoutId) clearTimeout(timeoutId)
    }
  }, [adminLang])

  function t(key, fallback = '') {
    const dict = ADMIN_DICTIONARY[adminLang] || ADMIN_DICTIONARY.ky
    if (dict && dict[key] !== undefined) {
      return dict[key]
    }
    const defaultDict = ADMIN_DICTIONARY.ky
    if (defaultDict && defaultDict[key] !== undefined) {
      return defaultDict[key]
    }
    return fallback || key
  }

  return (
    <AdminLanguageContext.Provider
      value={{
        adminLang,
        setAdminLang,
        t,
        languages: ADMIN_LANGUAGES,
      }}
    >
      {children}
    </AdminLanguageContext.Provider>
  )
}

export function useAdminLang() {
  return useContext(AdminLanguageContext)
}
