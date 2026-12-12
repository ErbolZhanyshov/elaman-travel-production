
import json
import os

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from starlette.middleware.sessions import SessionMiddleware

from database import Base, engine, SessionLocal
from models.tour import Tour
from models.booking import Booking
from models.tour_departure import TourDeparture
from models.team_member import TeamMember
from models.private_inquiry import PrivateInquiry
from models.review import Review
from models.setting import SiteSetting
from models.faq import FAQ
from models.attraction import Attraction
from models.destination import Destination
from models.travel_hub import TravelHub
from models.destination import Destination
from models.travel_hub import TravelHub

from routers.team_members import router as team_members_router
from routers.tours import router as tours_router
from routers.bookings import router as bookings_router
from routers.admin import router as admin_router
from routers.tour_departures import router as tour_departures_router
from routers.private_inquiries import router as private_inquiries_router
from routers.reviews import router as reviews_router
from routers.settings import router as settings_router
from routers.faqs import router as faqs_router
from routers.attractions import router as attractions_router
from routers.destinations import router as destinations_router

from security import settings


def _env_bool(name: str, default: bool) -> bool:
    value = os.getenv(name)
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


def _get_cors_allowed_origins() -> list[str]:
    configured = os.getenv("CORS_ALLOWED_ORIGINS", "").strip()
    if configured:
        return [origin.strip() for origin in configured.split(",") if origin.strip()]

    environment = (os.getenv("ENVIRONMENT") or "development").strip().lower()
    if environment == "production":
        return []

    return [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5500",
        "http://127.0.0.1:5500",
    ]


def _get_session_cookie_settings() -> tuple[bool, str]:
    environment = (os.getenv("ENVIRONMENT") or "development").strip().lower()
    https_only = _env_bool("SESSION_HTTPS_ONLY", environment == "production")
    same_site = (os.getenv("SESSION_SAME_SITE") or "lax").strip().lower()

    if same_site not in {"lax", "strict", "none"}:
        same_site = "lax"

    if same_site == "none" and not https_only:
        same_site = "lax"

    return https_only, same_site

from models.tour_details import (
    TourDetail,
    TourDay,
    TourLocation,
    TourInclusion,
    TourExclusion,
    TourExtraService,
)   

from routers.tour_details import router as tour_details_router
from routers.media import router as media_router
from routers.translations import router as translations_router
from routers.ai_concierge import router as ai_concierge_router


def _is_production_environment() -> bool:
    return (os.getenv("ENVIRONMENT") or "development").strip().lower() == "production"


# Non-destructive schema auto-migration (runs on both dev and production on startup)
from sqlalchemy import text
import threading

try:
    Base.metadata.create_all(bind=engine)
    with engine.connect() as _conn:
        _conn.execute(text("ALTER TABLE tour_locations ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION;"))
        _conn.execute(text("ALTER TABLE tour_locations ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;"))
        _conn.execute(text("ALTER TABLE reviews ADD COLUMN IF NOT EXISTS translations TEXT DEFAULT '{}';"))
        _conn.execute(text("ALTER TABLE team_members ADD COLUMN IF NOT EXISTS translations TEXT DEFAULT '{}';"))
        _conn.execute(text("ALTER TABLE tours ADD COLUMN IF NOT EXISTS is_discounted BOOLEAN DEFAULT FALSE;"))
        _conn.execute(text("ALTER TABLE tours ADD COLUMN IF NOT EXISTS discount_percent INTEGER DEFAULT 0;"))
        _conn.commit()
except Exception as _e:
    print(f"Database schema auto-migration notice: {_e}")


def backfill_missing_translations_safely():
    try:
        from routers.reviews import ensure_all_review_translations, parse_translations as parse_rev_trans
        from routers.team_members import ensure_all_team_member_translations, parse_translations as parse_tm_trans
        from models.setting import SiteSetting

        with SessionLocal() as db:
            # 0. Sync GEMINI_API_KEY and model to site_settings if available in env
            env_key = (os.getenv("GEMINI_API_KEY") or "").strip()
            if env_key:
                row = db.query(SiteSetting).filter(SiteSetting.key == "gemini_api_key").first()
                if not row:
                    db.add(SiteSetting(key="gemini_api_key", value=env_key))
                    db.commit()
                elif not row.value or row.value != env_key:
                    row.value = env_key
                    db.commit()

            # Ensure gemini_model defaults to supported gemini-3.5-flash
            model_row = db.query(SiteSetting).filter(SiteSetting.key == "gemini_model").first()
            if not model_row:
                db.add(SiteSetting(key="gemini_model", value="gemini-3.5-flash"))
                db.commit()
            elif model_row.value in ("gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"):
                model_row.value = "gemini-3.5-flash"
                db.commit()

            # Seed initial verified reviews if table is empty
            if db.query(Review).count() == 0:
                default_reviews = [
                    {
                        "author_name": "Sarah Jenkins",
                        "country": "London, United Kingdom",
                        "rating": 5,
                        "comment": "The Serene Lake Escape tour was beyond words. Everything ran like clockwork, from comfortable luxury transfers to breathtaking camping spots.",
                        "avatar_url": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
                        "tour_name": "Issyk-Kul & Son-Kul",
                        "translations": json.dumps({
                            "en": {
                                "author_name": "Sarah Jenkins",
                                "country": "London, United Kingdom",
                                "tour_name": "Issyk-Kul & Son-Kul",
                                "comment": "The Serene Lake Escape tour was beyond words. Everything ran like clockwork, from comfortable luxury transfers to breathtaking camping spots."
                            },
                            "ru": {
                                "author_name": "Сара Дженкинс",
                                "country": "Лондон, Великобритания",
                                "tour_name": "Иссык-Куль и Сон-Куль",
                                "comment": "Тур по безмятежным озерам превзошел все ожидания! Все прошло идеально: от комфортабельного трансфера до захватывающих дух стоянок."
                            },
                            "ky": {
                                "author_name": "Сара Дженкинс",
                                "country": "Лондон, Улуу Британия",
                                "tour_name": "Ысык-Көл жана Соң-Көл",
                                "comment": "Көлдөргө болгон тур сөз менен айтып жеткис сонун өттү. Ыңгайлуу унаалардан баштап, кереметтүү лагерлерге чейин баары эң жогорку деңгээлде уюштурулган."
                            },
                            "tr": {
                                "author_name": "Sarah Jenkins",
                                "country": "Londra, Birleşik Krallık",
                                "tour_name": "Issık Göl ve Son-Göl",
                                "comment": "Huzurlu Göller Turu kelimelerle anlatılamazdı. Konforlu transferlerden nefes kesici kamp alanlarına kadar her şey kusursuz işledi."
                            }
                        }, ensure_ascii=False),
                        "is_active": True,
                    },
                    {
                        "author_name": "Michael Weber",
                        "country": "Berlin, Germany",
                        "rating": 5,
                        "comment": "Booking with Elaman Travel was the best decision. The local guides were deeply knowledgeable, polite, and made sure our safety was always #1.",
                        "avatar_url": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80",
                        "tour_name": "Central Asia Silk Road",
                        "translations": json.dumps({
                            "en": {
                                "author_name": "Michael Weber",
                                "country": "Berlin, Germany",
                                "tour_name": "Central Asia Silk Road",
                                "comment": "Booking with Elaman Travel was the best decision. The local guides were deeply knowledgeable, polite, and made sure our safety was always #1."
                            },
                            "ru": {
                                "author_name": "Михаэль Вебер",
                                "country": "Берлин, Германия",
                                "tour_name": "Шелковый путь Центральной Азии",
                                "comment": "Бронирование в Elaman Travel было лучшим решением. Местные гиды были невероятно эрудированными, вежливыми и заботились о нашей безопасности."
                            },
                            "ky": {
                                "author_name": "Михаэль Вебер",
                                "country": "Берлин, Германия",
                                "tour_name": "Борбордук Азия Жибек Жолу",
                                "comment": "Elaman Travel менен сапарга чыгуу эң туура чечим болду. Жергиликтүү гиддер абдан билимдүү, сылык жана коопсуздукка биринчи орунда кам көрүштү."
                            },
                            "tr": {
                                "author_name": "Michael Weber",
                                "country": "Berlin, Almanya",
                                "tour_name": "Orta Asya İpek Yolu",
                                "comment": "Elaman Travel ile rezervasyon yapmak en iyi karardı. Yerel rehberler son derece bilgili, kibardı ve güvenliğimizi her zaman ilk sıraya koydu."
                            }
                        }, ensure_ascii=False),
                        "is_active": True,
                    },
                    {
                        "author_name": "Elena Rostova",
                        "country": "Milan, Italy",
                        "rating": 5,
                        "comment": "The Silk Road tour changed my perspective on Central Asia. Breathtaking historical architecture, friendly hospitality, and delicious authentic meals.",
                        "avatar_url": "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&auto=format&fit=crop&q=80",
                        "tour_name": "Nomad Odyssey",
                        "translations": json.dumps({
                            "en": {
                                "author_name": "Elena Rostova",
                                "country": "Milan, Italy",
                                "tour_name": "Nomad Odyssey",
                                "comment": "The Silk Road tour changed my perspective on Central Asia. Breathtaking historical architecture, friendly hospitality, and delicious authentic meals."
                            },
                            "ru": {
                                "author_name": "Елена Ростова",
                                "country": "Милан, Италия",
                                "tour_name": "Одиссея кочевников",
                                "comment": "Тур по Шелковому пути изменил мой взгляд на Центральную Азию. Захватывающая история, теплое гостеприимство и вкуснейшая национальная кухня."
                            },
                            "ky": {
                                "author_name": "Елена Ростова",
                                "country": "Милан, Италия",
                                "tour_name": "Көчмөндөр Одиссеясы",
                                "comment": "Жибек Жолу туру менин Борбордук Азияга болгон көз карашымды өзгөрттү. Керемет тарыхый жайлар, жылуу меймандостук жана даамдуу улуттук тамактар!"
                            },
                            "tr": {
                                "author_name": "Elena Rostova",
                                "country": "Milano, İtalya",
                                "tour_name": "Göçebe Yolculuğu",
                                "comment": "İpek Yolu turu Orta Asya'ya bakış açımı değiştirdi. Nefes kesici tarihi mimari, samimi misafirperverlik ve lezzetli otantik yemekler."
                            }
                        }, ensure_ascii=False),
                        "is_active": True,
                    },
                ]
                for r_data in default_reviews:
                    db.add(Review(**r_data))
                db.commit()

            # 1. Backfill reviews missing translations
            reviews = db.query(Review).all()
            rev_updated = False
            for rev in reviews:
                trans = parse_rev_trans(getattr(rev, "translations", None))
                missing = [l for l in ["ky", "ru", "en", "tr"] if not (trans.get(l) and trans[l].get("comment"))]
                if missing:
                    d = {
                        "author_name": rev.author_name,
                        "country": rev.country,
                        "tour_name": rev.tour_name,
                        "comment": rev.comment,
                        "translations": trans,
                    }
                    d = ensure_all_review_translations(d)
                    rev.translations = d["translations"]
                    db.add(rev)
                    rev_updated = True

            # 2. Backfill team members missing translations
            members = db.query(TeamMember).all()
            tm_updated = False
            for m in members:
                trans = parse_tm_trans(getattr(m, "translations", None))
                missing = [l for l in ["ky", "ru", "en", "tr"] if not (trans.get(l) and trans[l].get("role"))]
                if missing:
                    d = {
                        "name": m.name,
                        "role": m.role,
                        "bio": m.bio,
                        "experience": m.experience,
                        "languages": m.languages,
                        "translations": trans,
                    }
                    d = ensure_all_team_member_translations(d)
                    m.translations = d["translations"]
                    db.add(m)
                    tm_updated = True

            # 3. Backfill location_summary translations into custom_translations
            try:
                from routers.translations import load_custom_translations, save_custom_translations_to_db, translate_text_to_all_langs
                from models.tour_details import TourLocation
                locations = db.query(TourLocation).order_by(TourLocation.tour_id, TourLocation.sort_order).all()
                loc_map: dict[int, list[str]] = {}
                for loc in locations:
                    label = (loc.city or loc.name or "").strip()
                    if label:
                        bucket = loc_map.setdefault(loc.tour_id, [])
                        if label not in bucket:
                            bucket.append(label)

                custom_trans = load_custom_translations(db)
                custom_changed = False
                for tour_id, names in loc_map.items():
                    if not names:
                        continue
                    # Translate each individual name if missing
                    for nm in names[:4]:
                        if nm not in custom_trans or not all(custom_trans[nm].get(l) for l in ("ky", "ru", "en", "tr")):
                            custom_trans[nm] = translate_text_to_all_langs(nm, custom_trans)
                            custom_changed = True

                    # Also pre-generate full arrow chain "A → B → C"
                    full_chain = " → ".join(names[:3])
                    if full_chain not in custom_trans or not all(custom_trans[full_chain].get(l) for l in ("ky", "ru", "en", "tr")):
                        chain_trans: dict[str, str] = {}
                        for lang in ("ky", "ru", "en", "tr"):
                            chain_trans[lang] = " → ".join(
                                (custom_trans.get(nm, {}).get(lang) or nm).strip()
                                for nm in names[:3]
                            )
                        custom_trans[full_chain] = chain_trans
                        custom_changed = True

                if custom_changed:
                    save_custom_translations_to_db(db, custom_trans)
            except Exception as e:
                print(f"Notice: location summary backfill: {e}")

            # 4. Non-destructive surgical repair of known corrupted test/auto-translate strings
            try:
                # 4a. Destinations page config (only fix exact known corrupted Nov-5 test values)
                dest_row = db.query(SiteSetting).filter(SiteSetting.key == "destinations_page_config").first()
                if dest_row and dest_row.value:
                    dest_cfg = json.loads(dest_row.value)
                    active = dest_cfg.get("active") if isinstance(dest_cfg, dict) else None
                    dest_changed = False
                    if isinstance(active, dict):
                        benefit_repairs = {
                            "3 Benzersiz Ülke/": {
                                "text": "3 Unique Countries",
                                "translations": {
                                    "en": "3 Unique Countries",
                                    "ru": "3 уникальные страны",
                                    "ky": "3 өзгөчө өлкө",
                                    "tr": "3 Benzersiz Ülke",
                                },
                            },
                            "Yerel Uzman Rehberler'": {
                                "text": "Local Native Guides",
                                "translations": {
                                    "en": "Local Native Guides",
                                    "ru": "Местные опытные гиды",
                                    "ky": "Жергиликтүү эксперт гиддер",
                                    "tr": "Yerel Uzman Rehberler",
                                },
                            },
                            'Vize ve Sınır Desteği"': {
                                "text": "Visa & Border Support",
                                "translations": {
                                    "en": "Visa & Border Support",
                                    "ru": "Визовая и пограничная поддержка",
                                    "ky": "Виза жана чек ара колдоосу",
                                    "tr": "Vize ve Sınır Desteği",
                                },
                            },
                            "Sınır Ötesi Seferler;;;": {
                                "text": "Cross-Border Expeditions",
                                "translations": {
                                    "en": "Cross-Border Expeditions",
                                    "ru": "Трансграничные экспедиции",
                                    "ky": "Өлкөлөр аралык экспедициялар",
                                    "tr": "Sınır Ötesi Seferler",
                                },
                            },
                        }
                        for ben in active.get("benefits") or []:
                            if isinstance(ben, dict) and ben.get("text") in benefit_repairs:
                                fix = benefit_repairs[ben["text"]]
                                ben["text"] = fix["text"]
                                ben["translations"] = dict(fix["translations"])
                                dest_changed = True

                        tr_block = active.get("translations")
                        if isinstance(tr_block, dict):
                            if isinstance(tr_block.get("en"), dict) and tr_block["en"].get("title") == "Destinasyonlar":
                                tr_block["en"]["title"] = "Destinations"
                                dest_changed = True
                            if isinstance(tr_block.get("ru"), dict) and tr_block["ru"].get("title") == "Destinasyonlar":
                                tr_block["ru"]["title"] = "Направления"
                                dest_changed = True
                            if isinstance(tr_block.get("ky"), dict) and tr_block["ky"].get("title") == "Destinasyonlar":
                                tr_block["ky"]["badge"] = "Борбордук Азиянын багыттары"
                                tr_block["ky"]["title"] = "Багыттар"
                                tr_block["ky"]["description"] = "Өлкөнү тандап, Борбордук Азиянын укмуштуудай ар түрдүүлүгүн ачыңыз — бийик тоо ашууларынан байыркы Жибек Жолунун оазистерине чейин."
                                tr_block["ky"]["section_badge"] = "Өзгөчө аймактар"
                                tr_block["ky"]["section_title"] = "Сиздин саякатыңыз кайда алып барат?"
                                dest_changed = True

                        if active.get("title") == "Destinasyonlar" and dest_changed:
                            active["badge"] = "Central Asia Destinations"
                            active["title"] = "Destinations"
                            active["description"] = "Choose a country and discover the incredible diversity of Central Asia — from high mountain passes to ancient Silk Road oases."

                    if dest_changed:
                        dest_row.value = json.dumps(dest_cfg, ensure_ascii=False)
                        db.add(dest_row)
                        db.commit()

                # 4b. Social media config (fix demo phone +996 700 123 456 and broken old machine-translations only)
                sm_row = db.query(SiteSetting).filter(SiteSetting.key == "social_media_config").first()
                wa_row = db.query(SiteSetting).filter(SiteSetting.key == "whatsapp").first()
                real_wa = (wa_row.value or "").strip() if wa_row else ""
                if sm_row and sm_row.value:
                    sm_cfg = json.loads(sm_row.value)
                    sm_changed = False
                    if isinstance(sm_cfg, dict):
                        if real_wa and real_wa != "+996 700 123 456":
                            for card in sm_cfg.get("cards") or []:
                                if isinstance(card, dict) and card.get("platform") == "whatsapp" and card.get("title") == "+996 700 123 456":
                                    card["title"] = real_wa
                                    sm_changed = True

                        tr_map = sm_cfg.get("translations")
                        if isinstance(tr_map, dict):
                            # Fix broken exact phrases per language without touching user-customized content
                            exact_badge_fixes = {
                                "en": ("Sotsialdyk Tarmaktar", "Social Media"),
                                "tr": ("Sotsialdyk Tarmaktar", "Sosyal Medya"),
                                "ru": ("Социалдык тармактар", "Социальные сети"),
                            }
                            for lang_code, (bad, good) in exact_badge_fixes.items():
                                lang_obj = tr_map.get(lang_code)
                                if isinstance(lang_obj, dict) and lang_obj.get("badge") == bad:
                                    lang_obj["badge"] = good
                                    sm_changed = True

                            card_phrase_fixes = {
                                "en": {
                                    "instagram_1": {"button_text": ("Instagramdan zhazyluu", "Follow on Instagram")},
                                    "youtube_1": {"subtitle": ("4K formatsandagy expedition tasmalara", "4K Expedition Films")},
                                    "telegram_1": {"button_text": ("Kanalga Koshuluu", "Join Channel")},
                                },
                                "tr": {
                                    "instagram_1": {"button_text": ("Instagramdan zhazyluu", "Instagram'da Takip Et")},
                                    "youtube_1": {"subtitle": ("4K formatsandagy expedition tasmalara", "4K Keşif Filmleri")},
                                    "telegram_1": {"button_text": ("Kanalga Koshuluu", "Kanala Katıl")},
                                },
                                "ru": {
                                    "instagram_1": {
                                        "subtitle": ("Ежедневные события и барабаны", "Ежедневные сторис и Reels"),
                                        "button_text": ("Инстаграмдан жазылуу", "Подписаться в Instagram"),
                                    },
                                    "youtube_1": {
                                        "subtitle": ("4K форматындагы экспедиция тасмалары", "Фильмы экспедиций в 4K"),
                                    },
                                    "telegram_1": {
                                        "button_text": ("Каналга кошулуу", "Присоединиться к каналу"),
                                    },
                                },
                            }
                            for lang_code, card_fixes in card_phrase_fixes.items():
                                lang_obj = tr_map.get(lang_code)
                                cards_tr = lang_obj.get("cards") if isinstance(lang_obj, dict) else None
                                if not isinstance(cards_tr, dict):
                                    continue
                                for cid, field_map in card_fixes.items():
                                    c_obj = cards_tr.get(cid)
                                    if isinstance(c_obj, dict):
                                        for fld, (bad, good) in field_map.items():
                                            if c_obj.get(fld) == bad:
                                                c_obj[fld] = good
                                                sm_changed = True
                                if real_wa and real_wa != "+996 700 123 456":
                                    wa_tr = cards_tr.get("whatsapp_1")
                                    if isinstance(wa_tr, dict) and wa_tr.get("title") == "+996 700 123 456":
                                        wa_tr["title"] = real_wa
                                        sm_changed = True

                    if sm_changed:
                        sm_row.value = json.dumps(sm_cfg, ensure_ascii=False)
                        db.add(sm_row)
                        db.commit()
            except Exception as e:
                print(f"Notice: safe content translation repair: {e}")

            if rev_updated or tm_updated:
                db.commit()
    except Exception as e:
        print(f"Notice: safe translation backfill: {e}")

threading.Thread(target=backfill_missing_translations_safely, daemon=True).start()


def seed_default_faqs():
    with SessionLocal() as db:
        if db.query(FAQ).count() > 0:
            return

        defaults = [
            {
                "section": "home",
                "target_sections": ["home"],
                "question": "How do I book a tour?",
                "answer": "Choose the tour you love, select your dates, and send a message via WhatsApp or the booking form. Our team will confirm availability and guide you through the next steps.",
                "translations": {"ru": {"question": "Как забронировать тур?", "answer": "Выберите понравившийся тур, укажите даты и отправьте сообщение в WhatsApp или через форму бронирования. Наша команда подтвердит доступность и поможет на следующих шагах."}, "ky": {"question": "Турду кантип брондойм?", "answer": "Өзүңүзгө жаккан турду тандап, даталарды көрсөтүп, WhatsApp аркылуу же бронювання формасы аркылуу билдирүү жөнөткөнүңүздө, командаңыз жеткиликтүүлүгүн ырастап, кийинки кадамдарды жардам берет."}, "tr": {"question": "Tur nasıl rezervasyon yapılır?", "answer": "Beğendiğiniz turu seçin, tarihlerinizi belirtin ve WhatsApp üzerinden veya rezervasyon formu ile mesaj gönderin. Ekibimiz müsaitliği onaylayıp sonraki adımlarda size rehberlik eder."}},
                "is_active": True,
                "sort_order": 0,
            },
            {
                "section": "home",
                "target_sections": ["home"],
                "question": "Can I customize a private trip?",
                "answer": "Yes. We can build a private itinerary for couples, families, friends, or photographers according to your travel dates and interests.",
                "translations": {"ru": {"question": "Можно ли сделать индивидуальную поездку?", "answer": "Да. Мы можем подготовить индивидуальный маршрут для пар, семей, друзей или фотографов с учетом ваших дат и интересов."}, "ky": {"question": "Жеке сапарды ыңгайлаштыруу мүмкүнбү?", "answer": "Ооба. Биз сиздин даталарыңызга жана кызыкчылыктарыңызга ылайык, жуптар, үй-бүлөлөр, достор же фотографтар үчүн жеке маршрут түзөбүз."}, "tr": {"question": "Özel bir seyahati kişiselleştirebilir miyiz?", "answer": "Evet. Seyahat tarihleriniz ve ilgi alanlarınız doğrultusunda çiftler, aileler, arkadaşlar veya fotoğrafçılar için özel bir rota hazırlayabiliriz."}},
                "is_active": True,
                "sort_order": 1,
            },
            {
                "section": "tour_detail",
                "target_sections": ["tour_detail"],
                "question": "Do you offer support during the trip?",
                "answer": "Yes. Every tour includes local support, 4x4 transport, and direct WhatsApp assistance for any urgent issue during the journey.",
                "translations": {"ru": {"question": "Вы помогаете во время поездки?", "answer": "Да. Каждый тур включает локальную поддержку, транспорт 4x4 и прямую помощь через WhatsApp в случае любого срочного вопроса во время поездки."}, "ky": {"question": "Сапар жүргөндө жардам бересизби?", "answer": "Ооба. Ар бир тур жергиликтүү колдоо, 4x4 унаа жана сапар жүрүп жатканда кез келген шұғыл маселеде WhatsApp аркылуу түз жардамды камтыйт."}, "tr": {"question": "Gezinin sırasında destek sağlıyor musunuz?", "answer": "Evet. Her tur yerel destek, 4x4 ulaşım ve yolculuk sırasında ortaya çıkan acil durumlarda doğrudan WhatsApp yardımı içerir."}},
                "is_active": True,
                "sort_order": 2,
            },
        ]

        for item in defaults:
            db.add(
                FAQ(
                    section=item["section"],
                    target_sections=json.dumps(item["target_sections"]),
                    question=item["question"],
                    answer=item["answer"],
                    translations=json.dumps(item["translations"], ensure_ascii=False),
                    is_active=item["is_active"],
                    sort_order=item["sort_order"],
                )
            )
        db.commit()


if not _is_production_environment():
    seed_default_faqs()

    from seed_attractions import seed_default_attractions
    with SessionLocal() as db:
        seed_default_attractions(db)


_is_prod = _is_production_environment()

app = FastAPI(
    title="Elaman Travel API",
    description="Kyrgyzstan tourism platform backend",
    version="1.0.0",
    docs_url=None if _is_prod else "/docs",
    redoc_url=None if _is_prod else "/redoc",
    openapi_url=None if _is_prod else "/openapi.json",
)

session_https_only, session_same_site = _get_session_cookie_settings()

app.add_middleware(GZipMiddleware, minimum_size=500)

app.add_middleware(
    SessionMiddleware,
    secret_key=settings.session_secret_key,
    session_cookie="session",
    same_site=session_same_site,
    https_only=session_https_only,
    max_age=60 * 60 * 8,
)

cors_allowed_origins = _get_cors_allowed_origins()
allow_origin_regex = None
if not _is_prod:
    allow_origin_regex = r"^https?://(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)(:\d+)?$"

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_allowed_origins,
    allow_origin_regex=allow_origin_regex,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "Accept", "Accept-Language", "X-Requested-With"],
)


from fastapi.responses import JSONResponse

_MAX_JSON_BODY_BYTES = 2 * 1024 * 1024  # 2 MB cap for non-media API requests
_SENSITIVE_NOSTORE_PREFIXES = ("/admin/", "/bookings/", "/private-inquiries/", "/settings/admin", "/faqs/all")


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    # Reject oversized non-upload payloads early (DoS protection)
    if request.method.upper() in {"POST", "PUT", "PATCH"} and not request.url.path.startswith("/media/"):
        cl_header = request.headers.get("content-length")
        if cl_header:
            try:
                if int(cl_header) > _MAX_JSON_BODY_BYTES:
                    return JSONResponse(status_code=413, content={"detail": "Payload too large"})
            except ValueError:
                pass

    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()")
    response.headers.setdefault("X-XSS-Protection", "1; mode=block")
    if _is_prod:
        response.headers.setdefault("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload")
    if request.url.path.startswith(_SENSITIVE_NOSTORE_PREFIXES):
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, private"
        response.headers["Pragma"] = "no-cache"
    return response


@app.get("/")
def home():
    return {"message": "Elaman Travel API is running"}


@app.get("/health")
def health_check():
    return {"status": "ok"}


app.include_router(tours_router)
app.include_router(bookings_router)
app.include_router(admin_router)
app.include_router(tour_details_router)
app.include_router(media_router)
app.include_router(tour_departures_router)
app.include_router(team_members_router)
app.include_router(private_inquiries_router)
app.include_router(reviews_router)
app.include_router(settings_router)
app.include_router(faqs_router)
app.include_router(translations_router)
app.include_router(attractions_router)
app.include_router(destinations_router)
app.include_router(ai_concierge_router)
