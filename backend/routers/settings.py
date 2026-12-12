import json
import logging
import re
from typing import Any, Optional
from concurrent.futures import ThreadPoolExecutor, as_completed

logger = logging.getLogger(__name__)
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy import select
from sqlalchemy.orm import Session
import os

from database import get_db
from models.setting import SiteSetting
from schemas.setting import SettingsBulkUpdate
from security import require_admin

SENSITIVE_SETTING_KEYS = {
    "gemini_api_key",
    "openai_api_key",
    "smtp_password",
    "r2_secret_access_key",
    "session_secret_key",
}


def _is_sensitive_setting_key(key: str) -> bool:
    normalized = (key or "").strip().lower()
    if normalized in SENSITIVE_SETTING_KEYS:
        return True
    return any(marker in normalized for marker in ("api_key", "secret", "password", "private_key"))


def _mask_secret(value: str) -> str:
    clean = (value or "").strip()
    if not clean:
        return ""
    if len(clean) <= 8:
        return "••••••••"
    return f"{clean[:4]}••••••••{clean[-4:]}"
from routers.translations import (
    google_translate_single,
    offline_glossary_translate,
    apply_glossary_fixes,
)

router = APIRouter(prefix="/settings", tags=["Settings"])


def _is_production_environment() -> bool:
    return (os.getenv("ENVIRONMENT") or "development").strip().lower() == "production"


def _get_default_media_base_url() -> str:
    if _is_production_environment():
        configured = os.getenv("API_BASE_URL", "").strip()
        if configured:
            return configured.rstrip("/")
        return "https://api.elamantravel.com"
    return "http://localhost:8000"


def normalize_whatsapp_digits(phone: str) -> str:
    """Strips formatting (+, spaces, dashes, brackets) and ensures clean wa.me digits."""
    digits = re.sub(r"\D", "", str(phone or ""))
    if not digits:
        return "996700123456"
    if digits.startswith("996"):
        return digits
    if digits.startswith("0") and len(digits) == 10:
        return "996" + digits[1:]
    return digits

DEFAULT_SETTINGS = {
    # ── AI Auto-Translation & Concierge (Google Gemini) ──
    "gemini_api_key": "",
    "gemini_model": "gemini-3.5-flash",

    # ── Сайттын Логотиби (Site Logo & Favicon) ──
    "site_logo": "",
    "site_logo_hide_text": "false",
    "site_favicon": "",

    # ── Байланыш жана Соцтармактар ──
    "site_title": "Elaman Travel",
    "phone": "+996 700 123 456",
    "whatsapp": "+996 700 123 456",
    "email": "info@elamantravel.kg",
    "address": "Бишкек шаары, Чүй проспектиси 124",
    "work_hours": "Дүйшөмбү - Ишемби: 09:00 - 19:00",
    "instagram": "https://www.instagram.com/elaman_travel_kg/",
    "facebook": "https://facebook.com/elamantravel",
    "telegram": "https://t.me/elamantravel",
    "youtube": "https://youtube.com/@elamantravel",

    # ── 1. Башкы баннер (Hero Section - Image 1) ──
    "hero_title": "Discover Kyrgyzstan\nwith Locals",
    "hero_subtitle": "Culturally rich group & private tours throughout Kyrgyzstan and Central Asia",
    "hero_bg_image": "https://images.unsplash.com/photo-1610720684893-619cd7a5cde5?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    "hero_badge_1": "🚙 Group & Private Tours",
    "hero_badge_2": "🏕️ Authentic Nomadic Routes",
    "hero_badge_3": "🌐 🇰🇬 🇹🇷 🇷🇺 🇺🇸 English, Russian, Turkish & Kyrgyz",

    # ── 2. Биздин философия / Карточкалар (Our History - Image 2) ──
    "history_tag": "Our History",
    "history_title": "We don't sell trips. We\ncraft journeys.",
    "history_quote": "“We built Elaman Travel for the traveler we used to be — curious, budget-aware, and looking for authentic adventures with people who actually cared.”",
    "history_card_1_img": "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&auto=format&fit=crop&q=80",
    "history_card_2_img": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop&q=80",
    "history_card_3_img": "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop&q=80",
    "history_card_4_img": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80",

    # ── 3. Биз жөнүндө & Статистика (About Us - Image 3) ──
    "about_tag": "Our Story",
    "about_title": "About us",
    "about_desc": "Elaman Travel is a young and dynamic team of professionals with a fresh perspective on travel. We bring innovation to itineraries and create truly fun trips through the mountains and authentic corners of Central Asia, keeping the nomadic spirit alive in every journey.",
    "about_stat_1_num": "5+",
    "about_stat_1_label": "Years of experience",
    "about_stat_2_num": "1200+",
    "about_stat_2_label": "Happy travellers",
    "about_stat_3_num": "41+",
    "about_stat_3_label": "Routes & Tours",
    "about_video_cover": "https://images.unsplash.com/photo-1596793393989-9a1ac5a66574?w=1200&auto=format&fit=crop&q=80",
    "about_video_title": "Watch: The Magic of Kyrgyzstan (1:45)",
    "about_video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ",

    # ── Өлкөлөр жана Багыттар (Available Countries) ──
    "available_countries": '["Kyrgyzstan", "Kazakhstan", "Uzbekistan", "Tajikistan", "Turkey"]',

    # ── 4. Стандарттар & Артыкчылыктар (Core Values - Image 4) ──
    "values_tag": "Our Standards",
    "values_title": "Built on trust, safety, and care",
    "value_1_title": "Certified Local Guides",
    "value_1_desc": "Native mountain guides fluent in English, Russian, and Turkish. Deep historical knowledge, certified safety training, and authentic Kyrgyz hospitality.",
    "value_2_title": "Comfortable 4x4 Transport",
    "value_2_desc": "Modern off-road expedition vehicles (Land Cruiser, Lexus GX) with professional mountain drivers, climate control, and regular technical inspection.",
    "value_3_title": "Authentic Nomadic Stays",
    "value_3_desc": "Handpicked traditional yurt camps along alpine lakes and boutique guesthouses. Experience real nomadic culture, fresh national cuisine, and starry skies.",
    "value_4_title": "All-Inclusive & Transparent",
    "value_4_desc": "No hidden fees or surprise costs. Accommodation, 3 hot meals daily, national park permits, transport, and equipment are completely covered.",
    "value_5_title": "Safety & 24/7 Assistance",
    "value_5_desc": "Direct WhatsApp concierge, certified mountain first-aid kits, GPS navigation, and vetted high-altitude safety protocols on every remote route.",
    "value_6_title": "Tailored & Small Groups",
    "value_6_desc": "Intimate groups of 6–10 travelers or 100% bespoke private expeditions. Flexible pacing, photo stops whenever you want, and personalized routes.",

    # ── 5. Турларга кантип кошулуу керек (How to Join - Image 5) ──
    "process_tag": "Easy Process",
    "process_title": "How to join our tour?",
    "process_subtitle": "From your first dream to watching the sunset over nomadic lakes — joining our expeditions is simple, transparent, and hassle-free.",
    "step_1_title": "Choose Your Tour",
    "step_1_desc": "Browse our upcoming group tours or let our AI Concierge match the perfect route for your schedule and budget.",
    "step_1_badge": "10+ Routes Available",
    "step_2_title": "Select Dates & Details",
    "step_2_desc": "Click “Book Now” on any tour page or reach us via WhatsApp. Specify traveler count and any extra services (drones, single room).",
    "step_2_badge": "Fast Online Form",
    "step_3_title": "Pay 30% Deposit",
    "step_3_desc": "Secure your spot in the group with a flexible 30% reservation deposit. We send the official contract, checklist, and group chat link.",
    "step_3_badge": "100% Guaranteed Spot",
    "step_4_title": "Meet Group & Explore!",
    "step_4_desc": "Arrive at the meeting point in Bishkek, Tashkent, or Almaty. Meet your mountain guide, hop in comfortable 4x4 transport, and enjoy!",
    "step_4_badge": "All Logistics Handled",
    "step_cta_group_btn": "Explore All Group Tours",
    "step_cta_whatsapp_btn": "Ask Us on WhatsApp",
    "faq_items": '[{"question":"How do I book a tour?","answer":"Choose the tour you love, select your dates, and send a message via WhatsApp or the booking form. Our team will confirm availability and guide you through the next steps."},{"question":"Can I customize a private trip?","answer":"Yes. We can build a private itinerary for couples, families, friends, or photographers according to your travel dates and interests."},{"question":"Do you offer support during the trip?","answer":"Yes. Every tour includes local support, 4x4 transport, and direct WhatsApp assistance for any urgent issue during the journey."}]',

    # ── 6. Инстаграм лентасы (6 посттун конкреттүү шилтемелери & маалыматы) ──
    "ig_post_1_url": "https://www.instagram.com/p/DebRnAYjqhG/?utm_source=ig_web_copy_link&mdxt=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==",
    "ig_post_1_image": f"{_get_default_media_base_url()}/media/images/settings/859d34ee03fb42449f2440a88ad9536f.jpg",    "ig_post_1_likes": "278",
    "ig_post_1_comments": "14",
    "ig_post_1_shares": "3",

    "ig_post_2_url": "https://www.instagram.com/elaman_travel_kg/",
    "ig_post_2_image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop&q=80",
    "ig_post_2_likes": "1.9k",
    "ig_post_2_comments": "88",
    "ig_post_2_shares": "54",

    "ig_post_3_url": "https://www.instagram.com/elaman_travel_kg/",
    "ig_post_3_image": "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=800&auto=format&fit=crop&q=80",
    "ig_post_3_likes": "3.4k",
    "ig_post_3_comments": "164",
    "ig_post_3_shares": "120",

    "ig_post_4_url": "https://www.instagram.com/elaman_travel_kg/",
    "ig_post_4_image": "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&auto=format&fit=crop&q=80",
    "ig_post_4_likes": "2.2k",
    "ig_post_4_comments": "97",
    "ig_post_4_shares": "63",

    "ig_post_5_url": "https://www.instagram.com/elaman_travel_kg/",
    "ig_post_5_image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80",
    "ig_post_5_likes": "4.1k",
    "ig_post_5_comments": "245",
    "ig_post_5_shares": "178",

    "ig_post_6_url": "https://www.instagram.com/elaman_travel_kg/",
    "ig_post_6_image": "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800&auto=format&fit=crop&q=80",
    "ig_post_6_likes": "2.6k",
    "ig_post_6_comments": "130",
    "ig_post_6_shares": "92",
}


@router.get("/")
def get_settings(db: Session = Depends(get_db)):
    rows = db.scalars(select(SiteSetting)).all()
    data = {k: v for k, v in DEFAULT_SETTINGS.items() if not _is_sensitive_setting_key(k)}
    for row in rows:
        if _is_sensitive_setting_key(row.key):
            continue
        data[row.key] = row.value
    data["whatsapp_clean"] = normalize_whatsapp_digits(data.get("whatsapp"))
    logger.info("GET /settings/ -> site_logo=%r, site_logo_hide_text=%r", data.get("site_logo"), data.get("site_logo_hide_text"))
    return data


@router.get("/admin")
def get_admin_settings(
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    rows = db.scalars(select(SiteSetting)).all()
    data = {k: v for k, v in DEFAULT_SETTINGS.items() if not _is_sensitive_setting_key(k)}
    raw_gemini_key = ""
    for row in rows:
        if row.key == "gemini_api_key":
            raw_gemini_key = (row.value or "").strip()
            continue
        if _is_sensitive_setting_key(row.key):
            continue
        data[row.key] = row.value
    if not raw_gemini_key:
        raw_gemini_key = (os.getenv("GEMINI_API_KEY") or "").strip()
    data["gemini_api_key"] = ""
    data["gemini_api_key_configured"] = bool(raw_gemini_key)
    data["gemini_api_key_masked"] = _mask_secret(raw_gemini_key)
    data["whatsapp_clean"] = normalize_whatsapp_digits(data.get("whatsapp"))
    return data


@router.post("/bulk")
def update_settings_bulk(
    body: SettingsBulkUpdate,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    try:
        settings_dict = dict(body.settings)
        # Never persist UI-only computed status fields
        settings_dict.pop("gemini_api_key_configured", None)
        settings_dict.pop("gemini_api_key_masked", None)

        if "whatsapp" in settings_dict:
            settings_dict["whatsapp_clean"] = normalize_whatsapp_digits(settings_dict.get("whatsapp"))

        # Fetch all existing settings in one query to avoid duplicate key violations
        rows = db.scalars(select(SiteSetting)).all()
        existing_map = {row.key: row for row in rows}

        for key, val in settings_dict.items():
            str_val = "" if val is None else str(val).strip()
            # Keep existing secret key if admin saved other settings with blank/masked input
            if _is_sensitive_setting_key(key) and (not str_val or "••••" in str_val):
                continue
            if key in existing_map:
                existing_map[key].value = str_val
            else:
                new_setting = SiteSetting(
                    key=key,
                    value=str_val,
                    description="Тазаланган WhatsApp номери" if key == "whatsapp_clean" else None,
                )
                db.add(new_setting)
                existing_map[key] = new_setting  # Track so it cannot be added twice

        # Synchronize social platform URLs into social_media_config cards if present
        social_keys = [k for k in ["instagram", "telegram", "facebook", "youtube"] if k in settings_dict]
        if social_keys and SOCIAL_MEDIA_SETTING_KEY in existing_map:
            try:
                cfg_row = existing_map[SOCIAL_MEDIA_SETTING_KEY]
                if cfg_row.value:
                    cfg_obj = json.loads(cfg_row.value)
                    if isinstance(cfg_obj, dict) and isinstance(cfg_obj.get("cards"), list):
                        updated_cfg = False
                        for card in cfg_obj["cards"]:
                            card_platform = (card.get("platform") or "").strip().lower()
                            if card_platform in settings_dict:
                                new_u = str(settings_dict[card_platform] or "").strip()
                                if card.get("url") != new_u:
                                    card["url"] = new_u
                                    updated_cfg = True
                        if updated_cfg:
                            cfg_row.value = json.dumps(cfg_obj, ensure_ascii=False)
            except Exception as sync_err:
                logger.warning("Could not sync social URLs to social_media_config: %s", sync_err)

        db.commit()
        return {
            "message": "Жөндөөлөр ийгиликтүү сакталды",
            "whatsapp_clean": settings_dict.get("whatsapp_clean", ""),
        }
    except Exception:
        db.rollback()
        logger.exception("Failed to save bulk settings")
        raise HTTPException(
            status_code=500,
            detail="Жөндөөлөрдү сактоодо ички ката кетти. Кайра аракет кылыңыз.",
        )


class FetchInstagramPostRequest(BaseModel):
    url: str


@router.post("/fetch-instagram-post")
def fetch_instagram_post(
    body: FetchInstagramPostRequest,
    admin: str = Depends(require_admin),
):
    """
    Fetches real-time statistics (likes, comments, and thumbnail image) from Instagram
    via public OpenGraph metadata without requiring login credentials.
    """
    import html
    import re
    import ssl
    import urllib.request
    import uuid
    from r2_storage import create_r2_client, get_bucket_name

    raw_url = (body.url or "").strip()
    if not raw_url:
        raise HTTPException(status_code=400, detail="Инстаграм шилтемесин жазыңыз")

    m_url = re.search(r'https?://(?:www\.)?instagram\.com/(?:p|reel|tv)/([^/?#&]+)', raw_url)
    if not m_url:
        m_short = re.search(r'(?:^|/)(?:p|reel|tv)/([^/?#&]+)', raw_url)
        if m_short:
            shortcode = m_short.group(1)
        else:
            clean = raw_url.strip("/").split("/")[-1]
            if len(clean) >= 9 and len(clean) <= 15 and re.match(r'^[A-Za-z0-9_-]+$', clean):
                shortcode = clean
            else:
                raise HTTPException(status_code=400, detail="Туура эмес Инстаграм шилтемеси (мисалы: https://www.instagram.com/p/...)")
    else:
        shortcode = m_url.group(1)

    clean_url = f"https://www.instagram.com/p/{shortcode}/"

    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        "Sec-Fetch-Dest": "document",
        "Sec-Fetch-Mode": "navigate",
        "Sec-Fetch-Site": "none",
        "Sec-Fetch-User": "?1",
        "Upgrade-Insecure-Requests": "1",
    }

    ctx = ssl.create_default_context()
    req = urllib.request.Request(clean_url, headers=headers)
    try:
        with urllib.request.urlopen(req, context=ctx, timeout=10) as resp:
            page_html = resp.read().decode("utf-8", errors="ignore")
    except Exception:
        logger.exception("Failed to fetch Instagram post metadata")
        raise HTTPException(status_code=502, detail="Инстаграмга туташуу оңунан чыккан жок.")

    # Extract og:description
    descs = re.findall(
        r'<meta[^>]+(?:name=[\"\']description[\"\']|property=[\"\']og:description[\"\'])[^>]+content=[\"\']([^\"\']+)[\"\']',
        page_html,
        re.I,
    )
    if not descs:
        descs = re.findall(
            r'<meta[^>]+content=[\"\']([^\"\']+)[\"\'][^>]+(?:name=[\"\']description[\"\']|property=[\"\']og:description[\"\'])',
            page_html,
            re.I,
        )

    desc_text = html.unescape(descs[0]) if descs else ""

    likes = None
    comments = None

    # Matches "278 likes, 14 comments" or "1,234 likes" or "2.8k likes"
    m_likes = re.search(r'([0-9.,kmKM]+)\s+likes?', desc_text, re.I)
    if m_likes:
        likes = m_likes.group(1).replace(",", "")

    # Video/Reel views if like count is not shown
    m_views = re.search(r'([0-9.,kmKM]+)\s+views?', desc_text, re.I)
    if not likes and m_views:
        likes = m_views.group(1).replace(",", "")

    m_comments = re.search(r'([0-9.,kmKM]+)\s+comments?', desc_text, re.I)
    if m_comments:
        comments = m_comments.group(1).replace(",", "")

    # Extract og:image
    imgs = re.findall(
        r'<meta[^>]+(?:property=[\"\']og:image[\"\']|name=[\"\']og:image[\"\'])[^>]+content=[\"\']([^\"\']+)[\"\']',
        page_html,
        re.I,
    )
    if not imgs:
        imgs = re.findall(
            r'<meta[^>]+content=[\"\']([^\"\']+)[\"\'][^>]+(?:property=[\"\']og:image[\"\']|name=[\"\']og:image[\"\'])',
            page_html,
            re.I,
        )

    raw_img_url = html.unescape(imgs[0]) if imgs else None
    local_img_url = None

    # Try downloading and caching thumbnail locally so it never expires
    if raw_img_url:
        try:
            from urllib.parse import urlparse
            parsed_img = urlparse(raw_img_url)
            host = (parsed_img.hostname or "").lower()
            allowed_img_host = (
                parsed_img.scheme == "https"
                and (
                    host.endswith(".cdninstagram.com")
                    or host == "cdninstagram.com"
                    or host.endswith(".fbcdn.net")
                    or host == "fbcdn.net"
                    or host.endswith(".instagram.com")
                    or host == "instagram.com"
                )
            )
            if allowed_img_host:
                img_req = urllib.request.Request(raw_img_url, headers=headers)
                with urllib.request.urlopen(img_req, context=ctx, timeout=8) as img_resp:
                    img_bytes = img_resp.read(10 * 1024 * 1024)
                    if img_bytes and len(img_bytes) > 1000:
                        client = create_r2_client()
                        bucket = get_bucket_name()
                        img_key = f"settings/{uuid.uuid4().hex}.jpg"
                        client.put_object(
                            Bucket=bucket,
                            Key=img_key,
                            Body=img_bytes,
                            ContentType="image/jpeg",
                        )
                        local_img_url = f"/media/images/{img_key}"
        except Exception:
            local_img_url = raw_img_url

    # Sensible share count calculation
    calc_shares = "3"
    try:
        c_num = int(comments) if comments and comments.isdigit() else 10
        calc_shares = str(max(1, round(c_num * 0.25)))
    except Exception:
        calc_shares = "3"

    return {
        "success": True,
        "url": clean_url,
        "likes": likes or "0",
        "comments": comments or "0",
        "shares": calc_shares,
        "image_url": local_img_url or raw_img_url or "",
        "caption": desc_text[:140] if desc_text else "",
    }


# ============================================================================
# SHARED SOCIAL MEDIA SECTION (FOLLOW US ON SOCIAL MEDIA) - 5 TOUR PAGES
# ============================================================================

SOCIAL_MEDIA_SETTING_KEY = "social_media_config"

DEFAULT_SOCIAL_MEDIA_CONFIG = {
    "cards": [
        {
            "id": "instagram_1",
            "platform": "instagram",
            "badge_label": "Instagram",
            "title": "@elaman_travel_kg",
            "subtitle": "Daily stories & reels",
            "button_text": "Follow on Instagram",
            "url": "https://www.instagram.com/elaman_travel_kg/",
            "image_url": "https://images.unsplash.com/photo-1578894381163-e72c17f2d45f?w=800&auto=format&fit=crop&q=80",
            "sort_order": 0,
            "is_active": True,
        },
        {
            "id": "youtube_1",
            "platform": "youtube",
            "badge_label": "YouTube",
            "title": "Elaman Travel KG",
            "subtitle": "4K expedition travel films",
            "button_text": "Watch Expeditions",
            "url": "https://youtube.com/@elamantravel",
            "image_url": "https://images.unsplash.com/photo-1596793393989-9a1ac5a66574?w=800&auto=format&fit=crop&q=80",
            "sort_order": 1,
            "is_active": True,
        },
        {
            "id": "telegram_1",
            "platform": "telegram",
            "badge_label": "Telegram",
            "title": "@elamantravel",
            "subtitle": "Route announcements & chats",
            "button_text": "Join Channel",
            "url": "https://t.me/elamantravel",
            "image_url": "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=800&auto=format&fit=crop&q=80",
            "sort_order": 2,
            "is_active": True,
        },
        {
            "id": "whatsapp_1",
            "platform": "whatsapp",
            "badge_label": "WhatsApp",
            "title": "+996 700 123 456",
            "subtitle": "Direct coordinator support",
            "button_text": "Chat with Us",
            "url": "https://wa.me/996700123456?text=Hi%20Elaman%20Travel!%20I%20have%20questions%20about%20tours.",
            "image_url": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80",
            "sort_order": 3,
            "is_active": True,
        },
    ],
    "translations": {
        "tr": {
            "badge": "Sosyal Medya Topluluğu",
            "title": "Sosyal Medyada Bizi Takip Edin",
            "description": "Yüksek dağ geçitlerinden, turkuaz buzul göllerinden ve tarihi İpek Yolu sokaklarından canlı hikayeler",
            "cards": {
                "instagram_1": {
                    "badge_label": "Instagram",
                    "title": "@elaman_travel_kg",
                    "subtitle": "Günlük hikayeler & reels",
                    "button_text": "Instagram'da Takip Et",
                },
                "youtube_1": {
                    "badge_label": "YouTube",
                    "title": "Elaman Travel KG",
                    "subtitle": "4K keşif seyahat filmleri",
                    "button_text": "Keşifleri İzle",
                },
                "telegram_1": {
                    "badge_label": "Telegram",
                    "title": "@elamantravel",
                    "subtitle": "Rota duyuruları & sohbetler",
                    "button_text": "Kanala Katıl",
                },
                "whatsapp_1": {
                    "badge_label": "WhatsApp",
                    "title": "+996 700 123 456",
                    "subtitle": "Doğrudan koordinatör desteği",
                    "button_text": "Bizimle Sohbet Edin",
                },
            },
        },
        "ky": {
            "badge": "Социалдык тармактар",
            "title": "Бизди социалдык тармактардан көрүңүз",
            "description": "Бийик тоо ашууларынан, бирюза көлдөрдөн жана Улуу Жибек Жолунан түз эфирлер",
            "cards": {
                "instagram_1": {
                    "badge_label": "Instagram",
                    "title": "@elaman_travel_kg",
                    "subtitle": "Күн сайын окуялар & reels",
                    "button_text": "Инстаграмдан жазылуу",
                },
                "youtube_1": {
                    "badge_label": "YouTube",
                    "title": "Elaman Travel KG",
                    "subtitle": "4K форматындагы экспедиция тасмалары",
                    "button_text": "Сапарларды көрүү",
                },
                "telegram_1": {
                    "badge_label": "Telegram",
                    "title": "@elamantravel",
                    "subtitle": "Маршруттар жана талкуулар",
                    "button_text": "Каналга кошулуу",
                },
                "whatsapp_1": {
                    "badge_label": "WhatsApp",
                    "title": "+996 700 123 456",
                    "subtitle": "Түз координатордук колдоо",
                    "button_text": "Бизге жазыңыз",
                },
            },
        },
        "en": {
            "badge": "Social Community",
            "title": "Follow us on social media",
            "description": "Live stories from high mountain passes, turquoise alpine lakes, and historic Silk Road alleys",
            "cards": {
                "instagram_1": {
                    "badge_label": "Instagram",
                    "title": "@elaman_travel_kg",
                    "subtitle": "Daily stories & reels",
                    "button_text": "Follow on Instagram",
                },
                "youtube_1": {
                    "badge_label": "YouTube",
                    "title": "Elaman Travel KG",
                    "subtitle": "4K expedition travel films",
                    "button_text": "Watch Expeditions",
                },
                "telegram_1": {
                    "badge_label": "Telegram",
                    "title": "@elamantravel",
                    "subtitle": "Route announcements & chats",
                    "button_text": "Join Channel",
                },
                "whatsapp_1": {
                    "badge_label": "WhatsApp",
                    "title": "+996 700 123 456",
                    "subtitle": "Direct coordinator support",
                    "button_text": "Chat with Us",
                },
            },
        },
        "ru": {
            "badge": "Социальные сети",
            "title": "Следите за нами в соцсетях",
            "description": "Живые истории с горных перевалов, бирюзовых озер и древних улочек Шелкового пути",
            "cards": {
                "instagram_1": {
                    "badge_label": "Instagram",
                    "title": "@elaman_travel_kg",
                    "subtitle": "Ежедневные сторис и рилсы",
                    "button_text": "Подписаться в Instagram",
                },
                "youtube_1": {
                    "badge_label": "YouTube",
                    "title": "Elaman Travel KG",
                    "subtitle": "Фильмы об экспедициях в 4K",
                    "button_text": "Смотреть экспедиции",
                },
                "telegram_1": {
                    "badge_label": "Telegram",
                    "title": "@elamantravel",
                    "subtitle": "Анонсы маршрутов и чаты",
                    "button_text": "Вступить в канал",
                },
                "whatsapp_1": {
                    "badge_label": "WhatsApp",
                    "title": "+996 700 123 456",
                    "subtitle": "Прямая связь с координатором",
                    "button_text": "Написать нам",
                },
            },
        },
    },
}


class SocialCardItem(BaseModel):
    id: str
    platform: str = "instagram"
    badge_label: str = ""
    title: str = ""
    subtitle: str = ""
    button_text: str = ""
    url: str = ""
    image_url: str = ""
    sort_order: int = 0
    is_active: bool = True


class SocialMediaUpdateRequest(BaseModel):
    cards: list[SocialCardItem] = []
    translations: dict[str, dict[str, Any]] = {}


class SocialMediaAutoTranslateRequest(BaseModel):
    source_lang: str = "tr"
    badge: str = ""
    title: str = ""
    description: str = ""
    cards: dict[str, dict[str, str]] = {}


@router.get("/social-media")
def get_public_social_media(
    lang: Optional[str] = Query("tr"),
    db: Session = Depends(get_db),
):
    """
    Public endpoint: Returns localized settings for the 'Follow us on social media'
    section across Group Tours, Private Tours, Dream Tour, Destinations & Attractions.
    """
    current_lang = (lang or "tr").strip().lower()
    if current_lang not in ["ky", "tr", "en", "ru"]:
        current_lang = "tr"

    # Query all site settings to provide fallback platform URLs
    site_settings_rows = db.scalars(select(SiteSetting)).all()
    site_settings_map = {row.key: (row.value or "").strip() for row in site_settings_rows if row.key}

    row = db.scalar(select(SiteSetting).where(SiteSetting.key == SOCIAL_MEDIA_SETTING_KEY))
    cfg = None
    if row and row.value:
        try:
            cfg = json.loads(row.value)
        except Exception:
            cfg = None

    if not isinstance(cfg, dict):
        cfg = json.loads(json.dumps(DEFAULT_SOCIAL_MEDIA_CONFIG))

    translations = cfg.get("translations") or {}
    trans = translations.get(current_lang) or translations.get("tr") or translations.get("en") or {}
    card_trans = trans.get("cards") or {}

    raw_cards = cfg.get("cards") or []
    localized_cards = []

    for c in raw_cards:
        if not c.get("is_active", True):
            continue

        cid = str(c.get("id"))
        ct = card_trans.get(cid) or {}
        platform = (c.get("platform") or "instagram").strip().lower()

        card_url = (c.get("url") or "").strip()
        # If card URL is empty or "#", fallback to site setting for this platform
        if not card_url or card_url == "#":
            card_url = (site_settings_map.get(platform) or "").strip()

        # If still empty or "#", do not show a broken link: omit this card
        if not card_url or card_url == "#":
            continue

        localized_cards.append({
            "id": cid,
            "platform": platform,
            "badge_label": ct.get("badge_label") or c.get("badge_label") or "Social",
            "title": ct.get("title") or c.get("title") or "",
            "subtitle": ct.get("subtitle") or c.get("subtitle") or "",
            "button_text": ct.get("button_text") or c.get("button_text") or "Follow",
            "url": card_url,
            "image_url": c.get("image_url") or "",
            "sort_order": int(c.get("sort_order") or 0),
            "is_active": True,
        })

    localized_cards.sort(key=lambda x: x["sort_order"])

    return {
        "lang": current_lang,
        "badge": trans.get("badge") or "Social Community",
        "title": trans.get("title") or "Follow us on social media",
        "description": trans.get("description") or "",
        "cards": localized_cards,
        "translations": translations,
        "site_social": {
            "instagram": site_settings_map.get("instagram") or "",
            "telegram": site_settings_map.get("telegram") or "",
            "youtube": site_settings_map.get("youtube") or "",
            "facebook": site_settings_map.get("facebook") or "",
            "whatsapp": site_settings_map.get("whatsapp") or "",
        },
    }


@router.get("/admin/social-media")
def get_admin_social_media(
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    """
    Admin endpoint: Returns full multi-language configuration for the social media section.
    """
    row = db.scalar(select(SiteSetting).where(SiteSetting.key == SOCIAL_MEDIA_SETTING_KEY))
    cfg = None
    if row and row.value:
        try:
            cfg = json.loads(row.value)
        except Exception:
            cfg = None

    if not isinstance(cfg, dict):
        cfg = json.loads(json.dumps(DEFAULT_SOCIAL_MEDIA_CONFIG))

    if "cards" not in cfg or not isinstance(cfg["cards"], list):
        cfg["cards"] = list(DEFAULT_SOCIAL_MEDIA_CONFIG["cards"])

    if "translations" not in cfg or not isinstance(cfg["translations"], dict):
        cfg["translations"] = {}

    for l in ["ky", "tr", "en", "ru"]:
        if l not in cfg["translations"]:
            cfg["translations"][l] = DEFAULT_SOCIAL_MEDIA_CONFIG["translations"].get(l, {})

    return cfg


@router.post("/admin/social-media")
def save_admin_social_media(
    body: SocialMediaUpdateRequest,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    """
    Admin endpoint: Updates and persists the social media section configuration.
    """
    cards_data = [c.model_dump() for c in body.cards]
    translations_data = body.translations or {}

    # Synchronize card platform URLs back to individual SiteSetting keys
    for c in cards_data:
        platform = (c.get("platform") or "").strip().lower()
        url = (c.get("url") or "").strip()
        if platform in ["instagram", "telegram", "facebook", "youtube"] and url and url != "#":
            row_setting = db.scalar(select(SiteSetting).where(SiteSetting.key == platform))
            if row_setting:
                row_setting.value = url
            else:
                db.add(SiteSetting(key=platform, value=url, description=f"{platform.capitalize()} URL"))

    cfg = {
        "cards": cards_data,
        "translations": translations_data,
    }

    serialized = json.dumps(cfg, ensure_ascii=False)
    existing = db.scalar(select(SiteSetting).where(SiteSetting.key == SOCIAL_MEDIA_SETTING_KEY))
    if existing:
        existing.value = serialized
        existing.description = "5 баракчадагы социалдык тармактар блогу (Follow us on social media)"
    else:
        db.add(SiteSetting(
            key=SOCIAL_MEDIA_SETTING_KEY,
            value=serialized,
            description="5 баракчадагы социалдык тармактар блогу (Follow us on social media)",
        ))

    db.commit()
    return {"message": "Ийгиликтүү сакталды", "config": cfg}


@router.post("/admin/social-media/auto-translate")
def auto_translate_social_media(
    body: SocialMediaAutoTranslateRequest,
    admin: str = Depends(require_admin),
):
    """
    Translates all text fields of the social media section from source_lang into the other 3 languages.
    """
    src = (body.source_lang or "ky").lower()
    all_target_langs = [l for l in ["ky", "tr", "en", "ru"] if l != src]

    out_translations = {
        src: {
            "badge": body.badge,
            "title": body.title,
            "description": body.description,
            "cards": dict(body.cards),
        }
    }

    for tl in all_target_langs:
        # Translate section header
        t_badge = google_translate_single(body.badge, target_lang=tl, source_lang="auto") or body.badge
        t_title = google_translate_single(body.title, target_lang=tl, source_lang="auto") or body.title
        t_desc = google_translate_single(body.description, target_lang=tl, source_lang="auto") or body.description

        t_cards: dict[str, dict[str, str]] = {}
        for card_id, c_fields in body.cards.items():
            t_card = {}
            for f_key, f_val in c_fields.items():
                if not isinstance(f_val, str) or not f_val.strip():
                    t_card[f_key] = f_val or ""
                    continue
                # For usernames like @elaman_travel_kg or phone numbers +996..., keep unchanged
                if f_val.startswith("@") or f_val.startswith("+") or "http" in f_val:
                    t_card[f_key] = f_val
                    continue

                translated = google_translate_single(f_val.strip(), target_lang=tl, source_lang="auto")
                if not translated:
                    translated = offline_glossary_translate(f_val.strip(), target_lang=tl, source_lang=src)
                t_card[f_key] = apply_glossary_fixes(translated or f_val, tl, f_val)
            t_cards[card_id] = t_card

        out_translations[tl] = {
            "badge": apply_glossary_fixes(t_badge, tl, body.badge),
            "title": apply_glossary_fixes(t_title, tl, body.title),
            "description": apply_glossary_fixes(t_desc, tl, body.description),
            "cards": t_cards,
        }

    return {"translations": out_translations}


DEFAULT_SHARED_INQUIRY_CONFIG = {
    "phone": "+996 700 123 456",
    "whatsapp": "+996 700 123 456",
    "email": "info@elaman_travel_kg",
    "translations": {
        "tr": {
            "left_badge": "Bize Ulaşın",
            "left_title": "Sorularınız mı var?\nSeyahatinizi\nbirlikte\nplanlayalım.",
            "left_desc": "",
            "wa_title": "Anında WhatsApp Sohbeti",
            "wa_status": "",
            "wa_btn_text": "Şimdi Yazın",
            "direct_contacts_title": "",
            "address": "Elaman Travel Merkez Ofisi, Bişkek, Kırgızistan",
            "form_badge": "",
            "form_title": "Özel Fiyat Teklifi Alın",
            "form_desc": "Seyahat tercihlerinizi girin, baş planlamacımız 15 dakika içinde size geri dönsün.",
            "name_label": "Adınız Soyadınız",
            "name_placeholder": "Adınız",
            "email_label": "E-posta Adresiniz",
            "email_placeholder": "you@example.com",
            "phone_label": "Telefon / WhatsApp",
            "phone_placeholder": "+996 ...",
            "message_label": "Mesaj (isteğe bağlı)",
            "message_placeholder": "Planlarınızdan bahsedin veya soru sorun...",
            "submit_btn_text": "Talep Gönder",
        },
        "ky": {
            "left_badge": "Биз менен байланышыңыз",
            "left_title": "Суроолоруңуз барбы?\nСаякатыңызды\nбирге\nпландайлы.",
            "left_desc": "",
            "wa_title": "Ыкчам WhatsApp чат",
            "wa_status": "",
            "wa_btn_text": "Азыр жазуу",
            "direct_contacts_title": "",
            "address": "Elaman Travel башкы кеңсеси, Бишкек шаары, Кыргызстан",
            "form_badge": "",
            "form_title": "Турдун баасын суроо",
            "form_desc": "Каалоолоруңузду жазыңыз, башкы координаторубуз 15 мүнөттүн ичинде байланышат.",
            "name_label": "Толук аты-жөнүңүз",
            "name_placeholder": "Атыңыз",
            "email_label": "Сиздин Email",
            "email_placeholder": "you@example.com",
            "phone_label": "Телефон / WhatsApp",
            "phone_placeholder": "+996 ...",
            "message_label": "Билдирүү (милдеттүү эмес)",
            "message_placeholder": "Пландарыңыз жөнүндө айтып бериңиз же суроо бериңиз...",
            "submit_btn_text": "Өтүнмө жөнөтүү",
        },
        "en": {
            "left_badge": "Get In Touch",
            "left_title": "Have questions?\nLet's plan your\njourney together.",
            "left_desc": "",
            "wa_title": "Instant WhatsApp Chat",
            "wa_status": "",
            "wa_btn_text": "Chat Now",
            "direct_contacts_title": "",
            "address": "Elaman Travel Headquarters, Bishkek, Kyrgyzstan",
            "form_badge": "",
            "form_title": "Request a Custom Quote",
            "form_desc": "Fill in your travel preferences and our lead planner will get back to you within 15 minutes.",
            "name_label": "Your Name",
            "name_placeholder": "Alexander",
            "email_label": "Email Address",
            "email_placeholder": "you@example.com",
            "phone_label": "Phone / WhatsApp",
            "phone_placeholder": "+996 ...",
            "message_label": "Special Requests or Message",
            "message_placeholder": "Tell us about your plans or ask a question...",
            "submit_btn_text": "Submit Request",
        },
        "ru": {
            "left_badge": "Свяжитесь с нами",
            "left_title": "Есть вопросы?\nДавайте спланируем\nваше\nпутешествие вместе.",
            "left_desc": "",
            "wa_title": "Мгновенный чат в WhatsApp",
            "wa_status": "",
            "wa_btn_text": "Написать сейчас",
            "direct_contacts_title": "",
            "address": "Главный офис Elaman Travel, г. Бишкек, Кыргызстан",
            "form_badge": "",
            "form_title": "Запросить расчет тура",
            "form_desc": "Заполните ваши пожелания к поездке, и наш старший координатор свяжется с вами в течение 15 минут.",
            "name_label": "Полное имя",
            "name_placeholder": "Ваше имя",
            "email_label": "Ваш Email",
            "email_placeholder": "you@example.com",
            "phone_label": "Телефон / WhatsApp",
            "phone_placeholder": "+996 ...",
            "message_label": "Сообщение (необязательно)",
            "message_placeholder": "Расскажите о ваших планах или задайте вопрос...",
            "submit_btn_text": "Отправить заявку",
        },
    },
}

SHARED_INQUIRY_SETTING_KEY = "shared_inquiry_config"


class SharedInquiryUpdateRequest(BaseModel):
    phone: Optional[str] = None
    whatsapp: Optional[str] = None
    email: Optional[str] = None
    translations: dict[str, dict[str, Any]] = {}


class SharedInquiryAutoTranslateRequest(BaseModel):
    source_lang: str = "tr"
    fields: dict[str, Any] = {}


def _sanitize_shared_inquiry_translations(translations: dict) -> dict:
    legacy_markers = (
        "достопримечательности в один тур",
        "Запрос индивидуального маршрута)",
        "gezilecek yerleri tek bir turda",
        "combine these attractions into one tour",
        "кооз жерлерди бир турга бириктиргиңиз",
    )
    cleaned = {}
    for l in ["ky", "tr", "en", "ru"]:
        default_t = dict(DEFAULT_SHARED_INQUIRY_CONFIG["translations"][l])
        cur_t = dict(translations.get(l) or {})
        blob = " ".join(str(v or "") for v in cur_t.values())
        if not cur_t or any(m in blob for m in legacy_markers):
            cleaned[l] = default_t
        else:
            merged_t = {**default_t}
            for k, v in cur_t.items():
                if isinstance(v, str) and v.strip():
                    merged_t[k] = v.rstrip(")") if v.endswith(")") and "(" not in v else v
            cleaned[l] = merged_t
    return cleaned


@router.get("/shared-inquiry")
def get_public_shared_inquiry(
    lang: Optional[str] = Query("tr"),
    db: Session = Depends(get_db),
):
    """
    Public endpoint: Returns localized settings for the shared Contact & Custom Inquiry
    section across Group Tours, Private Tours, Dream Tour, Destinations & Attractions.
    """
    current_lang = (lang or "tr").strip().lower()
    if current_lang not in ["ky", "tr", "en", "ru"]:
        current_lang = "tr"

    row = db.scalar(select(SiteSetting).where(SiteSetting.key == SHARED_INQUIRY_SETTING_KEY))
    cfg = None
    if row and row.value:
        try:
            cfg = json.loads(row.value)
        except Exception:
            cfg = None

    if not isinstance(cfg, dict):
        cfg = json.loads(json.dumps(DEFAULT_SHARED_INQUIRY_CONFIG))

    translations = _sanitize_shared_inquiry_translations(cfg.get("translations") or {})
    def_trans = DEFAULT_SHARED_INQUIRY_CONFIG["translations"].get(current_lang, DEFAULT_SHARED_INQUIRY_CONFIG["translations"]["ru"])
    trans = translations.get(current_lang) or def_trans

    phone = cfg.get("phone") or "+996 700 123 456"
    whatsapp = cfg.get("whatsapp") or phone
    email = cfg.get("email") or "info@elaman_travel_kg"
    whatsapp_clean = normalize_whatsapp_digits(whatsapp)

    # Compile unified payload
    res = {
        "lang": current_lang,
        "phone": phone,
        "whatsapp": whatsapp,
        "whatsapp_clean": whatsapp_clean,
        "email": email,
        # Sol İletişim Kartı
        "left_badge": trans.get("left_badge") or def_trans["left_badge"],
        "left_title": trans.get("left_title") or def_trans["left_title"],
        "left_desc": trans.get("left_desc") or "",
        "wa_title": trans.get("wa_title") or def_trans["wa_title"],
        "wa_status": trans.get("wa_status") or "",
        "wa_btn_text": trans.get("wa_btn_text") or def_trans["wa_btn_text"],
        "direct_contacts_title": trans.get("direct_contacts_title") or "",
        "address": trans.get("address") or def_trans["address"],
        # Sağ Talep Formu
        "form_badge": trans.get("form_badge") or "",
        "form_title": trans.get("form_title") or def_trans["form_title"],
        "form_desc": trans.get("form_desc") or def_trans["form_desc"],
        "name_label": trans.get("name_label") or def_trans["name_label"],
        "name_placeholder": trans.get("name_placeholder") or def_trans["name_placeholder"],
        "email_label": trans.get("email_label") or def_trans["email_label"],
        "email_placeholder": trans.get("email_placeholder") or def_trans["email_placeholder"],
        "phone_label": trans.get("phone_label") or def_trans["phone_label"],
        "phone_placeholder": trans.get("phone_placeholder") or def_trans["phone_placeholder"],
        "message_label": trans.get("message_label") or def_trans["message_label"],
        "message_placeholder": trans.get("message_placeholder") or def_trans["message_placeholder"],
        "submit_btn_text": trans.get("submit_btn_text") or def_trans["submit_btn_text"],
        # Full translations map for client-side instant responsiveness
        "translations": translations,
    }
    return res


@router.get("/admin/shared-inquiry")
def get_admin_shared_inquiry(
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    """
    Admin endpoint: Returns full multi-language configuration for the shared inquiry section.
    """
    row = db.scalar(select(SiteSetting).where(SiteSetting.key == SHARED_INQUIRY_SETTING_KEY))
    cfg = None
    if row and row.value:
        try:
            cfg = json.loads(row.value)
        except Exception:
            cfg = None

    if not isinstance(cfg, dict):
        cfg = json.loads(json.dumps(DEFAULT_SHARED_INQUIRY_CONFIG))

    cfg["translations"] = _sanitize_shared_inquiry_translations(cfg.get("translations") or {})
    cfg["whatsapp_clean"] = normalize_whatsapp_digits(cfg.get("whatsapp"))
    return cfg


@router.put("/admin/shared-inquiry")
@router.post("/admin/shared-inquiry")
def update_admin_shared_inquiry(
    body: SharedInquiryUpdateRequest,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    """
    Admin endpoint: Updates the full configuration for the shared Contact & Inquiry section.
    """
    phone = (body.phone or "").strip() or "+996 700 123 456"
    whatsapp = (body.whatsapp or "").strip() or phone
    email = (body.email or "").strip() or "info@elaman_travel_kg"
    whatsapp_clean = normalize_whatsapp_digits(whatsapp)

    cfg = {
        "phone": phone,
        "whatsapp": whatsapp,
        "whatsapp_clean": whatsapp_clean,
        "email": email,
        "translations": body.translations or {},
    }

    serialized = json.dumps(cfg, ensure_ascii=False)
    existing = db.scalar(select(SiteSetting).where(SiteSetting.key == SHARED_INQUIRY_SETTING_KEY))
    if existing:
        existing.value = serialized
        existing.description = "Тур баракчаларындагы жалпы байланыш жана сурам жөндөөлөрү (Have Questions)"
    else:
        db.add(SiteSetting(
            key=SHARED_INQUIRY_SETTING_KEY,
            value=serialized,
            description="Тур баракчаларындагы жалпы байланыш жана сурам жөндөөлөрү (Have Questions)",
        ))

    db.commit()
    return {"message": "Ийгиликтүү сакталды", "config": cfg}


@router.post("/admin/shared-inquiry/auto-translate")
def auto_translate_shared_inquiry(
    body: SharedInquiryAutoTranslateRequest,
    admin: str = Depends(require_admin),
):
    """
    Translates all text fields of the shared inquiry section from source_lang into the other 3 languages.
    """
    src = (body.source_lang or "ky").lower()
    fields = body.fields or {}
    all_target_langs = [l for l in ["ky", "tr", "en", "ru"] if l != src]

    out_translations = {src: dict(fields)}

    for tl in all_target_langs:
        t_dict: dict[str, Any] = {}
        for key, val in fields.items():
            if not isinstance(val, str) or not val.strip():
                t_dict[key] = val or ""
                continue
            
            raw_text = val.strip()
            translated = google_translate_single(raw_text, target_lang=tl, source_lang="auto")
            if not translated:
                translated = offline_glossary_translate(raw_text, target_lang=tl, source_lang=src)
            t_dict[key] = apply_glossary_fixes(translated or raw_text, tl, raw_text)

        out_translations[tl] = t_dict

    return {"translations": out_translations}


# ============================================================================
# HAYALİNİZDEKİ TURLAR (DREAM TOUR BUILDER & PAGE CONFIGURATION)
# ============================================================================

DREAM_TOUR_SETTING_KEY = "dream_tour_config"

DEFAULT_DREAM_TOUR_CONFIG = {
    "hero": {
        "badge": "✨ Custom Itinerary Builder",
        "title": "Build Your Dream Tour",
        "subtitle": "Answer 8 simple questions to create your personalized journey. In under 2 minutes, get a tailored quote and instant itinerary consultation.",
    },
    "nav": {
        "prev_text": "Previous",
        "next_text": "Next Step",
        "step_label": "Step",
        "of_label": "of",
        "completed_label": "Completed",
    },
    "steps": [
        {
            "step_num": 1,
            "tag": "Question 1",
            "title": "Where would you like to travel?",
            "is_multi": False,
            "grid_class": "grid-cols-2",
            "options": [
                {"id": "opt_1_1", "icon": "🇰🇬", "title": "Kyrgyzstan", "subtitle": "Alpine lakes, Tian Shan peaks & yurt stays", "value": "Kyrgyzstan", "sort_order": 1, "is_active": True},
                {"id": "opt_1_2", "icon": "🇰🇿", "title": "Kazakhstan", "subtitle": "Charyn Canyon, Kaindy & Almaty mountains", "value": "Kazakhstan", "sort_order": 2, "is_active": True},
                {"id": "opt_1_3", "icon": "🇺🇿", "title": "Uzbekistan", "subtitle": "Samarkand, Bukhara & Silk Road heritage", "value": "Uzbekistan", "sort_order": 3, "is_active": True},
                {"id": "opt_1_4", "icon": "🌏", "title": "Grand Silk Road", "subtitle": "Combined journey (KG + KZ + UZ)", "value": "Combined Central Asia Grand Tour", "sort_order": 4, "is_active": True},
            ],
        },
        {
            "step_num": 2,
            "tag": "Question 2",
            "title": "What kind of travel format do you prefer?",
            "is_multi": False,
            "grid_class": "",
            "options": [
                {"id": "opt_2_1", "icon": "🌟", "title": "Private Tailor-Made Tour", "subtitle": "100% flexibility with private 4x4 SUV and personal local guide", "value": "Private Tailor-Made Tour", "sort_order": 1, "is_active": True},
                {"id": "opt_2_2", "icon": "👥", "title": "Small Group Adventure", "subtitle": "Join like-minded international travelers (8-14 guests)", "value": "Small Group Adventure", "sort_order": 2, "is_active": True},
                {"id": "opt_2_3", "icon": "👨‍👩‍👧", "title": "Family & Kids Friendly Trip", "subtitle": "Comfortable pacing, gentle hikes, and safe family activities", "value": "Family & Kids Friendly", "sort_order": 3, "is_active": True},
                {"id": "opt_2_4", "icon": "📸", "title": "Photography & Nature Expedition", "subtitle": "Golden hours, drone-friendly viewpoints, and untamed spots", "value": "Photography & Nature Expedition", "sort_order": 4, "is_active": True},
            ],
        },
        {
            "step_num": 3,
            "tag": "Question 3",
            "title": "How many days do you plan for your journey?",
            "is_multi": False,
            "grid_class": "grid-cols-2",
            "options": [
                {"id": "opt_3_1", "icon": "⚡", "title": "1 – 3 Days", "subtitle": "Express escape / weekend trip", "value": "1 - 3 Days (Weekend / Express)", "sort_order": 1, "is_active": True},
                {"id": "opt_3_2", "icon": "🗓️", "title": "4 – 7 Days", "subtitle": "Classic essential highlights", "value": "4 - 7 Days (Classic Highlights)", "sort_order": 2, "is_active": True},
                {"id": "opt_3_3", "icon": "🗺️", "title": "8 – 12 Days", "subtitle": "Comprehensive deep dive", "value": "8 - 12 Days (Comprehensive Tour)", "sort_order": 3, "is_active": True},
                {"id": "opt_3_4", "icon": "🎒", "title": "13+ Days", "subtitle": "Grand multi-country expedition", "value": "13+ Days (Ultimate Expedition)", "sort_order": 4, "is_active": True},
            ],
        },
        {
            "step_num": 4,
            "tag": "Question 4",
            "title": "When are you planning to visit?",
            "is_multi": False,
            "grid_class": "grid-cols-2",
            "options": [
                {"id": "opt_4_1", "icon": "🌸", "title": "Spring (Apr – May)", "subtitle": "Wild blooming tulips & green valleys", "value": "Spring (April - May)", "sort_order": 1, "is_active": True},
                {"id": "opt_4_2", "icon": "☀️", "title": "Summer (Jun – Aug)", "subtitle": "High alpine passes, Son-Kul & warm lakes", "value": "Summer (June - August)", "sort_order": 2, "is_active": True},
                {"id": "opt_4_3", "icon": "🍂", "title": "Autumn (Sep – Oct)", "subtitle": "Golden foliage, pleasant weather & harvest", "value": "Autumn (September - October)", "sort_order": 3, "is_active": True},
                {"id": "opt_4_4", "icon": "❄️", "title": "Winter (Nov – Mar)", "subtitle": "Ski resort Karakol, hot springs & ice lakes", "value": "Winter (November - March)", "sort_order": 4, "is_active": True},
            ],
        },
        {
            "step_num": 5,
            "tag": "Question 5 (Multiple Choices)",
            "title": "What activities excite you most?",
            "is_multi": True,
            "grid_class": "grid-cols-2",
            "options": [
                {"id": "opt_5_1", "icon": "🏔️", "title": "Alpine Trekking", "subtitle": "Scenic trails & gorges", "value": "Alpine Trekking", "sort_order": 1, "is_active": True},
                {"id": "opt_5_2", "icon": "🐎", "title": "Horseback Riding", "subtitle": "Across high-altitude pastures", "value": "Horseback Riding", "sort_order": 2, "is_active": True},
                {"id": "opt_5_3", "icon": "⛺", "title": "Nomadic Yurt Stay", "subtitle": "Authentic hospitality & fires", "value": "Nomadic Yurt Stay", "sort_order": 3, "is_active": True},
                {"id": "opt_5_4", "icon": "🕌", "title": "Silk Road Heritage", "subtitle": "UNESCO madrasahs & mosques", "value": "Silk Road Architecture", "sort_order": 4, "is_active": True},
                {"id": "opt_5_5", "icon": "🍖", "title": "Nomad Gastronomy", "subtitle": "Beshbarmak, plov & masterclasses", "value": "Gastronomy & Cuisine", "sort_order": 5, "is_active": True},
                {"id": "opt_5_6", "icon": "🚙", "title": "4x4 Off-Road Safari", "subtitle": "Expeditions to remote mountain lakes", "value": "4x4 Off-Road Safari", "sort_order": 6, "is_active": True},
            ],
        },
        {
            "step_num": 6,
            "tag": "Question 6",
            "title": "Who is traveling with you?",
            "is_multi": False,
            "grid_class": "grid-cols-2",
            "options": [
                {"id": "opt_6_1", "icon": "🚶", "title": "Solo Traveler", "subtitle": "Just me", "value": "Solo Traveler", "sort_order": 1, "is_active": True},
                {"id": "opt_6_2", "icon": "👫", "title": "Couple / Two Friends", "subtitle": "2 travelers", "value": "Couple (2 travelers)", "sort_order": 2, "is_active": True},
                {"id": "opt_6_3", "icon": "👨‍👩‍👧", "title": "Family / Friends (3–5)", "subtitle": "3 to 5 travelers", "value": "Small Group (3-5 travelers)", "sort_order": 3, "is_active": True},
                {"id": "opt_6_4", "icon": "👥", "title": "Large Group (6+)", "subtitle": "6 or more travelers", "value": "Large Group (6+ travelers)", "sort_order": 4, "is_active": True},
            ],
        },
        {
            "step_num": 7,
            "tag": "Question 7",
            "title": "What level of comfort do you prefer?",
            "is_multi": False,
            "grid_class": "",
            "options": [
                {"id": "opt_7_1", "icon": "⛺", "title": "Authentic Nomadic Experience", "subtitle": "Traditional yurt camps, eco-lodges, and family guesthouses", "value": "Authentic Nomadic (Yurts & Guesthouses)", "sort_order": 1, "is_active": True},
                {"id": "opt_7_2", "icon": "🏨", "title": "Balanced Comfort (Most Popular)", "subtitle": "Quality 3★-4★ hotels in cities & upgraded private yurts with heating", "value": "Balanced Comfort (3★/4★ Hotels & Premium Yurts)", "sort_order": 2, "is_active": True},
                {"id": "opt_7_3", "icon": "✨", "title": "Luxury & Boutique", "subtitle": "Handpicked 4★-5★ boutique hotels, luxury glamping & VIP transport", "value": "Luxury & Boutique (Top 4★/5★ Hotels & Glamping)", "sort_order": 3, "is_active": True},
            ],
        },
        {
            "step_num": 8,
            "tag": "Final Step",
            "title": "Your Custom Itinerary Summary",
            "is_multi": False,
            "grid_class": "",
            "options": [],
            "summary_title": "Selected Travel Preferences:",
            "name_label": "Your Name *",
            "name_placeholder": "e.g. Alexander Smith",
            "phone_label": "WhatsApp / Phone *",
            "phone_placeholder": "+1 (555) 000-0000",
            "email_label": "Email Address *",
            "email_placeholder": "alexander@example.com",
            "country_label": "Country of Residence",
            "country_placeholder": "e.g. United States, Germany",
            "notes_label": "Special Requests or Dietary Requirements (Optional)",
            "notes_placeholder": "Tell us if you have specific dates, preferred guides (English/German), vegetarian food, or extra highlights...",
            "whatsapp_btn_text": "Send Itinerary via WhatsApp (Instant Reply)",
            "email_btn_text": "✉️ Submit Itinerary Request via Email",
            "success_icon": "🎉",
            "success_title": "Thank You! Your Request Has Been Received",
            "success_desc": "Our travel specialist will contact you within 2 hours with a bespoke itinerary and transparent pricing. You can also message us directly on WhatsApp anytime!",
        },
    ],
    "why_us": {
        "badge": "Our Commitment",
        "title": "Why Plan With Elaman Travel?",
        "subtitle": "We are local Kyrgyz adventurers who design authentic, safe, and truly unforgettable journeys.",
        "cards": [
            {
                "id": "why_1",
                "icon": "✨",
                "title": "100% Tailored Routes",
                "desc": "Every detail is shaped around your interests, timeline, fitness level, and accommodation preferences.",
                "sort_order": 1,
                "is_active": True,
            },
            {
                "id": "why_2",
                "icon": "🏔️",
                "title": "Certified Local Guides",
                "desc": "Our guides are fluent in English, deeply knowledgeable about nomad lore, flora, history, and mountain safety.",
                "sort_order": 2,
                "is_active": True,
            },
            {
                "id": "why_3",
                "icon": "🚙",
                "title": "Reliable 4x4 Transport",
                "desc": "Comfortable Toyota Land Cruiser and Lexus SUVs equipped for high-altitude passes, rough gorges, and safety.",
                "sort_order": 3,
                "is_active": True,
            },
            {
                "id": "why_4",
                "icon": "🤝",
                "title": "24/7 Dedicated Support",
                "desc": "From your very first inquiry until you board your flight home, our Bishkek team is on WhatsApp 24/7.",
                "sort_order": 4,
                "is_active": True,
            },
        ],
    },
    "translations": {
        "en": {
            "hero": {
                "badge": "✨ Custom Itinerary Builder",
                "title": "Build Your Dream Tour",
                "subtitle": "Answer 8 simple questions to create your personalized journey. In under 2 minutes, get a tailored quote and instant itinerary consultation.",
            },
            "nav": {
                "prev_text": "Previous",
                "next_text": "Next Step",
                "step_label": "Step",
                "of_label": "of",
                "completed_label": "Completed",
            },
            "steps": {
                "1": {
                    "tag": "Question 1",
                    "title": "Where would you like to travel?",
                    "options": {
                        "opt_1_1": {"title": "Kyrgyzstan", "subtitle": "Alpine lakes, Tian Shan peaks & yurt stays"},
                        "opt_1_2": {"title": "Kazakhstan", "subtitle": "Charyn Canyon, Kaindy & Almaty mountains"},
                        "opt_1_3": {"title": "Uzbekistan", "subtitle": "Samarkand, Bukhara & Silk Road heritage"},
                        "opt_1_4": {"title": "Grand Silk Road", "subtitle": "Combined journey (KG + KZ + UZ)"},
                    },
                },
                "2": {
                    "tag": "Question 2",
                    "title": "What kind of travel format do you prefer?",
                    "options": {
                        "opt_2_1": {"title": "Private Tailor-Made Tour", "subtitle": "100% flexibility with private 4x4 SUV and personal local guide"},
                        "opt_2_2": {"title": "Small Group Adventure", "subtitle": "Join like-minded international travelers (8-14 guests)"},
                        "opt_2_3": {"title": "Family & Kids Friendly Trip", "subtitle": "Comfortable pacing, gentle hikes, and safe family activities"},
                        "opt_2_4": {"title": "Photography & Nature Expedition", "subtitle": "Golden hours, drone-friendly viewpoints, and untamed spots"},
                    },
                },
                "3": {
                    "tag": "Question 3",
                    "title": "How many days do you plan for your journey?",
                    "options": {
                        "opt_3_1": {"title": "1 – 3 Days", "subtitle": "Express escape / weekend trip"},
                        "opt_3_2": {"title": "4 – 7 Days", "subtitle": "Classic essential highlights"},
                        "opt_3_3": {"title": "8 – 12 Days", "subtitle": "Comprehensive deep dive"},
                        "opt_3_4": {"title": "13+ Days", "subtitle": "Grand multi-country expedition"},
                    },
                },
                "4": {
                    "tag": "Question 4",
                    "title": "When are you planning to visit?",
                    "options": {
                        "opt_4_1": {"title": "Spring (Apr – May)", "subtitle": "Wild blooming tulips & green valleys"},
                        "opt_4_2": {"title": "Summer (Jun – Aug)", "subtitle": "High alpine passes, Son-Kul & warm lakes"},
                        "opt_4_3": {"title": "Autumn (Sep – Oct)", "subtitle": "Golden foliage, pleasant weather & harvest"},
                        "opt_4_4": {"title": "Winter (Nov – Mar)", "subtitle": "Ski resort Karakol, hot springs & ice lakes"},
                    },
                },
                "5": {
                    "tag": "Question 5 (Multiple Choices)",
                    "title": "What activities excite you most?",
                    "options": {
                        "opt_5_1": {"title": "Alpine Trekking", "subtitle": "Scenic trails & gorges"},
                        "opt_5_2": {"title": "Horseback Riding", "subtitle": "Across high-altitude pastures"},
                        "opt_5_3": {"title": "Nomadic Yurt Stay", "subtitle": "Authentic hospitality & fires"},
                        "opt_5_4": {"title": "Silk Road Heritage", "subtitle": "UNESCO madrasahs & mosques"},
                        "opt_5_5": {"title": "Nomad Gastronomy", "subtitle": "Beshbarmak, plov & masterclasses"},
                        "opt_5_6": {"title": "4x4 Off-Road Safari", "subtitle": "Expeditions to remote mountain lakes"},
                    },
                },
                "6": {
                    "tag": "Question 6",
                    "title": "Who is traveling with you?",
                    "options": {
                        "opt_6_1": {"title": "Solo Traveler", "subtitle": "Just me"},
                        "opt_6_2": {"title": "Couple / Two Friends", "subtitle": "2 travelers"},
                        "opt_6_3": {"title": "Family / Friends (3–5)", "subtitle": "3 to 5 travelers"},
                        "opt_6_4": {"title": "Large Group (6+)", "subtitle": "6 or more travelers"},
                    },
                },
                "7": {
                    "tag": "Question 7",
                    "title": "What level of comfort do you prefer?",
                    "options": {
                        "opt_7_1": {"title": "Authentic Nomadic Experience", "subtitle": "Traditional yurt camps, eco-lodges, and family guesthouses"},
                        "opt_7_2": {"title": "Balanced Comfort (Most Popular)", "subtitle": "Quality 3★-4★ hotels in cities & upgraded private yurts with heating"},
                        "opt_7_3": {"title": "Luxury & Boutique", "subtitle": "Handpicked 4★-5★ boutique hotels, luxury glamping & VIP transport"},
                    },
                },
                "8": {
                    "tag": "Final Step",
                    "title": "Your Custom Itinerary Summary",
                    "summary_title": "Selected Travel Preferences:",
                    "name_label": "Your Name *",
                    "name_placeholder": "e.g. Alexander Smith",
                    "phone_label": "WhatsApp / Phone *",
                    "phone_placeholder": "+1 (555) 000-0000",
                    "email_label": "Email Address *",
                    "email_placeholder": "alexander@example.com",
                    "country_label": "Country of Residence",
                    "country_placeholder": "e.g. United States, Germany",
                    "notes_label": "Special Requests or Dietary Requirements (Optional)",
                    "notes_placeholder": "Tell us if you have specific dates, preferred guides (English/German), vegetarian food, or extra highlights...",
                    "whatsapp_btn_text": "Send Itinerary via WhatsApp (Instant Reply)",
                    "email_btn_text": "✉️ Submit Itinerary Request via Email",
                    "success_title": "Thank You! Your Request Has Been Received",
                    "success_desc": "Our travel specialist will contact you within 2 hours with a bespoke itinerary and transparent pricing. You can also message us directly on WhatsApp anytime!",
                },
            },
            "why_us": {
                "badge": "Our Commitment",
                "title": "Why Plan With Elaman Travel?",
                "subtitle": "We are local Kyrgyz adventurers who design authentic, safe, and truly unforgettable journeys.",
                "cards": {
                    "why_1": {"title": "100% Tailored Routes", "desc": "Every detail is shaped around your interests, timeline, fitness level, and accommodation preferences."},
                    "why_2": {"title": "Certified Local Guides", "desc": "Our guides are fluent in English, deeply knowledgeable about nomad lore, flora, history, and mountain safety."},
                    "why_3": {"title": "Reliable 4x4 Transport", "desc": "Comfortable Toyota Land Cruiser and Lexus SUVs equipped for high-altitude passes, rough gorges, and safety."},
                    "why_4": {"title": "24/7 Dedicated Support", "desc": "From your very first inquiry until you board your flight home, our Bishkek team is on WhatsApp 24/7."},
                },
            },
        },
        "ky": {
            "hero": {
                "badge": "✨ Интерактивдүү тур түзүүчү",
                "title": "Кыялыңыздагы турду биз менен чогуу түзүңүз",
                "subtitle": "8 жөнөкөй суроого жооп берип, өзүңүзгө ылайыкталган жеке саякатыңызды түзүңүз. 2 мүнөттүн ичинде баасын жана толук кеңешин алыңыз.",
            },
            "nav": {
                "prev_text": "Артка",
                "next_text": "Кийинки кадам",
                "step_label": "Кадам",
                "of_label": "ичинен",
                "completed_label": "Аяктады",
            },
            "steps": {
                "1": {
                    "tag": "1-суроо",
                    "title": "Кайсы өлкөгө саякаттоону каалайсыз?",
                    "options": {
                        "opt_1_1": {"title": "Кыргызстан", "subtitle": "Бийик тоолуу көлдөр, Тянь-Шань чокулары жана боз үйлөр"},
                        "opt_1_2": {"title": "Казакстан", "subtitle": "Чарын каньоны, Кайыңды жана Алматы тоолору"},
                        "opt_1_3": {"title": "Өзбекстан", "subtitle": "Самарканд, Бухара жана Жибек Жолу мурастары"},
                        "opt_1_4": {"title": "Улуу Жибек Жолу", "subtitle": "Айкалышкан чоң тур (КГ + КЗ + ӨЗ)"},
                    },
                },
                "2": {
                    "tag": "2-суроо",
                    "title": "Саякаттын кайсы форматы сизге жагат?",
                    "options": {
                        "opt_2_1": {"title": "Жеке ыңгайлаштырылган тур", "subtitle": "100% эркиндик, жеке 4x4 джип жана тажрыйбалуу гид"},
                        "opt_2_2": {"title": "Чакан топтук саякат", "subtitle": "Дүйнөнүн ар кайсы бурчунан келген саякатчылар тобу (8-14 адам)"},
                        "opt_2_3": {"title": "Үй-бүлөлүк жана балдар менен", "subtitle": "Ыңгайлуу темп, жеңил сейилдөө жана коопсуз иш-чаралар"},
                        "opt_2_4": {"title": "Фотография жана табият экспедициясы", "subtitle": "Алтын нурлар, дрон үчүн кооз жерлер жана жапайы табият"},
                    },
                },
                "3": {
                    "tag": "3-суроо",
                    "title": "Саякатыңызга канча күн бөлгүңүз келет?",
                    "options": {
                        "opt_3_1": {"title": "1 – 3 Күн", "subtitle": "Экспресс дем алыш / кыска сапар"},
                        "opt_3_2": {"title": "4 – 7 Күн", "subtitle": "Классикалык негизги кооз жерлер"},
                        "opt_3_3": {"title": "8 – 12 Күн", "subtitle": "Толук жана терең таанышуу туру"},
                        "opt_3_4": {"title": "13+ Күн", "subtitle": "Бир нече өлкөнү камтыган чоң экспедиция"},
                    },
                },
                "4": {
                    "tag": "4-суроо",
                    "title": "Жылдын кайсы мезгилинде келүүнү пландап жатасыз?",
                    "options": {
                        "opt_4_1": {"title": "Жаз (Апрель – Май)", "subtitle": "Жапайы жоогазындар жана жашыл өрөөндөр"},
                        "opt_4_2": {"title": "Жай (Июнь – Август)", "subtitle": "Бийик тоо ашуулары, Соң-Көл жана жылуу көлдөр"},
                        "opt_4_3": {"title": "Күз (Сентябрь – Октябрь)", "subtitle": "Алтын күз, жагымдуу аба ырайы жана мол түшүм"},
                        "opt_4_4": {"title": "Кыш (Ноябрь – Март)", "subtitle": "Каракол лыжа базасы, ысык булактар жана муз көлдөр"},
                    },
                },
                "5": {
                    "tag": "5-суроо (Бир нечесин тандасаңыз болот)",
                    "title": "Кандай иш-чаралар сизге көбүрөөк кызык?",
                    "options": {
                        "opt_5_1": {"title": "Тоо треккинги", "subtitle": "Кооз капчыгайлар жана тоо чыйырлары"},
                        "opt_5_2": {"title": "Ат минүү саякаты", "subtitle": "Бийик тоолуу жайлоолордо эркин ат минүү"},
                        "opt_5_3": {"title": "Боз үйдө түнөө", "subtitle": "Чыныгы көчмөн меймандостугу жана кечки от"},
                        "opt_5_4": {"title": "Жибек Жолу мурастары", "subtitle": "ЮНЕСКО медреселери жана тарыхый мечиттер"},
                        "opt_5_5": {"title": "Көчмөн гастрономиясы", "subtitle": "Бешбармак, палоо жана улуттук тамактар"},
                        "opt_5_6": {"title": "4x4 Жол тандабас сафари", "subtitle": "Алыскы бийик тоолуу көлдөргө экспедиция"},
                    },
                },
                "6": {
                    "tag": "6-суроо",
                    "title": "Сиз менен кимдер саякатка чыгат?",
                    "options": {
                        "opt_6_1": {"title": "Жалгыз саякатчы", "subtitle": "Өзүм гана"},
                        "opt_6_2": {"title": "Жубайлар / 2 адам", "subtitle": "2 саякатчы"},
                        "opt_6_3": {"title": "Үй-бүлө / Достор (3–5)", "subtitle": "3төн 5ке чейин саякатчы"},
                        "opt_6_4": {"title": "Чоң топ (6+)", "subtitle": "6 же андан көп саякатчы"},
                    },
                },
                "7": {
                    "tag": "7-суроо",
                    "title": "Кандай ыңгайлуулук деңгээлин каалайсыз?",
                    "options": {
                        "opt_7_1": {"title": "Чыныгы көчмөн тажрыйбасы", "subtitle": "Салттуу боз үй лагерлери жана үй конок үйлөрү"},
                        "opt_7_2": {"title": "Балансталган ыңгайлуулук (Эң популярдуу)", "subtitle": "Шаарларда 3★-4★ мейманканалар, жылытуусу бар боз үйлөр"},
                        "opt_7_3": {"title": "Люкс жана бутик", "subtitle": "Тандалган 4★-5★ бутик мейманканалар, глэмпинг жана VIP унаа"},
                    },
                },
                "8": {
                    "tag": "Акыркы кадам",
                    "title": "Сиз түзгөн маршруттун жыйынтыгы",
                    "summary_title": "Тандалган саякат параметрлери:",
                    "name_label": "Аты-жөнүңүз *",
                    "name_placeholder": "Мисалы: Азамат Бакиров",
                    "phone_label": "WhatsApp / Телефон номери *",
                    "phone_placeholder": "+996 700 123 456",
                    "email_label": "Электрондук почта *",
                    "email_placeholder": "azamat@example.com",
                    "country_label": "Жашаган өлкөңүз",
                    "country_placeholder": "Мисалы: Кыргызстан, Түркия, Россия",
                    "notes_label": "Кошумча каалоолор же тамактануу талаптары (милдеттүү эмес)",
                    "notes_placeholder": "Так күндөр, тил тандоосу же кошумча каалоолоруңуз болсо жазыңыз...",
                    "whatsapp_btn_text": "Маршрутту WhatsApp аркылуу жөнөтүү (Тез жооп)",
                    "email_btn_text": "✉️ Сурамды почта аркылуу жөнөтүү",
                    "success_title": "Ыракмат! Сиздин сурамыңыз кабыл алынды",
                    "success_desc": "Биздин саякат координатору 2 сааттын ичинде сиз менен байланышып, жекече программаны жана бааны сунуштайт. Ошондой эле WhatsApp аркылуу түз байланышсаңыз болот!",
                },
            },
            "why_us": {
                "badge": "Биздин убадабыз",
                "title": "Эмне үчүн Elaman Travel менен пландашыңыз керек?",
                "subtitle": "Биз коопсуз, нукура жана унутулгус саякаттарды түзгөн жергиликтүү кыргызстандык саякатчыларбыз.",
                "cards": {
                    "why_1": {"title": "100% Жекече маршрут", "desc": "Ар бир детал сиздин кызыгууңузга, убактыңызга жана шартыңызга жараша түзүлөт."},
                    "why_2": {"title": "Сертификатталган жергиликтүү гиддер", "desc": "Көп тилдүү, көчмөн тарыхын, табиятты жана тоо коопсуздугун мыкты билген адистер."},
                    "why_3": {"title": "Ишенимдүү 4x4 унаалар", "desc": "Бийик тоо ашууларына жана татаал жолдорго даярдалган ыңгайлуу Toyota Land Cruiser жана Lexus джиптери."},
                    "why_4": {"title": "24/7 Толук колдоо", "desc": "Биринчи кайрылууңуздан тарта сапарыңыз аяктаганга чейин биздин Бишкектеги команда 24/7 байланышта."},
                },
            },
        },
        "tr": {
            "hero": {
                "badge": "✨ Özel Tur Tasarımı",
                "title": "Hayalinizdeki Orta Asya Turunu Tasarlayın",
                "subtitle": "8 basit soruyla size özel seyahat rotanızı belirleyin. 2 dakika içinde anında rota danışmanlığı ve fiyat teklifi alın.",
            },
            "nav": {
                "prev_text": "Önceki Adım",
                "next_text": "Sonraki Adım",
                "step_label": "Adım",
                "of_label": "/",
                "completed_label": "Tamamlandı",
            },
            "steps": {
                "1": {
                    "tag": "1. Soru",
                    "title": "Hangi ülkeyi keşfetmek istersiniz?",
                    "options": {
                        "opt_1_1": {"title": "Kırgızistan", "subtitle": "Alp gölleri, Tanrı Dağları zirveleri ve geleneksel kıl çadırlar"},
                        "opt_1_2": {"title": "Kazakistan", "subtitle": "Çarın Kanyonu, Kaindy Gölü ve Almatı dağları"},
                        "opt_1_3": {"title": "Özbekistan", "subtitle": "Semerkant, Buhara ve İpek Yolu tarihi"},
                        "opt_1_4": {"title": "Büyük İpek Yolu", "subtitle": "Kombine Orta Asya turu (KG + KZ + UZ)"},
                    },
                },
                "2": {
                    "tag": "2. Soru",
                    "title": "Nasıl bir seyahat formatı tercih edersiniz?",
                    "options": {
                        "opt_2_1": {"title": "Özel Kişiye Özel Tur", "subtitle": "Özel 4x4 SUV araç ve yerel rehberle %100 esneklik"},
                        "opt_2_2": {"title": "Küçük Grup Macerası", "subtitle": "Dünyanın dört bir yanından gezginlerle (8-14 kişi)"},
                        "opt_2_3": {"title": "Aile ve Çocuk Dostu", "subtitle": "Konforlu tempo, hafif yürüyüşler ve güvenli aktiviteler"},
                        "opt_2_4": {"title": "Fotoğraf & Doğa Keşfi", "subtitle": "Altın saatler, dron noktaları ve el değmemiş doğa"},
                    },
                },
                "3": {
                    "tag": "3. Soru",
                    "title": "Seyahatiniz için kaç gün planlıyorsunuz?",
                    "options": {
                        "opt_3_1": {"title": "1 – 3 Gün", "subtitle": "Hafta sonu kaçamağı / ekspres tur"},
                        "opt_3_2": {"title": "4 – 7 Gün", "subtitle": "Klasik ve vazgeçilmez rotalar"},
                        "opt_3_3": {"title": "8 – 12 Gün", "subtitle": "Kapsamlı ve derinlemesine keşif"},
                        "opt_3_4": {"title": "13+ Gün", "subtitle": "Çok ülkeli büyük keşif seferi"},
                    },
                },
                "4": {
                    "tag": "4. Soru",
                    "title": "Yılın hangi döneminde gelmeyi planlıyorsunuz?",
                    "options": {
                        "opt_4_1": {"title": "İlkbahar (Nisan – Mayıs)", "subtitle": "Yabani laleler ve yemyeşil vadiler"},
                        "opt_4_2": {"title": "Yaz (Haziran – Ağustos)", "subtitle": "Yüksek dağ geçitleri, Son-Göl ve ılık göller"},
                        "opt_4_3": {"title": "Sonbahar (Eylül – Ekim)", "subtitle": "Altın sarısı doğa, ılık hava ve hasat mevsimi"},
                        "opt_4_4": {"title": "Kış (Kasım – Mart)", "subtitle": "Karakol kayak merkezi, kaplıcalar ve donmuş göller"},
                    },
                },
                "5": {
                    "tag": "5. Soru (Birden Fazla Seçilebilir)",
                    "title": "Sizi en çok hangi aktiviteler heyecanlandırıyor?",
                    "options": {
                        "opt_5_1": {"title": "Alp Trekkingi", "subtitle": "Büyüleyici kanyonlar ve dağ patikaları"},
                        "opt_5_2": {"title": "At Sırtında Keşif", "subtitle": "Yüksek yaylalarda özgürce at binme"},
                        "opt_5_3": {"title": "Göçebe Çadır Konaklaması", "subtitle": "Geleneksel kıl çadırlar ve kamp ateşi"},
                        "opt_5_4": {"title": "İpek Yolu Mirası", "subtitle": "UNESCO medreseleri ve tarihi camiler"},
                        "opt_5_5": {"title": "Göçebe Gastronomisi", "subtitle": "Beşparmak, Özbek pilavı ve yöresel lezzetler"},
                        "opt_5_6": {"title": "4x4 Off-Road Safari", "subtitle": "Uzak dağ göllerine heyecan dolu sürüş"},
                    },
                },
                "6": {
                    "tag": "6. Soru",
                    "title": "Kimlerle seyahat edeceksiniz?",
                    "options": {
                        "opt_6_1": {"title": "Tek Başıma (Solo)", "subtitle": "Sadece kendim"},
                        "opt_6_2": {"title": "Çift / İki Arkadaş", "subtitle": "2 yolcu"},
                        "opt_6_3": {"title": "Aile / Arkadaşlar (3–5)", "subtitle": "3 ila 5 yolcu"},
                        "opt_6_4": {"title": "Geniş Grup (6+)", "subtitle": "6 veya daha fazla yolcu"},
                    },
                },
                "7": {
                    "tag": "7. Soru",
                    "title": "Nasıl bir konfor seviyesi tercih edersiniz?",
                    "options": {
                        "opt_7_1": {"title": "Otantik Göçebe Deneyimi", "subtitle": "Geleneksel kıl çadır kampları ve aile pansiyonları"},
                        "opt_7_2": {"title": "Dengeli Konfor (En Popüler)", "subtitle": "Şehirlerde 3★-4★ oteller, ısıtmalı özel çadırlar"},
                        "opt_7_3": {"title": "Lüks ve Butik", "subtitle": "Seçkin 4★-5★ butik oteller, lüks glamping ve VIP transfer"},
                    },
                },
                "8": {
                    "tag": "Son Adım",
                    "title": "Özel Seyahat Rotanızın Özeti",
                    "summary_title": "Seçilen Seyahat Tercihleri:",
                    "name_label": "Adınız Soyadınız *",
                    "name_placeholder": "Örn: Mehmet Yılmaz",
                    "phone_label": "WhatsApp / Telefon *",
                    "phone_placeholder": "+90 (555) 000-0000",
                    "email_label": "E-posta Adresi *",
                    "email_placeholder": "mehmet@example.com",
                    "country_label": "İkamet Ettiğiniz Ülke",
                    "country_placeholder": "Örn: Türkiye, Almanya",
                    "notes_label": "Özel İstekler veya Beslenme Tercihleri (İsteğe Bağlı)",
                    "notes_placeholder": "Belirli tarihleriniz, rehber dil tercihiniz veya özel istekleriniz varsa belirtin...",
                    "whatsapp_btn_text": "Rotayı WhatsApp'tan Gönder (Anında Yanıt)",
                    "email_btn_text": "✉️ Tur Talebini E-posta ile Gönder",
                    "success_title": "Talebiniz Alındı!",
                    "success_desc": "Seyahat uzmanımız en geç 2 saat içinde size özel rota ve şeffaf fiyatlandırma ile dönüş yapacaktır. Dilediğiniz an WhatsApp üzerinden de yazabilirsiniz!",
                },
            },
            "why_us": {
                "badge": "Taahhüdümüz",
                "title": "Neden Elaman Travel ile Planlamalısınız?",
                "subtitle": "Kişiselleştirilmiş, güvenli ve unutulmaz anılar tasarlayan yerel Kırgız seyahat uzmanlarıyız.",
                "cards": {
                    "why_1": {"title": "%100 Kişiselleştirilmiş Rota", "desc": "Her detay ilgi alanlarınıza, zamanınıza ve konfor tercihinize göre şekillenir."},
                    "why_2": {"title": "Sertifikalı Yerel Rehberler", "desc": "Çok dilli, dağ güvenliği ve göçebe kültürü konusunda uzman profesyoneller."},
                    "why_3": {"title": "Güvenilir 4x4 Ulaşım", "desc": "Zorlu dağ geçitlerine tam donanımlı konforlu Toyota Land Cruiser ve Lexus SUV'lar."},
                    "why_4": {"title": "7/24 Kesintisiz Destek", "desc": "İlk mesajınızdan uçağınıza bindiğiniz ana kadar Bişkek ekibimiz 7/24 WhatsApp'ta."},
                },
            },
        },
        "ru": {
            "hero": {
                "badge": "✨ Конструктор индивидуального тура",
                "title": "Создайте тур вашей мечты по Центральной Азии",
                "subtitle": "Ответьте на 8 простых вопросов, чтобы составить индивидуальный маршрут. Получите расчет стоимости и консультацию менее чем за 2 минуты.",
            },
            "nav": {
                "prev_text": "Назад",
                "next_text": "Следующий шаг",
                "step_label": "Шаг",
                "of_label": "из",
                "completed_label": "Завершено",
            },
            "steps": {
                "1": {
                    "tag": "Вопрос 1",
                    "title": "Куда вы хотите отправиться?",
                    "options": {
                        "opt_1_1": {"title": "Кыргызстан", "subtitle": "Высокогорные озера, пики Тянь-Шаня и ночевки в юртах"},
                        "opt_1_2": {"title": "Казахстан", "subtitle": "Чарынский каньон, озеро Каинды и горы Алматы"},
                        "opt_1_3": {"title": "Узбекистан", "subtitle": "Самарканд, Бухара и наследие Шелкового пути"},
                        "opt_1_4": {"title": "Гранд Шелковый путь", "subtitle": "Комбинированное путешествие (КГ + КЗ + УЗ)"},
                    },
                },
                "2": {
                    "tag": "Вопрос 2",
                    "title": "Какой формат путешествия вам ближе?",
                    "options": {
                        "opt_2_1": {"title": "Индивидуальный тур под ключ", "subtitle": "100% гибкость, личный внедорожник 4x4 и местный гид"},
                        "opt_2_2": {"title": "Приключение в мини-группе", "subtitle": "В компании единомышленников со всего мира (8-14 гостей)"},
                        "opt_2_3": {"title": "Семейный тур с детьми", "subtitle": "Комфортный темп, легкие прогулки и безопасные активности"},
                        "opt_2_4": {"title": "Фото- и природная экспедиция", "subtitle": "Золотые часы, локации для дронов и дикая природа"},
                    },
                },
                "3": {
                    "tag": "Вопрос 3",
                    "title": "Сколько дней вы планируете на поездку?",
                    "options": {
                        "opt_3_1": {"title": "1 – 3 дня", "subtitle": "Экспресс-тур выходного дня"},
                        "opt_3_2": {"title": "4 – 7 дней", "subtitle": "Классические главные достопримечательности"},
                        "opt_3_3": {"title": "8 – 12 дней", "subtitle": "Глубокое и насыщенное погружение"},
                        "opt_3_4": {"title": "13+ дней", "subtitle": "Большая экспедиция по нескольким странам"},
                    },
                },
                "4": {
                    "tag": "Вопрос 4",
                    "title": "В какой сезон вы планируете поездку?",
                    "options": {
                        "opt_4_1": {"title": "Весна (Апрель – Май)", "subtitle": "Цветущие тюльпаны и изумрудные долины"},
                        "opt_4_2": {"title": "Лето (Июнь – Август)", "subtitle": "Высокие перевалы, Сон-Куль и теплые озера"},
                        "opt_4_3": {"title": "Осень (Сентябрь – Октябрь)", "subtitle": "Золотая листва, мягкая погода и сезон сбора урожая"},
                        "opt_4_4": {"title": "Зима (Ноябрь – Март)", "subtitle": "Горнолыжный курорт Каракол, горячие источники и лед"},
                    },
                },
                "5": {
                    "tag": "Вопрос 5 (Можно выбрать несколько)",
                    "title": "Какие активности вас привлекают?",
                    "options": {
                        "opt_5_1": {"title": "Горный треккинг", "subtitle": "Живописные ущелья и тропы"},
                        "opt_5_2": {"title": "Конные прогулки", "subtitle": "Верхом по высокогорным джайлоо"},
                        "opt_5_3": {"title": "Ночевка в юрте", "subtitle": "Подлинное гостеприимство кочевников и вечерний костер"},
                        "opt_5_4": {"title": "Наследие Шелкового пути", "subtitle": "Медресе и мечети из списка ЮНЕСКО"},
                        "opt_5_5": {"title": "Гастрономия кочевников", "subtitle": "Бешбармак, плов и кулинарные мастер-классы"},
                        "opt_5_6": {"title": "Сафари на внедорожниках 4x4", "subtitle": "Экспедиции к труднодоступным горным озерам"},
                    },
                },
                "6": {
                    "tag": "Вопрос 6",
                    "title": "Кто путешествует вместе с вами?",
                    "options": {
                        "opt_6_1": {"title": "Соло-путешественник", "subtitle": "Только я"},
                        "opt_6_2": {"title": "Пара / Вдвоем", "subtitle": "2 путешественника"},
                        "opt_6_3": {"title": "Семья / Друзья (3–5)", "subtitle": "От 3 до 5 человек"},
                        "opt_6_4": {"title": "Большая группа (6+)", "subtitle": "6 и более путешественников"},
                    },
                },
                "7": {
                    "tag": "Вопрос 7",
                    "title": "Какой уровень комфорта вы предпочитаете?",
                    "options": {
                        "opt_7_1": {"title": "Аутентичный опыт кочевников", "subtitle": "Традиционные юрточные лагеря и уютные гостевые дома"},
                        "opt_7_2": {"title": "Сбалансированный комфорт (Хит)", "subtitle": "Отели 3★-4★ в городах и улучшенные юрты с отоплением"},
                        "opt_7_3": {"title": "Люкс и бутик", "subtitle": "Лучшие бутик-отели 4★-5★, премиум глэмпинг и VIP-транспорт"},
                    },
                },
                "8": {
                    "tag": "Финальный шаг",
                    "title": "Итог вашего маршрута",
                    "summary_title": "Выбранные параметры путешествия:",
                    "name_label": "Ваше имя *",
                    "name_placeholder": "Например: Александр Смирнов",
                    "phone_label": "WhatsApp / Телефон *",
                    "phone_placeholder": "+7 (999) 000-00-00",
                    "email_label": "Электронная почта *",
                    "email_placeholder": "alexander@example.com",
                    "country_label": "Страна проживания",
                    "country_placeholder": "Например: Россия, Казахстан, Германия",
                    "notes_label": "Пожелания или особенности питания (необязательно)",
                    "notes_placeholder": "Укажите точные даты, язык гида или особые пожелания...",
                    "whatsapp_btn_text": "Отправить маршрут в WhatsApp (Быстрый ответ)",
                    "email_btn_text": "✉️ Отправить заявку на тур по почте",
                    "success_title": "Спасибо! Ваша заявка принята",
                    "success_desc": "Наш эксперт свяжется с вами в течение 2 часов с готовым маршрутом и прозрачной ценой. Вы также можете написать нам в WhatsApp прямо сейчас!",
                },
            },
            "why_us": {
                "badge": "Наши стандарты",
                "title": "Почему стоит планировать с Elaman Travel?",
                "subtitle": "Мы — местные гиды и исследователи, создающие безопасные, аутентичные и незабываемые путешествия.",
                "cards": {
                    "why_1": {"title": "100% Индивидуальный маршрут", "desc": "Каждая деталь подстраивается под ваши интересы, темп и уровень комфорта."},
                    "why_2": {"title": "Сертифицированные местные гиды", "desc": "Свободно говорят на нескольких языках, отлично знают культуру и правила безопасности в горах."},
                    "why_3": {"title": "Надежный транспорт 4x4", "desc": "Комфортные внедорожники Toyota Land Cruiser и Lexus, подготовленные к перевалам."},
                    "why_4": {"title": "Круглосуточная поддержка 24/7", "desc": "С момента первой консультации и до вылета домой наша команда в Бишкеке всегда на связи."},
                },
            },
        },
    },
}


class DreamTourOptionItem(BaseModel):
    id: str
    icon: str = ""
    title: str = ""
    subtitle: str = ""
    value: str = ""
    sort_order: int = 0
    is_active: bool = True


class DreamTourStepItem(BaseModel):
    step_num: int
    tag: str = ""
    title: str = ""
    is_multi: bool = False
    grid_class: str = ""
    options: list[DreamTourOptionItem] = []
    summary_title: Optional[str] = None
    name_label: Optional[str] = None
    name_placeholder: Optional[str] = None
    phone_label: Optional[str] = None
    phone_placeholder: Optional[str] = None
    email_label: Optional[str] = None
    email_placeholder: Optional[str] = None
    country_label: Optional[str] = None
    country_placeholder: Optional[str] = None
    notes_label: Optional[str] = None
    notes_placeholder: Optional[str] = None
    whatsapp_btn_text: Optional[str] = None
    email_btn_text: Optional[str] = None
    success_icon: Optional[str] = None
    success_title: Optional[str] = None
    success_desc: Optional[str] = None


class DreamTourWhyUsCard(BaseModel):
    id: str
    icon: str = ""
    title: str = ""
    desc: str = ""
    sort_order: int = 0
    is_active: bool = True


class DreamTourWhyUs(BaseModel):
    badge: str = ""
    title: str = ""
    subtitle: str = ""
    cards: list[DreamTourWhyUsCard] = []


class DreamTourHero(BaseModel):
    badge: str = ""
    title: str = ""
    subtitle: str = ""


class DreamTourNav(BaseModel):
    prev_text: str = "Previous"
    next_text: str = "Next Step"
    step_label: str = "Step"
    of_label: str = "of"
    completed_label: str = "Completed"


class DreamTourUpdateRequest(BaseModel):
    hero: DreamTourHero
    nav: DreamTourNav
    steps: list[DreamTourStepItem]
    why_us: DreamTourWhyUs
    translations: dict[str, Any] = {}


class DreamTourAutoTranslateRequest(BaseModel):
    source_lang: str = "ky"
    hero: dict[str, str] = {}
    nav: dict[str, str] = {}
    steps: list[dict[str, Any]] = []
    why_us: dict[str, Any] = {}


@router.get("/dream-tour")
def get_public_dream_tour(
    lang: Optional[str] = Query("en"),
    db: Session = Depends(get_db),
):
    """
    Public endpoint: Returns localized settings for the Dream Tour builder page
    (dream-tour.html) with steps, options, hero, navigation, and why-us section.
    Includes smart fallback to prevent untranslated Kyrgyz text from leaking into RU/EN/TR.
    """
    current_lang = (lang or "en").strip().lower()
    if current_lang not in ["ky", "tr", "en", "ru"]:
        current_lang = "en"

    row = db.scalar(select(SiteSetting).where(SiteSetting.key == DREAM_TOUR_SETTING_KEY))
    cfg = None
    if row and row.value:
        try:
            cfg = json.loads(row.value)
        except Exception:
            cfg = None

    if not isinstance(cfg, dict):
        cfg = json.loads(json.dumps(DEFAULT_DREAM_TOUR_CONFIG))

    translations = cfg.get("translations") or {}
    trans = translations.get(current_lang) or translations.get("en") or translations.get("ky") or {}

    def_tgt = DEFAULT_DREAM_TOUR_CONFIG.get("translations", {}).get(current_lang, {})
    def_ky = DEFAULT_DREAM_TOUR_CONFIG.get("translations", {}).get("ky", {})

    def _sanitize(val: Optional[str], default_val: str, ky_val: Optional[str] = None) -> str:
        if not val or not isinstance(val, str) or not val.strip():
            return default_val
        val_clean = val.strip()
        if current_lang != "ky":
            # 1. English and Turkish use the Latin alphabet; any Cyrillic text is a leak from KY/RU
            if current_lang in ("en", "tr") and any("\u0400" <= ch <= "\u04ff" for ch in val_clean):
                return default_val

            # 2. Check exact or prefix match against Kyrgyz text
            if ky_val:
                k_clean = ky_val.strip().lower()
                v_lower = val_clean.lower()
                if v_lower == k_clean:
                    return default_val
                if len(k_clean) >= 10 and (v_lower.startswith(k_clean[:14]) or k_clean.startswith(v_lower[:14])):
                    return default_val

            # 3. Russian should not contain Kyrgyz-specific letters or marker words
            if current_lang == "ru":
                if any(ch in val_clean for ch in ["ң", "ү", "ө", "Ң", "Ү", "Ө"]):
                    return default_val
                v_words = set(re.findall(r"[\w]+", val_clean.lower()))
                ky_markers = {
                    "кадам", "ичинен", "артка", "кийинки", "аяктады", "суроо",
                    "саякаттоо", "саякаттоону", "каалайсыз", "жөнөкөй", "тууралуу",
                    "чогуу", "кыялыңыздагы", "өзүңүзгө", "ылайыкталган", "жеке", "саякатыңызды"
                }
                if v_words & ky_markers:
                    return default_val

        return val_clean

    t_hero = trans.get("hero") or cfg.get("hero") or {}
    hero_badge = _sanitize(t_hero.get("badge"), def_tgt.get("hero", {}).get("badge", ""), def_ky.get("hero", {}).get("badge"))
    hero_title = _sanitize(t_hero.get("title"), def_tgt.get("hero", {}).get("title", ""), def_ky.get("hero", {}).get("title"))
    hero_sub = _sanitize(t_hero.get("subtitle"), def_tgt.get("hero", {}).get("subtitle", ""), def_ky.get("hero", {}).get("subtitle"))

    t_nav = trans.get("nav") or cfg.get("nav") or {}
    nav_prev = _sanitize(t_nav.get("prev_text"), def_tgt.get("nav", {}).get("prev_text", "Previous"), def_ky.get("nav", {}).get("prev_text"))
    nav_next = _sanitize(t_nav.get("next_text"), def_tgt.get("nav", {}).get("next_text", "Next Step"), def_ky.get("nav", {}).get("next_text"))
    nav_step = _sanitize(t_nav.get("step_label"), def_tgt.get("nav", {}).get("step_label", "Step"), def_ky.get("nav", {}).get("step_label"))
    nav_of = _sanitize(t_nav.get("of_label"), def_tgt.get("nav", {}).get("of_label", "of"), def_ky.get("nav", {}).get("of_label"))
    nav_comp = _sanitize(t_nav.get("completed_label"), def_tgt.get("nav", {}).get("completed_label", "Completed"), def_ky.get("nav", {}).get("completed_label"))

    t_steps = trans.get("steps") or {}

    # Localize steps
    raw_steps = cfg.get("steps") or []
    localized_steps = []
    for s in raw_steps:
        s_num = str(s.get("step_num"))
        s_trans = t_steps.get(s_num) or {}
        s_opt_trans = s_trans.get("options") or {}
        def_s_tgt = def_tgt.get("steps", {}).get(s_num, {})
        def_s_ky = def_ky.get("steps", {}).get(s_num, {})

        localized_options = []
        for opt in s.get("options") or []:
            if not opt.get("is_active", True):
                continue
            oid = str(opt.get("id"))
            ot = s_opt_trans.get(oid) or {}
            def_opt_tgt = def_s_tgt.get("options", {}).get(oid, {})
            def_opt_ky = def_s_ky.get("options", {}).get(oid, {})

            opt_title = _sanitize(ot.get("title") or opt.get("title"), def_opt_tgt.get("title", opt.get("title") or ""), def_opt_ky.get("title"))
            opt_sub = _sanitize(ot.get("subtitle") or opt.get("subtitle"), def_opt_tgt.get("subtitle", opt.get("subtitle") or ""), def_opt_ky.get("subtitle"))

            localized_options.append({
                "id": oid,
                "icon": opt.get("icon") or "",
                "title": opt_title,
                "subtitle": opt_sub,
                "value": opt.get("value") or opt.get("title") or "",
                "sort_order": int(opt.get("sort_order") or 0),
                "is_active": True,
            })
        localized_options.sort(key=lambda x: x["sort_order"])

        step_tag = _sanitize(s_trans.get("tag") or s.get("tag"), def_s_tgt.get("tag", s.get("tag") or ""), def_s_ky.get("tag"))
        step_title = _sanitize(s_trans.get("title") or s.get("title"), def_s_tgt.get("title", s.get("title") or ""), def_s_ky.get("title"))

        step_dict = {
            "step_num": int(s.get("step_num")),
            "tag": step_tag,
            "title": step_title,
            "is_multi": bool(s.get("is_multi", False)),
            "grid_class": s.get("grid_class") or "",
            "options": localized_options,
        }

        # Step 8 extra fields
        for k in [
            "summary_title", "name_label", "name_placeholder", "phone_label",
            "phone_placeholder", "email_label", "email_placeholder", "country_label",
            "country_placeholder", "notes_label", "notes_placeholder",
            "whatsapp_btn_text", "email_btn_text", "success_title", "success_desc"
        ]:
            if k in s or k in s_trans or k in def_s_tgt:
                v = s_trans.get(k) or s.get(k)
                step_dict[k] = _sanitize(v, def_s_tgt.get(k, v or ""), def_s_ky.get(k))

        step_dict["success_icon"] = s.get("success_icon") or "🎉"
        localized_steps.append(step_dict)

    localized_steps.sort(key=lambda x: x["step_num"])

    # Localize why-us cards
    raw_why = cfg.get("why_us") or {}
    raw_why_cards = raw_why.get("cards") or []
    t_why_us = trans.get("why_us") or cfg.get("why_us") or {}
    t_why_cards = t_why_us.get("cards") or {}
    def_why_tgt = def_tgt.get("why_us", {})
    def_why_ky = def_ky.get("why_us", {})

    why_badge = _sanitize(t_why_us.get("badge") or raw_why.get("badge"), def_why_tgt.get("badge", ""), def_why_ky.get("badge"))
    why_title = _sanitize(t_why_us.get("title") or raw_why.get("title"), def_why_tgt.get("title", ""), def_why_ky.get("title"))
    why_sub = _sanitize(t_why_us.get("subtitle") or raw_why.get("subtitle"), def_why_tgt.get("subtitle", ""), def_why_ky.get("subtitle"))

    localized_why_cards = []
    for c in raw_why_cards:
        if not c.get("is_active", True):
            continue
        cid = str(c.get("id"))
        ct = t_why_cards.get(cid) or {}
        def_card_tgt = def_why_tgt.get("cards", {}).get(cid, {})
        def_card_ky = def_why_ky.get("cards", {}).get(cid, {})

        c_title = _sanitize(ct.get("title") or c.get("title"), def_card_tgt.get("title", c.get("title") or ""), def_card_ky.get("title"))
        c_desc = _sanitize(ct.get("desc") or c.get("desc"), def_card_tgt.get("desc", c.get("desc") or ""), def_card_ky.get("desc"))

        localized_why_cards.append({
            "id": cid,
            "icon": c.get("icon") or "✨",
            "title": c_title,
            "desc": c_desc,
            "sort_order": int(c.get("sort_order") or 0),
            "is_active": True,
        })
    localized_why_cards.sort(key=lambda x: x["sort_order"])

    return {
        "lang": current_lang,
        "hero": {
            "badge": hero_badge,
            "title": hero_title,
            "subtitle": hero_sub,
        },
        "nav": {
            "prev_text": nav_prev,
            "next_text": nav_next,
            "step_label": nav_step,
            "of_label": nav_of,
            "completed_label": nav_comp,
        },
        "steps": localized_steps,
        "why_us": {
            "badge": why_badge,
            "title": why_title,
            "subtitle": why_sub,
            "cards": localized_why_cards,
        },
    }


@router.get("/admin/dream-tour")
def get_admin_dream_tour(
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    """
    Admin endpoint: Returns full multi-language configuration for Dream Tour builder.
    """
    row = db.scalar(select(SiteSetting).where(SiteSetting.key == DREAM_TOUR_SETTING_KEY))
    cfg = None
    if row and row.value:
        try:
            cfg = json.loads(row.value)
        except Exception:
            cfg = None

    if not isinstance(cfg, dict):
        cfg = json.loads(json.dumps(DEFAULT_DREAM_TOUR_CONFIG))

    if "steps" not in cfg or not isinstance(cfg["steps"], list):
        cfg["steps"] = list(DEFAULT_DREAM_TOUR_CONFIG["steps"])

    if "why_us" not in cfg or not isinstance(cfg["why_us"], dict):
        cfg["why_us"] = dict(DEFAULT_DREAM_TOUR_CONFIG["why_us"])

    if "translations" not in cfg or not isinstance(cfg["translations"], dict):
        cfg["translations"] = {}

    for l in ["ky", "tr", "en", "ru"]:
        if l not in cfg["translations"]:
            cfg["translations"][l] = DEFAULT_DREAM_TOUR_CONFIG["translations"].get(l, {})

    return cfg


@router.post("/admin/dream-tour")
def save_admin_dream_tour(
    body: DreamTourUpdateRequest,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    """
    Admin endpoint: Saves and persists the complete Dream Tour builder configuration.
    """
    cfg = {
        "hero": body.hero.model_dump(),
        "nav": body.nav.model_dump(),
        "steps": [s.model_dump() for s in body.steps],
        "why_us": {
            "badge": body.why_us.badge,
            "title": body.why_us.title,
            "subtitle": body.why_us.subtitle,
            "cards": [c.model_dump() for c in body.why_us.cards],
        },
        "translations": body.translations or {},
    }

    serialized = json.dumps(cfg, ensure_ascii=False)
    existing = db.scalar(select(SiteSetting).where(SiteSetting.key == DREAM_TOUR_SETTING_KEY))
    if existing:
        existing.value = serialized
        existing.description = "Кыялдагы тур конструктору жана баракчасы (Dream Tour config)"
    else:
        db.add(SiteSetting(
            key=DREAM_TOUR_SETTING_KEY,
            value=serialized,
            description="Кыялдагы тур конструктору жана баракчасы (Dream Tour config)",
        ))

    db.commit()
    return {"message": "Ийгиликтүү сакталды", "config": cfg}


@router.post("/admin/dream-tour/reset-defaults")
def reset_admin_dream_tour_defaults(
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    """
    Admin endpoint: Resets the dream tour configuration back to pristine 4-language defaults (KY, RU, EN, TR).
    """
    cfg = json.loads(json.dumps(DEFAULT_DREAM_TOUR_CONFIG))
    serialized = json.dumps(cfg, ensure_ascii=False)
    existing = db.scalar(select(SiteSetting).where(SiteSetting.key == DREAM_TOUR_SETTING_KEY))
    if existing:
        existing.value = serialized
    else:
        db.add(SiteSetting(
            key=DREAM_TOUR_SETTING_KEY,
            value=serialized,
            description="Кыялдагы тур конструктору жана баракчасы (Dream Tour config)",
        ))
    db.commit()
    return {"message": "Баштапкы 4 тилдеги жөндөөлөр калыбына келтирилди", "config": cfg}


@router.post("/admin/dream-tour/auto-translate")
def auto_translate_dream_tour(
    body: DreamTourAutoTranslateRequest,
    admin: str = Depends(require_admin),
):
    """
    Translates all text elements of Dream Tour from source_lang (default 'ky')
    into the other 3 languages (TR, EN, RU).
    Uses curated human translations from DEFAULT_DREAM_TOUR_CONFIG as primary source,
    and fast concurrent translation with ThreadPoolExecutor for any customized texts.
    """
    src = (body.source_lang or "ky").lower()
    if src not in ["ky", "tr", "en", "ru"]:
        src = "ky"
    all_target_langs = [l for l in ["ky", "tr", "en", "ru"] if l != src]

    defaults_by_lang = DEFAULT_DREAM_TOUR_CONFIG.get("translations", {})

    # Build known translation mappings for each target language from curated defaults across ALL languages
    known_maps: dict[str, dict[str, str]] = {tl: {} for tl in all_target_langs}

    def _register_pair(s_val: Any, t_val: Any, tl: str):
        if s_val and t_val and isinstance(s_val, str) and isinstance(t_val, str):
            s_clean = s_val.strip()
            t_clean = t_val.strip()
            if s_clean and t_clean:
                known_maps[tl][s_clean] = t_clean
                known_maps[tl][s_clean.lower()] = t_clean

    for tl in all_target_langs:
        tgt_defs = defaults_by_lang.get(tl, {})
        for from_l in ["ky", "en", "ru", "tr"]:
            if from_l == tl:
                continue
            f_defs = defaults_by_lang.get(from_l, {})

            # 1. Hero
            for k in ["badge", "title", "subtitle"]:
                _register_pair(f_defs.get("hero", {}).get(k), tgt_defs.get("hero", {}).get(k), tl)

            # 2. Nav
            for k in ["prev_text", "next_text", "step_label", "of_label", "completed_label"]:
                _register_pair(f_defs.get("nav", {}).get(k), tgt_defs.get("nav", {}).get(k), tl)

            # 3. Steps
            for s_num, s_data in f_defs.get("steps", {}).items():
                t_s_data = tgt_defs.get("steps", {}).get(s_num, {})
                _register_pair(s_data.get("tag"), t_s_data.get("tag"), tl)
                _register_pair(s_data.get("title"), t_s_data.get("title"), tl)
                for opt_id, opt_data in s_data.get("options", {}).items():
                    t_opt = t_s_data.get("options", {}).get(opt_id, {})
                    _register_pair(opt_data.get("title"), t_opt.get("title"), tl)
                    _register_pair(opt_data.get("subtitle"), t_opt.get("subtitle"), tl)
                for k in [
                    "summary_title", "name_label", "name_placeholder", "phone_label",
                    "phone_placeholder", "email_label", "email_placeholder", "country_label",
                    "country_placeholder", "notes_label", "notes_placeholder",
                    "whatsapp_btn_text", "email_btn_text", "success_title", "success_desc"
                ]:
                    _register_pair(s_data.get(k), t_s_data.get(k), tl)

            # 4. Why Us
            for k in ["badge", "title", "subtitle"]:
                _register_pair(f_defs.get("why_us", {}).get(k), tgt_defs.get("why_us", {}).get(k), tl)
            f_cards = f_defs.get("why_us", {}).get("cards", {})
            tgt_cards = tgt_defs.get("why_us", {}).get("cards", {})
            f_cards_dict = f_cards if isinstance(f_cards, dict) else {c.get("id"): c for c in f_cards if isinstance(c, dict)}
            tgt_cards_dict = tgt_cards if isinstance(tgt_cards, dict) else {c.get("id"): c for c in tgt_cards if isinstance(c, dict)}
            for cid, cdata in f_cards_dict.items():
                t_cdata = tgt_cards_dict.get(cid, {})
                if isinstance(cdata, dict) and isinstance(t_cdata, dict):
                    _register_pair(cdata.get("title"), t_cdata.get("title"), tl)
                    _register_pair(cdata.get("desc"), t_cdata.get("desc"), tl)

    # Collect all strings that need translation
    all_needed_strings: set[str] = set()

    for k in ["badge", "title", "subtitle"]:
        val = body.hero.get(k)
        if val and isinstance(val, str) and val.strip():
            all_needed_strings.add(val.strip())

    for k in ["prev_text", "next_text", "step_label", "of_label", "completed_label"]:
        val = body.nav.get(k)
        if val and isinstance(val, str) and val.strip():
            all_needed_strings.add(val.strip())

    for s in body.steps or []:
        for k in ["tag", "title"]:
            val = s.get(k)
            if val and isinstance(val, str) and val.strip():
                all_needed_strings.add(val.strip())
        for opt in s.get("options") or []:
            for k in ["title", "subtitle"]:
                val = opt.get(k)
                if val and isinstance(val, str) and val.strip():
                    all_needed_strings.add(val.strip())
        for k in [
            "summary_title", "name_label", "name_placeholder", "phone_label",
            "phone_placeholder", "email_label", "email_placeholder", "country_label",
            "country_placeholder", "notes_label", "notes_placeholder",
            "whatsapp_btn_text", "email_btn_text", "success_title", "success_desc"
        ]:
            val = s.get(k)
            if val and isinstance(val, str) and val.strip():
                all_needed_strings.add(val.strip())

    for k in ["badge", "title", "subtitle"]:
        val = body.why_us.get(k)
        if val and isinstance(val, str) and val.strip():
            all_needed_strings.add(val.strip())

    raw_cards = body.why_us.get("cards") or []
    if isinstance(raw_cards, dict):
        cards_list = [{"id": k, **v} if isinstance(v, dict) else {"id": k} for k, v in raw_cards.items()]
    elif isinstance(raw_cards, list):
        cards_list = [c for c in raw_cards if isinstance(c, dict)]
    else:
        cards_list = []
    for c in cards_list:
        for k in ["title", "desc"]:
            val = c.get(k)
            if val and isinstance(val, str) and val.strip():
                all_needed_strings.add(val.strip())

    # Find unique texts not covered by known mappings
    translation_tasks: list[tuple[str, str]] = []
    for text in all_needed_strings:
        if text.startswith("@") or text.startswith("+") or "http" in text:
            continue
        for tl in all_target_langs:
            if text not in known_maps[tl]:
                translation_tasks.append((text, tl))

    translation_results: dict[tuple[str, str], str] = {}

    def _translate_worker(item: tuple[str, str]) -> tuple[tuple[str, str], str]:
        t_text, t_target = item
        try:
            res = google_translate_single(t_text, target_lang=t_target, source_lang="auto")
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

    def _resolve(text: Optional[str], target: str, slot_fallback: Optional[str] = None) -> str:
        if not text or not isinstance(text, str):
            return slot_fallback or text or ""
        clean = text.strip()
        if not clean or clean.startswith("@") or clean.startswith("+") or "http" in clean:
            return clean

        if clean in known_maps[target]:
            return known_maps[target][clean]
        if clean.lower() in known_maps[target]:
            return known_maps[target][clean.lower()]

        dyn = translation_results.get((clean, target))
        if dyn and dyn.strip():
            return dyn.strip()

        if slot_fallback and slot_fallback.strip():
            return slot_fallback.strip()

        gloss = offline_glossary_translate(clean, target_lang=target, source_lang=src)
        if gloss and gloss.strip():
            return apply_glossary_fixes(gloss.strip(), target, clean)

        return slot_fallback or clean

    # Source dictionary
    src_steps: dict[str, Any] = {}
    for s in body.steps or []:
        s_num = str(s.get("step_num"))
        opt_map = {}
        for opt in s.get("options") or []:
            opt_map[str(opt.get("id"))] = {
                "title": opt.get("title") or "",
                "subtitle": opt.get("subtitle") or "",
            }
        step_dict = {
            "tag": s.get("tag") or "",
            "title": s.get("title") or "",
            "options": opt_map,
        }
        if s.get("step_num") == 8 or "summary_title" in s:
            for k in [
                "summary_title", "name_label", "name_placeholder", "phone_label",
                "phone_placeholder", "email_label", "email_placeholder", "country_label",
                "country_placeholder", "notes_label", "notes_placeholder",
                "whatsapp_btn_text", "email_btn_text", "success_title", "success_desc"
            ]:
                if k in s:
                    step_dict[k] = s.get(k) or ""
        src_steps[s_num] = step_dict

    src_why_cards: dict[str, Any] = {}
    for c in cards_list:
        cid = str(c.get("id"))
        src_why_cards[cid] = {
            "title": c.get("title") or "",
            "desc": c.get("desc") or "",
        }

    out_translations = {
        src: {
            "hero": dict(body.hero),
            "nav": dict(body.nav),
            "steps": src_steps,
            "why_us": {
                "badge": body.why_us.get("badge") or "",
                "title": body.why_us.get("title") or "",
                "subtitle": body.why_us.get("subtitle") or "",
                "cards": src_why_cards,
            },
        }
    }

    # Generate translations for each target language
    for tl in all_target_langs:
        tgt_defs = defaults_by_lang.get(tl, {})
        tgt_hero = tgt_defs.get("hero", {})
        tgt_nav = tgt_defs.get("nav", {})
        tgt_steps_def = tgt_defs.get("steps", {})
        tgt_why = tgt_defs.get("why_us", {})

        # Hero
        t_hero = {
            "badge": _resolve(body.hero.get("badge"), tl, tgt_hero.get("badge")),
            "title": _resolve(body.hero.get("title"), tl, tgt_hero.get("title")),
            "subtitle": _resolve(body.hero.get("subtitle"), tl, tgt_hero.get("subtitle")),
        }

        # Nav
        t_nav = {
            "prev_text": _resolve(body.nav.get("prev_text"), tl, tgt_nav.get("prev_text")),
            "next_text": _resolve(body.nav.get("next_text"), tl, tgt_nav.get("next_text")),
            "step_label": _resolve(body.nav.get("step_label"), tl, tgt_nav.get("step_label")),
            "of_label": _resolve(body.nav.get("of_label"), tl, tgt_nav.get("of_label")),
            "completed_label": _resolve(body.nav.get("completed_label"), tl, tgt_nav.get("completed_label")),
        }

        # Steps
        t_steps_dict: dict[str, Any] = {}
        for s in body.steps or []:
            s_num = str(s.get("step_num"))
            tgt_s = tgt_steps_def.get(s_num, {})
            tgt_opts_def = tgt_s.get("options", {})

            t_opts: dict[str, Any] = {}
            for opt in s.get("options") or []:
                oid = str(opt.get("id"))
                tgt_opt = tgt_opts_def.get(oid, {})
                t_opts[oid] = {
                    "title": _resolve(opt.get("title"), tl, tgt_opt.get("title")),
                    "subtitle": _resolve(opt.get("subtitle"), tl, tgt_opt.get("subtitle")),
                }

            s_data = {
                "tag": _resolve(s.get("tag"), tl, tgt_s.get("tag")),
                "title": _resolve(s.get("title"), tl, tgt_s.get("title")),
                "options": t_opts,
            }

            if s.get("step_num") == 8 or "summary_title" in s:
                for k in [
                    "summary_title", "name_label", "name_placeholder", "phone_label",
                    "phone_placeholder", "email_label", "email_placeholder", "country_label",
                    "country_placeholder", "notes_label", "notes_placeholder",
                    "whatsapp_btn_text", "email_btn_text", "success_title", "success_desc"
                ]:
                    if k in s:
                        s_data[k] = _resolve(s.get(k), tl, tgt_s.get(k))

            t_steps_dict[s_num] = s_data

        # Why Us
        t_why_cards_dict: dict[str, Any] = {}
        tgt_cards_def = tgt_why.get("cards", {})
        tgt_cards_map = tgt_cards_def if isinstance(tgt_cards_def, dict) else {c.get("id"): c for c in tgt_cards_def if isinstance(c, dict)}
        for c in cards_list:
            cid = str(c.get("id"))
            tgt_card = tgt_cards_map.get(cid, {}) if isinstance(tgt_cards_map, dict) else {}
            t_why_cards_dict[cid] = {
                "title": _resolve(c.get("title"), tl, tgt_card.get("title")),
                "desc": _resolve(c.get("desc"), tl, tgt_card.get("desc")),
            }

        t_why_us_data = {
            "badge": _resolve(body.why_us.get("badge"), tl, tgt_why.get("badge")),
            "title": _resolve(body.why_us.get("title"), tl, tgt_why.get("title")),
            "subtitle": _resolve(body.why_us.get("subtitle"), tl, tgt_why.get("subtitle")),
            "cards": t_why_cards_dict,
        }

        out_translations[tl] = {
            "hero": t_hero,
            "nav": t_nav,
            "steps": t_steps_dict,
            "why_us": t_why_us_data,
        }

    return {"translations": out_translations}


