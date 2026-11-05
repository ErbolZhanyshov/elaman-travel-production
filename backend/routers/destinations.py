from __future__ import annotations

import json
import re
import unicodedata
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime
from typing import Any, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models.destination import Destination
from models.setting import SiteSetting
from models.travel_hub import TravelHub
from models.setting import SiteSetting
from models.travel_hub import TravelHub
from schemas.destination import (
    BenefitItem,
    DestinationAutoTranslateRequest,
    DestinationAutoTranslateResponse,
    DestinationCreate,
    DestinationItem,
    DestinationListResponse,
    DestinationPageAutoTranslateRequest,
    DestinationPageAutoTranslateResponse,
    DestinationPageConfigResponse,
    DestinationPageConfigUpdateRequest,
    DestinationPageContent,
    DestinationUpdate,
)
from schemas.travel_hub import (
    TravelHubCreate,
    TravelHubItem,
    TravelHubUpdate,
    TravelHubsHeader,
    TravelHubsResponse,
)
from security import require_admin
from routers.translations import (
    apply_glossary_fixes,
    google_translate_single,
    offline_glossary_translate,
)

router = APIRouter(prefix="/destinations", tags=["Destinations"])

DESTINATIONS_CONFIG_KEY = "destinations_page_config"

DEFAULT_PAGE_CONFIG: dict[str, Any] = {
    "is_published": True,
    "has_unpublished_changes": False,
    "last_published_at": None,
    "active": {
        "badge": "Central Asia Destinations",
        "title": "Destinations",
        "description": "Choose a country and discover the incredible diversity of Central Asia — from high alpine passes to ancient Silk Road oasis cities",
        "section_badge": "Signature Lands",
        "section_title": "Where Will Your Journey Take You?",
        "benefits": [
            {
                "id": "ben-1",
                "icon": "🏔️",
                "text": "3 Unique Countries",
                "translations": {
                    "ky": "3 өзгөчө өлкө",
                    "en": "3 Unique Countries",
                    "ru": "3 уникальные страны",
                    "tr": "3 Benzersiz Ülke",
                },
            },
            {
                "id": "ben-2",
                "icon": "🧭",
                "text": "Local Native Guides",
                "translations": {
                    "ky": "Жергиликтүү эксперт гиддер",
                    "en": "Local Native Guides",
                    "ru": "Местные опытные гиды",
                    "tr": "Yerel Uzman Rehberler",
                },
            },
            {
                "id": "ben-3",
                "icon": "📋",
                "text": "Visa & Border Support",
                "translations": {
                    "ky": "Виза жана чек ара колдоосу",
                    "en": "Visa & Border Support",
                    "ru": "Визовая и пограничная поддержка",
                    "tr": "Vize ve Sınır Desteği",
                },
            },
            {
                "id": "ben-4",
                "icon": "🚙",
                "text": "Cross-Border Expeditions",
                "translations": {
                    "ky": "Өлкөлөр аралык экспедициялар",
                    "en": "Cross-Border Expeditions",
                    "ru": "Трансграничные экспедиции",
                    "tr": "Sınır Ötesi Seferler",
                },
            },
        ],
        "translations": {
            "ky": {
                "badge": "Борбордук Азиянын багыттары",
                "title": "Багыттар",
                "description": "Өлкөнү тандап, Борбордук Азиянын укмуштуудай ар түрдүүлүгүн ачыңыз — бийик альп ашууларынан байыркы Жибек Жолунун оазис шаарларына чейин",
                "section_badge": "Өзгөчө аймактар",
                "section_title": "Сиздин саякатыңыз кайда алып барат?",
            },
            "en": {
                "badge": "Central Asia Destinations",
                "title": "Destinations",
                "description": "Choose a country and discover the incredible diversity of Central Asia — from high alpine passes to ancient Silk Road oasis cities",
                "section_badge": "Signature Lands",
                "section_title": "Where Will Your Journey Take You?",
            },
            "ru": {
                "badge": "Направления Центральной Азии",
                "title": "Направления",
                "description": "Выберите страну и откройте невероятное разнообразие Центральной Азии — от альпийских перевалов до древних оазисов Шелкового пути",
                "section_badge": "Уникальные земли",
                "section_title": "Куда приведет ваше путешествие?",
            },
            "tr": {
                "badge": "Orta Asya Destinasyonları",
                "title": "Destinasyonlar",
                "description": "Bir ülke seçin ve Orta Asya'nın inanılmaz çeşitliliğini keşfedin — yüksek dağ geçitlerinden antik İpek Yolu vahalarına kadar",
                "section_badge": "Öne Çıkan Topraklar",
                "section_title": "Yolculuğunuz Sizi Nereye Götürecek?",
            },
        },
    },
    "draft": None,
}


def load_destinations_page_config(db: Session) -> dict:
    try:
        setting = db.execute(
            select(SiteSetting).where(SiteSetting.key == DESTINATIONS_CONFIG_KEY)
        ).scalars().first()
        if setting and setting.value:
            loaded = json.loads(setting.value)
            if isinstance(loaded, dict) and "active" in loaded:
                return loaded
    except Exception:
        pass
    return dict(DEFAULT_PAGE_CONFIG)


def save_destinations_page_config(db: Session, config_data: dict) -> None:
    value_str = json.dumps(config_data, ensure_ascii=False)
    try:
        setting = db.execute(
            select(SiteSetting).where(SiteSetting.key == DESTINATIONS_CONFIG_KEY)
        ).scalars().first()
        if setting:
            setting.value = value_str
        else:
            setting = SiteSetting(
                key=DESTINATIONS_CONFIG_KEY,
                value=value_str,
                description="Destinations Page Header & Benefits Configuration",
            )
            db.add(setting)
        db.commit()
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to save destinations page config: {e}")

DESTINATIONS_CONFIG_KEY = "destinations_page_config"

DEFAULT_PAGE_CONFIG: dict[str, Any] = {
    "is_published": True,
    "has_unpublished_changes": False,
    "last_published_at": None,
    "active": {
        "badge": "Central Asia Destinations",
        "title": "Destinations",
        "description": "Choose a country and discover the incredible diversity of Central Asia — from high alpine passes to ancient Silk Road oasis cities",
        "section_badge": "Signature Lands",
        "section_title": "Where Will Your Journey Take You?",
        "benefits": [
            {
                "id": "ben-1",
                "icon": "🏔️",
                "text": "3 Unique Countries",
                "translations": {
                    "ky": "3 өзгөчө өлкө",
                    "en": "3 Unique Countries",
                    "ru": "3 уникальные страны",
                    "tr": "3 Benzersiz Ülke",
                },
            },
            {
                "id": "ben-2",
                "icon": "🧭",
                "text": "Local Native Guides",
                "translations": {
                    "ky": "Жергиликтүү эксперт гиддер",
                    "en": "Local Native Guides",
                    "ru": "Местные опытные гиды",
                    "tr": "Yerel Uzman Rehberler",
                },
            },
            {
                "id": "ben-3",
                "icon": "📋",
                "text": "Visa & Border Support",
                "translations": {
                    "ky": "Виза жана чек ара колдоосу",
                    "en": "Visa & Border Support",
                    "ru": "Визовая и пограничная поддержка",
                    "tr": "Vize ve Sınır Desteği",
                },
            },
            {
                "id": "ben-4",
                "icon": "🚙",
                "text": "Cross-Border Expeditions",
                "translations": {
                    "ky": "Өлкөлөр аралык экспедициялар",
                    "en": "Cross-Border Expeditions",
                    "ru": "Трансграничные экспедиции",
                    "tr": "Sınır Ötesi Seferler",
                },
            },
        ],
        "translations": {
            "ky": {
                "badge": "Борбордук Азиянын багыттары",
                "title": "Багыттар",
                "description": "Өлкөнү тандап, Борбордук Азиянын укмуштуудай ар түрдүүлүгүн ачыңыз — бийик альп ашууларынан байыркы Жибек Жолунун оазис шаарларына чейин",
                "section_badge": "Өзгөчө аймактар",
                "section_title": "Сиздин саякатыңыз кайда алып барат?",
            },
            "en": {
                "badge": "Central Asia Destinations",
                "title": "Destinations",
                "description": "Choose a country and discover the incredible diversity of Central Asia — from high alpine passes to ancient Silk Road oasis cities",
                "section_badge": "Signature Lands",
                "section_title": "Where Will Your Journey Take You?",
            },
            "ru": {
                "badge": "Направления Центральной Азии",
                "title": "Направления",
                "description": "Выберите страну и откройте невероятное разнообразие Центральной Азии — от альпийских перевалов до древних оазисов Шелкового пути",
                "section_badge": "Уникальные земли",
                "section_title": "Куда приведет ваше путешествие?",
            },
            "tr": {
                "badge": "Orta Asya Destinasyonları",
                "title": "Destinasyonlar",
                "description": "Bir ülke seçin ve Orta Asya'nın inanılmaz çeşitliliğini keşfedin — yüksek dağ geçitlerinden antik İpek Yolu vahalarına kadar",
                "section_badge": "Öne Çıkan Topraklar",
                "section_title": "Yolculuğunuz Sizi Nereye Götürecek?",
            },
        },
    },
    "draft": None,
}


def load_destinations_page_config(db: Session) -> dict:
    try:
        setting = db.execute(
            select(SiteSetting).where(SiteSetting.key == DESTINATIONS_CONFIG_KEY)
        ).scalars().first()
        if setting and setting.value:
            loaded = json.loads(setting.value)
            if isinstance(loaded, dict) and "active" in loaded:
                return loaded
    except Exception:
        pass
    return dict(DEFAULT_PAGE_CONFIG)


def save_destinations_page_config(db: Session, config_data: dict) -> None:
    value_str = json.dumps(config_data, ensure_ascii=False)
    try:
        setting = db.execute(
            select(SiteSetting).where(SiteSetting.key == DESTINATIONS_CONFIG_KEY)
        ).scalars().first()
        if setting:
            setting.value = value_str
        else:
            setting = SiteSetting(
                key=DESTINATIONS_CONFIG_KEY,
                value=value_str,
                description="Destinations Page Header & Benefits Configuration",
            )
            db.add(setting)
        db.commit()
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to save destinations page config: {e}")

# Default 3 Central Asian Signature Destinations (Used as initial seed and offline fallback)
DEFAULT_DESTINATIONS = [
    {
        "id": 1,
        "slug": "kyrgyzstan",
        "name": "Kyrgyzstan",
        "flag": "🇰🇬",
        "flag_badge": "🇰🇬 Kyrgyzstan",
        "image_url": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&auto=format&fit=crop&q=80",
        "title": "Kyrgyzstan",
        "description": "The land of Celestial Mountains and authentic nomads. 93% covered by towering alpine peaks, turquoise high lakes Issyk-Kul and Son-Kul, and timeless yurt traditions.",
        "capital_hub": "Bishkek (FRU)",
        "best_season": "May – October",
        "landscape": "Alpine Lakes & Peaks",
        "top_highlights": "Issyk-Kul & Son-Kul",
        "highlight_tags": ["Issyk-Kul Lake", "Son-Kul (3,016m)", "Ala-Archa", "Karakol Gorge", "Skazka Canyon", "Jeti-Oguz"],
        "cta_text": "Explore Kyrgyzstan Tours",
        "cta_link": "group-tours.html?country=Kyrgyzstan",
        "is_active": True,
        "sort_order": 0,
        "translations": {
            "ky": {
                "name": "Кыргызстан",
                "title": "Кыргызстан",
                "description": "Теңир-Тоо жана нукура көчмөндөр өлкөсү. Аймагынын 93% бийик карлуу тоолор, тунук Ысык-Көл жана Соң-Көл көлдөрү, кылым карыткан боз үй салты менен белгилүү.",
                "capital_hub": "Бишкек (FRU)",
                "best_season": "Май – Октябрь",
                "landscape": "Бийик тоолор жана көлдөр",
                "top_highlights": "Ысык-Көл жана Соң-Көл",
                "highlight_tags": ["Ысык-Көл", "Соң-Көл (3,016м)", "Ала-Арча", "Каракол капчыгайы", "Сказка каньону", "Жети-Өгүз"],
                "cta_text": "Кыргызстан турларын көрүү",
            },
            "en": {
                "name": "Kyrgyzstan",
                "title": "Kyrgyzstan",
                "description": "The land of Celestial Mountains and authentic nomads. 93% covered by towering alpine peaks, turquoise high lakes Issyk-Kul and Son-Kul, and timeless yurt traditions.",
                "capital_hub": "Bishkek (FRU)",
                "best_season": "May – October",
                "landscape": "Alpine Lakes & Peaks",
                "top_highlights": "Issyk-Kul & Son-Kul",
                "highlight_tags": ["Issyk-Kul Lake", "Son-Kul (3,016m)", "Ala-Archa", "Karakol Gorge", "Skazka Canyon", "Jeti-Oguz"],
                "cta_text": "Explore Kyrgyzstan Tours",
            },
            "ru": {
                "name": "Кыргызстан",
                "title": "Кыргызстан",
                "description": "Страна Небесных гор и подлинных кочевников. 93% территории занимают альпийские пики, лазурные озера Иссык-Куль и Сон-Куль, а также древние юрточные традиции.",
                "capital_hub": "Бишкек (FRU)",
                "best_season": "Май – Октябрь",
                "landscape": "Альпийские озера и вершины",
                "top_highlights": "Иссык-Куль и Сон-Куль",
                "highlight_tags": ["Озеро Иссык-Куль", "Сон-Куль (3,016м)", "Ала-Арча", "Ущелье Каракол", "Каньон Сказка", "Джети-Огуз"],
                "cta_text": "Туры по Кыргызстану",
            },
            "tr": {
                "name": "Kırgızistan",
                "title": "Kırgızistan",
                "description": "Tanrı Dağları ve gerçek göçebe kültürünün anavatanı. Topraklarının %93'ü karlı zirveler, turkuaz Issık Göl ve Son Göl ile kadim kıl çadır gelenekleriyle çevrilidir.",
                "capital_hub": "Bişkek (FRU)",
                "best_season": "Mayıs – Ekim",
                "landscape": "Alp Gölleri ve Zirveler",
                "top_highlights": "Issık Göl ve Son Göl",
                "highlight_tags": ["Issık Göl", "Son Göl (3,016m)", "Ala-Arça", "Karakol Vadisi", "Masal Kanyonu", "Ceti-Ögüz"],
                "cta_text": "Kırgızistan Turlarını Keşfet",
            },
        },
    },
    {
        "id": 2,
        "slug": "kazakhstan",
        "name": "Kazakhstan",
        "flag": "🇰🇿",
        "flag_badge": "🇰🇿 Kazakhstan",
        "image_url": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=900&auto=format&fit=crop&q=80",
        "title": "Kazakhstan",
        "description": "A vast land of dramatic contrasts, from the crimson cliffs of Charyn Canyon and emerald Kaindy Lake to the majestic Zailiyskiy Alatau ranges and Almaty culture.",
        "capital_hub": "Almaty & Astana",
        "best_season": "May – October",
        "landscape": "Canyons & Sunken Lakes",
        "top_highlights": "Charyn & Kolsai Lakes",
        "highlight_tags": ["Charyn Canyon", "Kaindy Lake", "Kolsai Lakes", "Medeu & Shymbulak", "Big Almaty Lake", "Altyn-Emel"],
        "cta_text": "Explore Kazakhstan Tours",
        "cta_link": "group-tours.html?country=Kazakhstan",
        "is_active": True,
        "sort_order": 1,
        "translations": {
            "ky": {
                "name": "Казакстан",
                "title": "Казакстан",
                "description": "Чарын каньонунун кызыл аскаларынан, Кайыңды көлүнүн суу алдындагы токоюнан баштап Заилий Ала-Тоосуна чейинки контрасттуу кереметтер өлкөсү.",
                "capital_hub": "Алматы жана Астана",
                "best_season": "Май – Октябрь",
                "landscape": "Каньондор жана тунук көлдөр",
                "top_highlights": "Чарын жана Көлсай көлдөрү",
                "highlight_tags": ["Чарын каньону", "Кайыңды көлү", "Көлсай көлдөрү", "Медеу жана Чымбулак", "Чоң Алматы көлү", "Алтын-Эмел"],
                "cta_text": "Казакстан турларын көрүү",
            },
            "en": {
                "name": "Kazakhstan",
                "title": "Kazakhstan",
                "description": "A vast land of dramatic contrasts, from the crimson cliffs of Charyn Canyon and emerald Kaindy Lake to the majestic Zailiyskiy Alatau ranges and Almaty culture.",
                "capital_hub": "Almaty & Astana",
                "best_season": "May – October",
                "landscape": "Canyons & Sunken Lakes",
                "top_highlights": "Charyn & Kolsai Lakes",
                "highlight_tags": ["Charyn Canyon", "Kaindy Lake", "Kolsai Lakes", "Medeu & Shymbulak", "Big Almaty Lake", "Altyn-Emel"],
                "cta_text": "Explore Kazakhstan Tours",
            },
            "ru": {
                "name": "Казахстан",
                "title": "Казахстан",
                "description": "Огромная страна ярких контрастов: от багряных скал Чарынского каньона и затонувшего леса Каинды до вершин Заилийского Алатау и культуры Алматы.",
                "capital_hub": "Алматы и Астана",
                "best_season": "Май – Октябрь",
                "landscape": "Каньоны и горные озера",
                "top_highlights": "Чарын и Кольсайские озера",
                "highlight_tags": ["Чарынский каньон", "Озеро Каинды", "Кольсайские озера", "Медео и Шымбулак", "Большое Алматинское озеро", "Алтын-Эмель"],
                "cta_text": "Туры по Казахстану",
            },
            "tr": {
                "name": "Kazakistan",
                "title": "Kazakistan",
                "description": "Çarın Kanyonu'nun kızıl kayalıklarından batık orman Kayındı Gölü'ne, görkemli Aladağlar silsilesinden Almatı kültürüne kadar büyüleyici zıtlıklar diyarı.",
                "capital_hub": "Almatı ve Astana",
                "best_season": "Mayıs – Ekim",
                "landscape": "Kanyonlar ve Dağ Gölleri",
                "top_highlights": "Çarın ve Kolsay Gölleri",
                "highlight_tags": ["Çarın Kanyonu", "Kayındı Gölü", "Kolsay Gölleri", "Medeu ve Çimbulak", "Büyük Almatı Gölü", "Altın-Emel"],
                "cta_text": "Kazakistan Turlarını Keşfet",
            },
        },
    },
    {
        "id": 3,
        "slug": "uzbekistan",
        "name": "Uzbekistan",
        "flag": "🇺🇿",
        "flag_badge": "🇺🇿 Uzbekistan",
        "image_url": "https://images.unsplash.com/photo-1531761535209-83234f8bfcc0?w=900&auto=format&fit=crop&q=80",
        "title": "Uzbekistan",
        "description": "The legendary heart of the Great Silk Road. Journey through ancient UNESCO oasis cities of Samarkand, Bukhara, and Khiva with their azure domes and storied history.",
        "capital_hub": "Tashkent (TAS)",
        "best_season": "March – November",
        "landscape": "Silk Road Architecture",
        "top_highlights": "Samarkand & Bukhara",
        "highlight_tags": ["Registan Square", "Bukhara Ark", "Shah-i Zinda", "Ichan-Kala Khiva", "Silk Bazaars", "Samarkand Plov"],
        "cta_text": "Explore Uzbekistan Tours",
        "cta_link": "group-tours.html?country=Uzbekistan",
        "is_active": True,
        "sort_order": 2,
        "translations": {
            "ky": {
                "name": "Өзбекстан",
                "title": "Өзбекстан",
                "description": "Улуу Жибек Жолунун тарыхый жүрөгү. Самарканд, Бухара жана Хива сыяктуу ЮНЕСКОнун көгүлтүр кумпалуу көөнөрбөс шаарлары аркылуу керемет саякат.",
                "capital_hub": "Ташкент (TAS)",
                "best_season": "Март – Ноябрь",
                "landscape": "Жибек Жолунун архитектурасы",
                "top_highlights": "Самарканд жана Бухара",
                "highlight_tags": ["Регистан аянты", "Бухара Аркы", "Шахи Зинда", "Ичан-Кала Хива", "Жибек базарлары", "Самарканд палоосу"],
                "cta_text": "Өзбекстан турларын көрүү",
            },
            "en": {
                "name": "Uzbekistan",
                "title": "Uzbekistan",
                "description": "The legendary heart of the Great Silk Road. Journey through ancient UNESCO oasis cities of Samarkand, Bukhara, and Khiva with their azure domes and storied history.",
                "capital_hub": "Tashkent (TAS)",
                "best_season": "March – November",
                "landscape": "Silk Road Architecture",
                "top_highlights": "Samarkand & Bukhara",
                "highlight_tags": ["Registan Square", "Bukhara Ark", "Shah-i Zinda", "Ichan-Kala Khiva", "Silk Bazaars", "Samarkand Plov"],
                "cta_text": "Explore Uzbekistan Tours",
            },
            "ru": {
                "name": "Узбекистан",
                "title": "Узбекистан",
                "description": "Легендарное сердце Великого Шелкового пути. Путешествие по древним городам-оазисам ЮНЕСКО Самарканду, Бухаре и Хиве с лазурными куполами и богатой историей.",
                "capital_hub": "Ташкент (TAS)",
                "best_season": "Март – Ноябрь",
                "landscape": "Архитектура Шелкового пути",
                "top_highlights": "Самарканд и Бухара",
                "highlight_tags": ["Площадь Регистан", "Крепость Арк", "Шахи-Зинда", "Ичан-Кала Хива", "Шелковые базары", "Самаркандский плов"],
                "cta_text": "Туры по Узбекистану",
            },
            "tr": {
                "name": "Özbekistan",
                "title": "Özbekistan",
                "description": "Büyük İpek Yolu'nun efsanevi kalbi. Masmavi çinili kubbeleri ve bin yıllık tarihiyle UNESCO mirası Semerkant, Buhara ve Hiva vahalarında unutulmaz bir yolculuk.",
                "capital_hub": "Taşkent (TAS)",
                "best_season": "Mart – Kasım",
                "landscape": "İpek Yolu Mimarisi",
                "top_highlights": "Semerkant ve Buhara",
                "highlight_tags": ["Registan Meydanı", "Buhara Arkı", "Şah-ı Zinde", "İçan-Kala Hiva", "İpek Pazarları", "Semerkant Pilavı"],
                "cta_text": "Özbekistan Turlarını Keşfet",
            },
        },
    },
]


def slugify(text: str) -> str:
    """Generate a clean URL-friendly slug from text."""
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    text = re.sub(r"[^\w\s-]", "", text.lower()).strip()
    return re.sub(r"[-\s]+", "-", text) or "destination"


def parse_json_safely(value: Any, default: Any) -> Any:
    if value is None:
        return default
    if isinstance(value, (list, dict)):
        return value
    if isinstance(value, str):
        try:
            return json.loads(value)
        except Exception:
            return default
    return default


def serialize_destination(item: Any, lang: Optional[str] = None) -> DestinationItem:
    translations = parse_json_safely(getattr(item, "translations", None), {})
    highlight_tags = parse_json_safely(getattr(item, "highlight_tags", None), [])

    name = getattr(item, "name", "")
    title = getattr(item, "title", "") or name
    description = getattr(item, "description", "")
    capital_hub = getattr(item, "capital_hub", "")
    best_season = getattr(item, "best_season", "")
    landscape = getattr(item, "landscape", "")
    top_highlights = getattr(item, "top_highlights", "")
    cta_text = getattr(item, "cta_text", "Explore Tours")
    local_tags = list(highlight_tags)

    if lang:
        lang_key = lang.strip().lower()
        t = translations.get(lang_key)
        if isinstance(t, dict):
            if t.get("name"):
                name = str(t["name"])
            if t.get("title"):
                title = str(t["title"])
            if t.get("description"):
                description = str(t["description"])
            if t.get("capital_hub"):
                capital_hub = str(t["capital_hub"])
            if t.get("best_season"):
                best_season = str(t["best_season"])
            if t.get("landscape"):
                landscape = str(t["landscape"])
            if t.get("top_highlights"):
                top_highlights = str(t["top_highlights"])
            if t.get("cta_text"):
                cta_text = str(t["cta_text"])
            if isinstance(t.get("highlight_tags"), list) and t["highlight_tags"]:
                cand_tags = [str(x) for x in t["highlight_tags"] if str(x).strip()]
                # Only use translated tags if they match canonical tag count (avoids showing stale deleted tags)
                if not highlight_tags or len(cand_tags) == len(highlight_tags):
                    local_tags = cand_tags

    return DestinationItem(
        id=getattr(item, "id", 0),
        slug=getattr(item, "slug", ""),
        name=name,
        flag=getattr(item, "flag", "📍"),
        flag_badge=getattr(item, "flag_badge", "") or f"{getattr(item, 'flag', '📍')} {name}",
        image_url=getattr(item, "image_url", ""),
        title=title,
        description=description,
        capital_hub=capital_hub,
        best_season=best_season,
        landscape=landscape,
        top_highlights=top_highlights,
        highlight_tags=local_tags,
        cta_text=cta_text,
        cta_link=getattr(item, "cta_link", "group-tours.html"),
        translations=translations,
        is_active=getattr(item, "is_active", True),
        sort_order=getattr(item, "sort_order", 0),
        created_at=getattr(item, "created_at", None),
        updated_at=getattr(item, "updated_at", None),
    )


@router.post("/auto-translate", response_model=DestinationAutoTranslateResponse)
def auto_translate_destination(
    payload: DestinationAutoTranslateRequest,
    admin: str = Depends(require_admin),
):
    """
    Translates destination info from source_lang (default 'ky')
    to English (en), Russian (ru), and Turkish (tr).
    Uses curated human translations from DEFAULT_DESTINATIONS as primary source,
    and concurrent ThreadPoolExecutor for any customized texts/tags (0.5s execution).
    """
    src = (payload.source_lang or "ky").strip().lower()
    if src not in ["ky", "tr", "en", "ru"]:
        src = "ky"

    ky_trans = {
        "name": payload.name.strip(),
        "title": (payload.title or payload.name).strip(),
        "description": (payload.description or "").strip(),
        "capital_hub": (payload.capital_hub or "").strip(),
        "best_season": (payload.best_season or "").strip(),
        "landscape": (payload.landscape or "").strip(),
        "top_highlights": (payload.top_highlights or "").strip(),
        "cta_text": (payload.cta_text or "Explore Tours").strip(),
        "highlight_tags": [str(t).strip() for t in (payload.highlight_tags or []) if str(t).strip()],
    }

    out: dict[str, Any] = {src: ky_trans}
    target_langs = [l for l in ["ky", "en", "ru", "tr"] if l != src]

    # Build known translation mappings for each target language from curated defaults
    known_maps: dict[str, dict[str, str]] = {tl: {} for tl in target_langs}
    for d in DEFAULT_DESTINATIONS:
        d_trans = d.get("translations", {})
        src_d = d_trans.get(src, {})
        for tl in target_langs:
            tgt_d = d_trans.get(tl, {})
            for f in ["name", "title", "description", "capital_hub", "best_season", "landscape", "top_highlights", "cta_text"]:
                s_val = src_d.get(f) or d.get(f)
                t_val = tgt_d.get(f)
                if s_val and t_val and isinstance(s_val, str) and isinstance(t_val, str):
                    s_clean = s_val.strip()
                    t_clean = t_val.strip()
                    if s_clean and t_clean:
                        known_maps[tl][s_clean] = t_clean

            s_tags = src_d.get("highlight_tags") or d.get("highlight_tags") or []
            t_tags = tgt_d.get("highlight_tags") or []
            if len(s_tags) == len(t_tags):
                for st, tt in zip(s_tags, t_tags):
                    if st and tt and isinstance(st, str) and isinstance(tt, str):
                        s_c = st.strip()
                        t_c = tt.strip()
                        if s_c and t_c:
                            known_maps[tl][s_c] = t_c

    # Collect all unique strings needing translation
    all_needed_strings: set[str] = set()
    for field in ["name", "title", "description", "capital_hub", "best_season", "landscape", "top_highlights", "cta_text"]:
        val = ky_trans.get(field, "")
        if val and isinstance(val, str) and val.strip():
            all_needed_strings.add(val.strip())
    for tag in ky_trans["highlight_tags"]:
        if tag and isinstance(tag, str) and tag.strip():
            all_needed_strings.add(tag.strip())

    # Build concurrent translation tasks for texts not in known_maps
    translation_tasks: list[tuple[str, str]] = []
    for text in all_needed_strings:
        if text.startswith("@") or text.startswith("+") or "http" in text:
            continue
        for tl in target_langs:
            if text not in known_maps[tl]:
                translation_tasks.append((text, tl))

    translation_results: dict[tuple[str, str], str] = {}

    def _translate_worker(item: tuple[str, str]) -> tuple[tuple[str, str], str]:
        t_text, t_target = item
        try:
            res = google_translate_single(t_text, target_lang=t_target, source_lang=src)
            if not res:
                res = offline_glossary_translate(t_text, target_lang=t_target, source_lang=src)
            if res:
                res = apply_glossary_fixes(res, t_target, t_text)
            return (item, res or "")
        except Exception:
            return (item, "")

    if translation_tasks:
        max_w = min(12, max(2, len(translation_tasks)))
        with ThreadPoolExecutor(max_workers=max_w) as executor:
            future_to_task = {executor.submit(_translate_worker, task): task for task in translation_tasks}
            for fut in as_completed(future_to_task):
                try:
                    task_key, translated_str = fut.result()
                    if translated_str:
                        translation_results[task_key] = translated_str
                except Exception:
                    pass

    def _resolve(text: Optional[str], target: str) -> str:
        if not text or not isinstance(text, str):
            return text or ""
        clean = text.strip()
        if not clean or clean.startswith("@") or clean.startswith("+") or "http" in clean:
            return clean
        if clean in known_maps[target]:
            return known_maps[target][clean]
        dyn = translation_results.get((clean, target))
        if dyn and dyn.strip():
            return dyn.strip()
        gloss = offline_glossary_translate(clean, target_lang=target, source_lang=src)
        if gloss and gloss.strip():
            return apply_glossary_fixes(gloss.strip(), target, clean)
        return clean

    for tl in target_langs:
        trans_dict: dict[str, Any] = {}
        for field in ["name", "title", "description", "capital_hub", "best_season", "landscape", "top_highlights", "cta_text"]:
            val = ky_trans.get(field, "")
            trans_dict[field] = _resolve(val, tl)

        # Translate highlight tags list
        translated_tags = []
        for tag in ky_trans["highlight_tags"]:
            translated_tags.append(_resolve(tag, tl))

        trans_dict["highlight_tags"] = translated_tags
        out[tl] = trans_dict

    return DestinationAutoTranslateResponse(translations=out)


# ══════════════════════════════════════════════════════════════════
# EN POPÜLER SEYAHAT MERKEZLERİ (MOST POPULAR TRAVEL HUBS) API
# ══════════════════════════════════════════════════════════════════

TRAVEL_HUBS_HEADER_KEY = "destinations_travel_hubs_header"

DEFAULT_TRAVEL_HUBS_HEADER = {
    "badge": "Regional Highlights",
    "title": "Most Popular Travel Hubs",
    "subtitle": "Key regions where our guided expeditions and private journeys take place",
}

DEFAULT_TRAVEL_HUBS = [
    {
        "id": 1,
        "title": "Issyk-Kul Basin",
        "description": "The \"Pearl of Tien Shan\". Year-round ice-free lake at 1,607m altitude surrounded by thermal springs, red canyons, and alpine valleys.",
        "icon": "🌊",
        "image_url": "",
        "sort_order": 0,
        "is_active": True,
    },
    {
        "id": 2,
        "title": "Son-Kul Highlands",
        "description": "High mountain pastures at 3,016m where semi-nomadic Kyrgyz families spend summer months in traditional felt yurts with herds of horses.",
        "icon": "🐎",
        "image_url": "",
        "sort_order": 1,
        "is_active": True,
    },
    {
        "id": 3,
        "title": "Almaty & Tian Shan",
        "description": "A vibrant southern capital gateway leading to Charyn Canyon, the crystal Kolsai lake cascades, and the submerged pine forest of Kaindy.",
        "icon": "🏞️",
        "image_url": "",
        "sort_order": 2,
        "is_active": True,
    },
    {
        "id": 4,
        "title": "Silk Road Triangle",
        "description": "Samarkand, Bukhara, and Khiva — a monumental journey through centuries of Islamic architecture, blue tile mosaics, and oriental spice bazaars.",
        "icon": "🕌",
        "image_url": "",
        "sort_order": 3,
        "is_active": True,
    },
]


def load_travel_hubs_header(db: Session) -> TravelHubsHeader:
    try:
        setting = db.execute(
            select(SiteSetting).where(SiteSetting.key == TRAVEL_HUBS_HEADER_KEY)
        ).scalars().first()
        if setting and setting.value:
            loaded = json.loads(setting.value)
            return TravelHubsHeader(**loaded)
    except Exception:
        pass
    return TravelHubsHeader(**DEFAULT_TRAVEL_HUBS_HEADER)


def save_travel_hubs_header(db: Session, header: TravelHubsHeader) -> None:
    value_str = json.dumps(header.model_dump(), ensure_ascii=False)
    setting = db.execute(
        select(SiteSetting).where(SiteSetting.key == TRAVEL_HUBS_HEADER_KEY)
    ).scalars().first()
    if setting:
        setting.value = value_str
    else:
        setting = SiteSetting(
            key=TRAVEL_HUBS_HEADER_KEY,
            value=value_str,
            description="Destinations Most Popular Travel Hubs Header",
        )
        db.add(setting)
    db.commit()


@router.get("/travel-hubs", response_model=TravelHubsResponse)
def get_travel_hubs(
    include_inactive: bool = Query(False),
    db: Session = Depends(get_db),
):
    header = load_travel_hubs_header(db)
    items: List[TravelHubItem] = []
    try:
        query = select(TravelHub)
        if not include_inactive:
            query = query.where(TravelHub.is_active == True)  # noqa: E712
        query = query.order_by(TravelHub.sort_order.asc(), TravelHub.id.asc())
        records = db.execute(query).scalars().all()
        if records:
            items = [TravelHubItem.model_validate(r) for r in records]
            return TravelHubsResponse(header=header, items=items)
    except Exception:
        pass

    # Fallback default items
    fallback = []
    for h in DEFAULT_TRAVEL_HUBS:
        if not include_inactive and not h.get("is_active", True):
            continue
        fallback.append(TravelHubItem(**h))
    return TravelHubsResponse(header=header, items=fallback)


@router.put("/admin/travel-hubs/header", response_model=TravelHubsHeader)
def update_travel_hubs_header(
    header: TravelHubsHeader,
    admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    save_travel_hubs_header(db, header)
    return header


@router.post("/admin/travel-hubs", response_model=TravelHubItem)
def create_travel_hub(
    payload: TravelHubCreate,
    admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    hub = TravelHub(
        title=payload.title.strip(),
        description=payload.description.strip(),
        icon=(payload.icon or "🌊").strip(),
        image_url=(payload.image_url or "").strip(),
        sort_order=payload.sort_order,
        is_active=payload.is_active,
    )
    db.add(hub)
    db.commit()
    db.refresh(hub)
    return TravelHubItem.model_validate(hub)


@router.put("/admin/travel-hubs/{id}", response_model=TravelHubItem)
def update_travel_hub(
    id: int,
    payload: TravelHubUpdate,
    admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    hub = db.get(TravelHub, id)
    if not hub:
        raise HTTPException(status_code=404, detail="Travel hub not found")

    if payload.title is not None:
        hub.title = payload.title.strip()
    if payload.description is not None:
        hub.description = payload.description.strip()
    if payload.icon is not None:
        hub.icon = payload.icon.strip()
    if payload.image_url is not None:
        hub.image_url = payload.image_url.strip()
    if payload.sort_order is not None:
        hub.sort_order = payload.sort_order
    if payload.is_active is not None:
        hub.is_active = payload.is_active

    db.commit()
    db.refresh(hub)
    return TravelHubItem.model_validate(hub)


@router.delete("/admin/travel-hubs/{id}")
def delete_travel_hub(
    id: int,
    admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    hub = db.get(TravelHub, id)
    if not hub:
        raise HTTPException(status_code=404, detail="Travel hub not found")
    db.delete(hub)
    db.commit()
    return {"ok": True, "deleted_id": id}


# ══════════════════════════════════════════════════════════════════
# DESTINATIONS PAGE HEADER & BENEFITS / CATEGORIES (CONFIG API)
# ══════════════════════════════════════════════════════════════════

@router.get("/page-config")
def get_destinations_page_config_public(
    lang: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    """
    Public endpoint: Returns the published destination page header, badges, and benefits.
    If not published, returns is_published=False.
    """
    config = load_destinations_page_config(db)
    is_published = bool(config.get("is_published", True))
    if not is_published:
        return {"is_published": False}

    active = config.get("active") or DEFAULT_PAGE_CONFIG["active"]
    badge = active.get("badge", "")
    title = active.get("title", "")
    description = active.get("description", "")
    section_badge = active.get("section_badge", "")
    section_title = active.get("section_title", "")
    translations = active.get("translations", {})
    raw_benefits = active.get("benefits", [])

    current_lang = (lang or "en").strip().lower()
    if current_lang in translations:
        t = translations[current_lang]
        if isinstance(t, dict):
            if t.get("badge"):
                badge = str(t["badge"])
            if t.get("title"):
                title = str(t["title"])
            if t.get("description"):
                description = str(t["description"])
            if t.get("section_badge"):
                section_badge = str(t["section_badge"])
            if t.get("section_title"):
                section_title = str(t["section_title"])

    localized_benefits = []
    for b in raw_benefits:
        b_text = b.get("text", "")
        b_trans = b.get("translations") or {}
        if isinstance(b_trans, dict) and b_trans.get(current_lang):
            b_text = b_trans[current_lang]
        localized_benefits.append({
            "id": b.get("id"),
            "icon": b.get("icon", "🏔️"),
            "text": b_text,
        })

    return {
        "is_published": True,
        "badge": badge,
        "title": title,
        "description": description,
        "section_badge": section_badge,
        "section_title": section_title,
        "benefits": localized_benefits,
    }


@router.get("/admin/page-config", response_model=DestinationPageConfigResponse)
def get_destinations_page_config_admin(
    admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """
    Admin endpoint: Returns active and draft content, publication state, and timestamps.
    """
    config = load_destinations_page_config(db)
    active_data = config.get("active") or DEFAULT_PAGE_CONFIG["active"]
    draft_data = config.get("draft")

    return DestinationPageConfigResponse(
        is_published=bool(config.get("is_published", True)),
        has_unpublished_changes=bool(config.get("has_unpublished_changes", False)),
        last_published_at=config.get("last_published_at"),
        active=active_data,
        draft=draft_data,
    )


@router.put("/admin/page-config", response_model=DestinationPageConfigResponse)
def update_destinations_page_config(
    payload: DestinationPageConfigUpdateRequest,
    admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """
    Admin endpoint: Save page header, badges, and benefits as draft or publish immediately.
    """
    config = load_destinations_page_config(db)
    content_dict = payload.content.model_dump()

    if payload.publish_now:
        config["active"] = content_dict
        config["draft"] = None
        config["is_published"] = True
        config["has_unpublished_changes"] = False
        config["last_published_at"] = datetime.utcnow().isoformat()
    else:
        config["draft"] = content_dict
        config["has_unpublished_changes"] = True

    save_destinations_page_config(db, config)

    return DestinationPageConfigResponse(
        is_published=bool(config.get("is_published", True)),
        has_unpublished_changes=bool(config.get("has_unpublished_changes", False)),
        last_published_at=config.get("last_published_at"),
        active=config.get("active") or DEFAULT_PAGE_CONFIG["active"],
        draft=config.get("draft"),
    )


@router.post("/admin/page-config/publish", response_model=DestinationPageConfigResponse)
def publish_destinations_page_config(
    admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """
    Admin endpoint: Publish the draft to live public website.
    """
    config = load_destinations_page_config(db)
    draft = config.get("draft")
    if draft:
        config["active"] = draft
        config["draft"] = None

    config["is_published"] = True
    config["has_unpublished_changes"] = False
    config["last_published_at"] = datetime.utcnow().isoformat()
    save_destinations_page_config(db, config)

    return DestinationPageConfigResponse(
        is_published=True,
        has_unpublished_changes=False,
        last_published_at=config.get("last_published_at"),
        active=config.get("active") or DEFAULT_PAGE_CONFIG["active"],
        draft=None,
    )


@router.post("/admin/page-config/auto-translate", response_model=DestinationPageAutoTranslateResponse)
def auto_translate_destinations_page_config(
    payload: DestinationPageAutoTranslateRequest,
    admin: str = Depends(require_admin),
):
    """
    Admin endpoint: Auto-translates header fields and benefit tags from source_lang to other 3 languages.
    """
    src = (payload.source_lang or "ky").strip().lower()
    source_fields = {
        "badge": (payload.badge or "").strip(),
        "title": (payload.title or "").strip(),
        "description": (payload.description or "").strip(),
        "section_badge": (payload.section_badge or "").strip(),
        "section_title": (payload.section_title or "").strip(),
    }

    translations: dict[str, Any] = {src: dict(source_fields)}
    target_langs = ["en", "ru", "tr"] if src == "ky" else [l for l in ["ky", "en", "ru", "tr"] if l != src]

    for tl in target_langs:
        t_dict: dict[str, str] = {}
        for k, v in source_fields.items():
            if not v:
                t_dict[k] = ""
                continue
            translated = google_translate_single(v, target_lang=tl, source_lang=src)
            if not translated:
                translated = offline_glossary_translate(v, target_lang=tl, source_lang=src)
            t_dict[k] = apply_glossary_fixes(translated or v, tl, v)
        translations[tl] = t_dict

    # Translate benefits
    updated_benefits: List[BenefitItem] = []
    for b in payload.benefits:
        b_dict = b.model_dump()
        b_text = (b_dict.get("text") or "").strip()
        b_trans = dict(b_dict.get("translations") or {})
        b_trans[src] = b_text

        for tl in target_langs:
            if not b_text:
                b_trans[tl] = ""
                continue
            tr_text = google_translate_single(b_text, target_lang=tl, source_lang=src)
            if not tr_text:
                tr_text = offline_glossary_translate(b_text, target_lang=tl, source_lang=src)
            b_trans[tl] = apply_glossary_fixes(tr_text or b_text, tl, b_text)

        updated_benefits.append(BenefitItem(
            id=b_dict.get("id"),
            icon=b_dict.get("icon") or "🏔️",
            text=b_text,
            translations=b_trans,
        ))

    return DestinationPageAutoTranslateResponse(
        translations=translations,
        benefits=updated_benefits,
    )


# ══════════════════════════════════════════════════════════════════
# DESTINATIONS PAGE HEADER & BENEFITS / CATEGORIES (CONFIG API)
# ══════════════════════════════════════════════════════════════════

@router.get("/page-config")
def get_destinations_page_config_public(
    lang: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    """
    Public endpoint: Returns the published destination page header, badges, and benefits.
    If not published, returns is_published=False.
    """
    config = load_destinations_page_config(db)
    is_published = bool(config.get("is_published", True))
    if not is_published:
        return {"is_published": False}

    active = config.get("active") or DEFAULT_PAGE_CONFIG["active"]
    badge = active.get("badge", "")
    title = active.get("title", "")
    description = active.get("description", "")
    section_badge = active.get("section_badge", "")
    section_title = active.get("section_title", "")
    translations = active.get("translations", {})
    raw_benefits = active.get("benefits", [])

    current_lang = (lang or "en").strip().lower()
    if current_lang in translations:
        t = translations[current_lang]
        if isinstance(t, dict):
            if t.get("badge"):
                badge = str(t["badge"])
            if t.get("title"):
                title = str(t["title"])
            if t.get("description"):
                description = str(t["description"])
            if t.get("section_badge"):
                section_badge = str(t["section_badge"])
            if t.get("section_title"):
                section_title = str(t["section_title"])

    localized_benefits = []
    for b in raw_benefits:
        b_text = b.get("text", "")
        b_trans = b.get("translations") or {}
        if isinstance(b_trans, dict) and b_trans.get(current_lang):
            b_text = b_trans[current_lang]
        localized_benefits.append({
            "id": b.get("id"),
            "icon": b.get("icon", "🏔️"),
            "text": b_text,
        })

    return {
        "is_published": True,
        "badge": badge,
        "title": title,
        "description": description,
        "section_badge": section_badge,
        "section_title": section_title,
        "benefits": localized_benefits,
    }


@router.get("/admin/page-config", response_model=DestinationPageConfigResponse)
def get_destinations_page_config_admin(
    admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """
    Admin endpoint: Returns active and draft content, publication state, and timestamps.
    """
    config = load_destinations_page_config(db)
    active_data = config.get("active") or DEFAULT_PAGE_CONFIG["active"]
    draft_data = config.get("draft")

    return DestinationPageConfigResponse(
        is_published=bool(config.get("is_published", True)),
        has_unpublished_changes=bool(config.get("has_unpublished_changes", False)),
        last_published_at=config.get("last_published_at"),
        active=active_data,
        draft=draft_data,
    )


@router.put("/admin/page-config", response_model=DestinationPageConfigResponse)
def update_destinations_page_config(
    payload: DestinationPageConfigUpdateRequest,
    admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """
    Admin endpoint: Save page header, badges, and benefits as draft or publish immediately.
    """
    config = load_destinations_page_config(db)
    content_dict = payload.content.model_dump()

    if payload.publish_now:
        config["active"] = content_dict
        config["draft"] = None
        config["is_published"] = True
        config["has_unpublished_changes"] = False
        config["last_published_at"] = datetime.utcnow().isoformat()
    else:
        config["draft"] = content_dict
        config["has_unpublished_changes"] = True

    save_destinations_page_config(db, config)

    return DestinationPageConfigResponse(
        is_published=bool(config.get("is_published", True)),
        has_unpublished_changes=bool(config.get("has_unpublished_changes", False)),
        last_published_at=config.get("last_published_at"),
        active=config.get("active") or DEFAULT_PAGE_CONFIG["active"],
        draft=config.get("draft"),
    )


@router.post("/admin/page-config/publish", response_model=DestinationPageConfigResponse)
def publish_destinations_page_config(
    admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """
    Admin endpoint: Publish the draft to live public website.
    """
    config = load_destinations_page_config(db)
    draft = config.get("draft")
    if draft:
        config["active"] = draft
        config["draft"] = None

    config["is_published"] = True
    config["has_unpublished_changes"] = False
    config["last_published_at"] = datetime.utcnow().isoformat()
    save_destinations_page_config(db, config)

    return DestinationPageConfigResponse(
        is_published=True,
        has_unpublished_changes=False,
        last_published_at=config.get("last_published_at"),
        active=config.get("active") or DEFAULT_PAGE_CONFIG["active"],
        draft=None,
    )


@router.post("/admin/page-config/auto-translate", response_model=DestinationPageAutoTranslateResponse)
def auto_translate_destinations_page_config(
    payload: DestinationPageAutoTranslateRequest,
    admin: str = Depends(require_admin),
):
    """
    Admin endpoint: Auto-translates header fields and benefit tags from source_lang to other 3 languages.
    """
    src = (payload.source_lang or "ky").strip().lower()
    source_fields = {
        "badge": (payload.badge or "").strip(),
        "title": (payload.title or "").strip(),
        "description": (payload.description or "").strip(),
        "section_badge": (payload.section_badge or "").strip(),
        "section_title": (payload.section_title or "").strip(),
    }

    translations: dict[str, Any] = {src: dict(source_fields)}
    target_langs = ["en", "ru", "tr"] if src == "ky" else [l for l in ["ky", "en", "ru", "tr"] if l != src]

    for tl in target_langs:
        t_dict: dict[str, str] = {}
        for k, v in source_fields.items():
            if not v:
                t_dict[k] = ""
                continue
            translated = google_translate_single(v, target_lang=tl, source_lang=src)
            if not translated:
                translated = offline_glossary_translate(v, target_lang=tl, source_lang=src)
            t_dict[k] = apply_glossary_fixes(translated or v, tl, v)
        translations[tl] = t_dict

    # Translate benefits
    updated_benefits: List[BenefitItem] = []
    for b in payload.benefits:
        b_dict = b.model_dump()
        b_text = (b_dict.get("text") or "").strip()
        b_trans = dict(b_dict.get("translations") or {})
        b_trans[src] = b_text

        for tl in target_langs:
            if not b_text:
                b_trans[tl] = ""
                continue
            tr_text = google_translate_single(b_text, target_lang=tl, source_lang=src)
            if not tr_text:
                tr_text = offline_glossary_translate(b_text, target_lang=tl, source_lang=src)
            b_trans[tl] = apply_glossary_fixes(tr_text or b_text, tl, b_text)

        updated_benefits.append(BenefitItem(
            id=b_dict.get("id"),
            icon=b_dict.get("icon") or "🏔️",
            text=b_text,
            translations=b_trans,
        ))

    return DestinationPageAutoTranslateResponse(
        translations=translations,
        benefits=updated_benefits,
    )


@router.get("/", response_model=DestinationListResponse)
def list_destinations(
    lang: Optional[str] = Query(None),
    include_inactive: bool = Query(False),
    db: Session = Depends(get_db),
):
    try:
        query = select(Destination)
        if not include_inactive:
            query = query.where(Destination.is_active == True)  # noqa: E712
        query = query.order_by(Destination.sort_order.asc(), Destination.id.asc())
        records = db.execute(query).scalars().all()

        if records:
            items = [serialize_destination(rec, lang=lang) for rec in records]
            return DestinationListResponse(items=items, total=len(items))
    except Exception as e:
        # If table does not exist yet or query fails, return default destinations
        pass

    # Fallback to default destinations
    class DictObj:
        def __init__(self, **entries):
            self.__dict__.update(entries)

    fallback_items = []
    for d in DEFAULT_DESTINATIONS:
        if not include_inactive and not d.get("is_active", True):
            continue
        fallback_items.append(serialize_destination(DictObj(**d), lang=lang))

    return DestinationListResponse(items=fallback_items, total=len(fallback_items))


@router.get("/{id_or_slug}", response_model=DestinationItem)
def get_destination(
    id_or_slug: str,
    lang: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    try:
        if id_or_slug.isdigit():
            item = db.get(Destination, int(id_or_slug))
        else:
            query = select(Destination).where(Destination.slug == id_or_slug.strip().lower())
            item = db.execute(query).scalars().first()

        if item:
            return serialize_destination(item, lang=lang)
    except Exception:
        pass

    # Check fallback defaults
    for d in DEFAULT_DESTINATIONS:
        if str(d.get("id")) == id_or_slug or d.get("slug") == id_or_slug.strip().lower():
            class DictObj:
                def __init__(self, **entries):
                    self.__dict__.update(entries)
            return serialize_destination(DictObj(**d), lang=lang)

    raise HTTPException(status_code=404, detail="Destination not found")


@router.post("/", response_model=DestinationItem)
def create_destination(
    payload: DestinationCreate,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    base_slug = payload.slug.strip().lower() if payload.slug else slugify(payload.name)
    final_slug = base_slug
    counter = 1
    while db.execute(select(Destination).where(Destination.slug == final_slug)).scalars().first():
        final_slug = f"{base_slug}-{counter}"
        counter += 1

    flag = payload.flag.strip() or "📍"
    flag_badge = payload.flag_badge or f"{flag} {payload.name}"

    record = Destination(
        slug=final_slug,
        name=payload.name.strip(),
        flag=flag,
        flag_badge=flag_badge.strip(),
        image_url=payload.image_url.strip(),
        title=(payload.title or payload.name).strip(),
        description=payload.description.strip(),
        capital_hub=payload.capital_hub.strip(),
        best_season=payload.best_season.strip(),
        landscape=payload.landscape.strip(),
        top_highlights=payload.top_highlights.strip(),
        highlight_tags=json.dumps(payload.highlight_tags, ensure_ascii=False),
        cta_text=payload.cta_text.strip() or "Explore Tours",
        cta_link=payload.cta_link.strip() or f"group-tours.html?country={payload.name.strip()}",
        translations=json.dumps(payload.translations, ensure_ascii=False),
        is_active=payload.is_active,
        sort_order=payload.sort_order,
    )

    db.add(record)
    db.commit()
    db.refresh(record)
    return serialize_destination(record)


@router.put("/{id}", response_model=DestinationItem)
def update_destination(
    id: int,
    payload: DestinationUpdate,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    item = db.get(Destination, id)
    if not item:
        raise HTTPException(status_code=404, detail="Destination not found")

    data = payload.dict(exclude_unset=True)

    if "slug" in data and data["slug"]:
        new_slug = slugify(data["slug"])
        existing = db.execute(
            select(Destination).where(Destination.slug == new_slug, Destination.id != id)
        ).scalars().first()
        if existing:
            raise HTTPException(status_code=400, detail="Бул slug эчак колдонулган")
        item.slug = new_slug

    if "name" in data and data["name"] is not None:
        item.name = data["name"].strip()
    if "flag" in data and data["flag"] is not None:
        item.flag = data["flag"].strip()
    if "flag_badge" in data and data["flag_badge"] is not None:
        item.flag_badge = data["flag_badge"].strip()
    if "image_url" in data and data["image_url"] is not None:
        item.image_url = data["image_url"].strip()
    if "title" in data and data["title"] is not None:
        item.title = data["title"].strip()
    if "description" in data and data["description"] is not None:
        item.description = data["description"].strip()
    if "capital_hub" in data and data["capital_hub"] is not None:
        item.capital_hub = data["capital_hub"].strip()
    if "best_season" in data and data["best_season"] is not None:
        item.best_season = data["best_season"].strip()
    if "landscape" in data and data["landscape"] is not None:
        item.landscape = data["landscape"].strip()
    if "top_highlights" in data and data["top_highlights"] is not None:
        item.top_highlights = data["top_highlights"].strip()
    if "highlight_tags" in data and data["highlight_tags"] is not None:
        item.highlight_tags = json.dumps(data["highlight_tags"], ensure_ascii=False)
    if "cta_text" in data and data["cta_text"] is not None:
        item.cta_text = data["cta_text"].strip()
    if "cta_link" in data and data["cta_link"] is not None:
        item.cta_link = data["cta_link"].strip()
    if "translations" in data and data["translations"] is not None:
        item.translations = json.dumps(data["translations"], ensure_ascii=False)
    if "is_active" in data and data["is_active"] is not None:
        item.is_active = data["is_active"]
    if "sort_order" in data and data["sort_order"] is not None:
        item.sort_order = data["sort_order"]

    db.commit()
    db.refresh(item)
    return serialize_destination(item)


@router.delete("/{id}")
def delete_destination(
    id: int,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    item = db.get(Destination, id)
    if not item:
        raise HTTPException(status_code=404, detail="Destination not found")

    db.delete(item)
    db.commit()
    return {"message": "Ийгиликтүү өчүрүлдү", "id": id}
