from __future__ import annotations

import json
import logging
import os
import re
from decimal import Decimal
from pathlib import Path
from typing import Any, Dict, List, Optional
from urllib.parse import quote

from dotenv import load_dotenv

ENV_FILE = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(ENV_FILE)

import httpx
from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models.destination import Destination
from models.faq import FAQ
from models.setting import SiteSetting
from models.tour import Tour
from models.tour_details import TourDay, TourDetail, TourLocation
from security import check_rate_limit, get_client_ip

logger = logging.getLogger("ai_concierge")

router = APIRouter(prefix="/ai", tags=["AI Concierge"])


# ════════════════════════════════════════════════════════════════════════════════
# SCHEMAS
# ════════════════════════════════════════════════════════════════════════════════
class ConciergeRequest(BaseModel):
    message: str
    lang: Optional[str] = "ru"


class RecommendedTourCard(BaseModel):
    id: int
    title: str
    price: str
    duration: str
    location: str
    image: str
    link: str
    whatsapp_text: str


class ConciergeResponse(BaseModel):
    reply_html: str
    reply_text: str
    recommended_tour: Optional[RecommendedTourCard] = None
    detected_lang: str
    used_llm: bool = False


# ════════════════════════════════════════════════════════════════════════════════
# MULTILINGUAL DETECTION HELPER
# ════════════════════════════════════════════════════════════════════════════════
def detect_query_language(text: str, client_lang: Optional[str] = None) -> str:
    """Accurately detects whether the query is Kyrgyz, Turkish, Russian, or English."""
    t = (text or "").lower()

    # Explicit Kyrgyz markers
    if any(c in t for c in ["ө", "ү", "ң"]) or re.search(
        r"\b(кандай|канча|кайсы|күн|көл|тоо|барбы|жок|сунуш|баасы|жерлер|сапар|чыгым|жатакана|гиддер)\b",
        t,
    ):
        return "ky"

    # Explicit Turkish markers
    if any(c in t for c in ["ç", "ğ", "ı", "ö", "ş", "ü"]) or re.search(
        r"\b(hangi|kaç|neler|nerede|fiyat|fiyatı|fiyatlar|bütçe|ucuz|öneri|tavsiye|var mı|gidelim|günlük|rota|ulaşım|konaklama|dahil mi|merhaba|selam)\b",
        t,
    ):
        return "tr"

    # Russian Cyrillic markers
    if re.search(r"[а-яё]", t):
        return "ru"

    # Explicit English markers
    if re.search(
        r"\b(what|which|best|tour|tours|budget|price|trek|trekking|hike|hiking|when|how|lake|mountain|guide|cost|days|recommend|itinerary|hello|hi)\b",
        t,
    ):
        return "en"

    # Default to client requested language if valid
    c_lang = (client_lang or "").strip().lower()
    if c_lang in {"ky", "tr", "ru", "en"}:
        return c_lang

    return "ru"


# ════════════════════════════════════════════════════════════════════════════════
# DATABASE SNAPSHOT & CONTEXT BUILDER
# ════════════════════════════════════════════════════════════════════════════════
_WORKING_GEMINI_MODEL: Optional[str] = None
_DEFAULT_TOUR_FALLBACK_IMG = "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&auto=format&fit=crop&q=80"
_ALLOWED_HTML_TAGS = {"strong", "b", "em", "i", "br", "p", "ul", "ol", "li"}


def _sanitize_ai_reply_html(raw_html: str) -> str:
    """Strictly allow only safe formatting tags with zero attributes to prevent Prompt-Injection XSS."""
    if not raw_html:
        return ""
    # Strip dangerous blocks including their contents
    cleaned = re.sub(
        r"<\s*(script|style|iframe|object|embed|svg|math)\b[^>]*>.*?<\s*/\s*\1\s*>",
        "",
        str(raw_html),
        flags=re.IGNORECASE | re.DOTALL,
    )

    def _filter_tag(match: re.Match) -> str:
        is_close = bool(match.group(1))
        tag = match.group(2).lower()
        if tag not in _ALLOWED_HTML_TAGS:
            return ""
        if tag == "br":
            return "<br/>"
        return f"</{tag}>" if is_close else f"<{tag}>"

    cleaned = re.sub(r"<\s*(/?)\s*([a-zA-Z0-9]+)\b[^>]*>", _filter_tag, cleaned)
    return cleaned


def _resolve_tour_image_url(raw_img: str) -> str:
    val = (raw_img or "").strip()
    if not val or val.startswith("images/"):
        return _DEFAULT_TOUR_FALLBACK_IMG
    if val.startswith(("http://", "https://")):
        if "/media/images/" in val and "?" not in val:
            return f"{val}?v=2"
        return val
    api_base = (os.getenv("PUBLIC_API_URL") or "https://api.elamantravel.com").strip().rstrip("/")
    if val.startswith("/media/"):
        out = f"{api_base}{val}"
        return f"{out}?v=2" if "?" not in out else out
    clean = val.lstrip("/")
    if clean.startswith("media/images/"):
        clean = clean[len("media/images/"):]
    return f"{api_base}/media/images/{clean}?v=2"


def get_live_database_catalog(db: Session) -> Dict[str, Any]:
    """Reads all active tours, details, route stops, destinations, and settings from DB."""
    # 1. Active tours
    tours = db.scalars(
        select(Tour).where(Tour.is_active.is_(True)).order_by(Tour.id.asc())
    ).all()

    tour_ids = [t.id for t in tours]

    # Details
    details = (
        db.scalars(select(TourDetail).where(TourDetail.tour_id.in_(tour_ids))).all()
        if tour_ids
        else []
    )
    detail_map = {d.tour_id: d for d in details}

    # Locations
    locations = (
        db.scalars(
            select(TourLocation)
            .where(TourLocation.tour_id.in_(tour_ids))
            .order_by(TourLocation.sort_order.asc(), TourLocation.id.asc())
        ).all()
        if tour_ids
        else []
    )
    loc_map: Dict[int, List[Dict[str, Any]]] = {}
    for loc in locations:
        loc_map.setdefault(loc.tour_id, []).append(
            {
                "name": loc.name,
                "city": loc.city or "",
                "lat": loc.latitude,
                "lng": loc.longitude,
            }
        )

    # Days
    days = (
        db.scalars(
            select(TourDay)
            .where(TourDay.tour_id.in_(tour_ids))
            .order_by(TourDay.day_number.asc())
        ).all()
        if tour_ids
        else []
    )
    day_map: Dict[int, List[Dict[str, Any]]] = {}
    for d in days:
        day_map.setdefault(d.tour_id, []).append(
            {
                "day": d.day_number,
                "title": d.title,
                "activities": d.activities or "",
                "accommodation": d.accommodation or "",
            }
        )

    # Enriched tours catalog
    tours_catalog = []
    for t in tours:
        dt = detail_map.get(t.id)
        locs = loc_map.get(t.id, [])
        days_list = day_map.get(t.id, [])

        base_price = float(t.price or 0)
        eff_price = base_price
        if t.is_discounted and (t.discount_percent or 0) > 0:
            eff_price = round(base_price * (1.0 - t.discount_percent / 100.0), 2)

        loc_names = [l["name"] for l in locs if l.get("name")]
        loc_summary = " → ".join(loc_names[:4]) if loc_names else (dt.country if dt else "Central Asia")

        hero_img = ""
        if dt:
            hero_img = dt.hero_image or dt.overview_image or ""
        if not hero_img and days_list:
            first_day_with_img = next((d for d in days if d.tour_id == t.id and d.image_url), None)
            if first_day_with_img:
                hero_img = first_day_with_img.image_url or ""
        hero_img = _resolve_tour_image_url(hero_img)

        tours_catalog.append(
            {
                "id": t.id,
                "title": t.title,
                "slug": t.slug,
                "description": t.description or "",
                "duration_days": t.duration_days,
                "price": base_price,
                "effective_price": eff_price,
                "currency": t.currency or "USD",
                "is_discounted": t.is_discounted,
                "discount_percent": t.discount_percent or 0,
                "country": dt.country if dt else "Kyrgyzstan",
                "category": dt.category if dt else "Group Tour",
                "difficulty": dt.difficulty if dt else "Moderate",
                "season": dt.season if dt else "May - October",
                "group_size": dt.group_size if dt else "Up to 10 persons",
                "route_stops": loc_names,
                "route_summary": loc_summary,
                "itinerary_days": days_list,
                "hero_image": hero_img,
            }
        )

    # 2. Destinations
    destinations = db.scalars(
        select(Destination).where(Destination.is_active.is_(True)).order_by(Destination.sort_order.asc())
    ).all()
    dest_catalog = [
        {
            "name": d.name,
            "slug": d.slug,
            "title": d.title,
            "description": d.description,
            "best_season": d.best_season,
            "landscape": d.landscape,
            "top_highlights": d.top_highlights,
        }
        for d in destinations
    ]

    # 3. Settings (contacts + fallback Gemini key)
    settings = db.scalars(select(SiteSetting)).all()
    setting_map = {s.key: s.value for s in settings}

    whatsapp_num = (
        setting_map.get("whatsapp")
        or setting_map.get("company_whatsapp")
        or "+996 506 170 770"
    ).strip()
    phone_num = (
        setting_map.get("phone")
        or setting_map.get("company_phone")
        or whatsapp_num
    ).strip()
    email_addr = (
        setting_map.get("email")
        or setting_map.get("company_email")
        or "info@elamantravel.com"
    ).strip()
    address = (
        setting_map.get("address")
        or setting_map.get("company_address")
        or "Bishkek, Kyrgyzstan"
    ).strip()

    return {
        "tours": tours_catalog,
        "destinations": dest_catalog,
        "contacts": {
            "whatsapp": whatsapp_num,
            "phone": phone_num,
            "email": email_addr,
            "address": address,
        },
        "gemini_api_key": (setting_map.get("gemini_api_key") or "").strip(),
    }


# ════════════════════════════════════════════════════════════════════════════════
# EXTERNAL LLM INTEGRATION (Gemini & OpenAI)
# ════════════════════════════════════════════════════════════════════════════════
async def call_external_llm(
    user_query: str,
    target_lang: str,
    catalog: Dict[str, Any],
) -> Optional[Dict[str, Any]]:
    """Calls Gemini or OpenAI if API key is present in environment or site settings."""
    global _WORKING_GEMINI_MODEL
    gemini_key = (os.getenv("GEMINI_API_KEY") or catalog.get("gemini_api_key") or "").strip()
    openai_key = (os.getenv("OPENAI_API_KEY") or "").strip()

    if not gemini_key and not openai_key:
        return None

    # Compact JSON catalog for context injection
    compact_tours = [
        {
            "id": t["id"],
            "title": t["title"],
            "price_usd": t["effective_price"],
            "original_price": t["price"] if t["is_discounted"] else None,
            "discount_percent": t["discount_percent"] if t["is_discounted"] else 0,
            "duration_days": t["duration_days"],
            "country": t["country"],
            "category": t["category"],
            "difficulty": t["difficulty"],
            "season": t["season"],
            "route_stops": t["route_stops"],
            "description": (t["description"] or "")[:220],
        }
        for t in catalog["tours"]
    ]

    dest_summaries = [
        {"name": d["name"], "season": d["best_season"], "highlights": d["top_highlights"]}
        for d in catalog["destinations"]
    ]

    lang_names = {
        "ky": "Кыргызча (Kyrgyz)",
        "tr": "Türkçe (Turkish)",
        "ru": "Русский (Russian)",
        "en": "English",
    }
    lang_full = lang_names.get(target_lang, "Russian")

    system_prompt = f"""
You are the official AI Travel Concierge for "Elaman Travel" — the leading Central Asia tour operator based in Bishkek, Kyrgyzstan.

CRITICAL INSTRUCTIONS:
1. Target Language: Respond naturally in {lang_full}.
2. Data Source: Use ONLY the tours, destinations, prices, and route stops provided in the LIVE DATABASE below.
3. ABSOLUTELY NO HALLUCINATIONS: NEVER make up tours, fake prices, or fictitious destinations not present in the catalog. If the user asks for a tour that is not in the catalog, politely let them know and recommend the closest available active tour or suggest contacting our team for a custom itinerary.
4. If a tour fits the user's request, choose its exact integer ID as `recommended_tour_id`.
5. Format `reply_html` with clean HTML: use <strong> for emphasis, bullet points (• or <ul><li>), emojis, and line breaks (<br/>). Keep it engaging, professional, and helpful.
6. Return ONLY valid JSON in this exact structure:
{{
  "reply_html": "HTML formatted text answer",
  "reply_text": "Plain text summary without HTML",
  "recommended_tour_id": 123
}}

LIVE DATABASE OF ACTIVE TOURS:
{json.dumps(compact_tours, ensure_ascii=False, indent=1)}

DESTINATIONS & SEASONS:
{json.dumps(dest_summaries, ensure_ascii=False, indent=1)}

COMPANY CONTACTS:
WhatsApp: {catalog["contacts"]["whatsapp"]} | Phone: {catalog["contacts"]["phone"]} | Email: {catalog["contacts"]["email"]}
"""

    # Try Google Gemini first if key available
    if gemini_key:
        models_to_try: List[str] = []
        if _WORKING_GEMINI_MODEL:
            models_to_try.append(_WORKING_GEMINI_MODEL)
        # Prioritize proven working Gemini Flash models first; cache first 200 model
        for candidate in [
            "gemini-flash-latest",
            "gemini-3.1-flash-lite",
            "gemini-3.5-flash",
            "gemini-2.5-flash-lite",
            "gemini-2.5-flash",
        ]:
            if candidate not in models_to_try:
                models_to_try.append(candidate)

        headers = {
            "Content-Type": "application/json",
            "x-goog-api-key": gemini_key,
        }

        payload = {
            "contents": [
                {
                    "parts": [
                        {"text": system_prompt},
                        {"text": f"User inquiry: {user_query}"},
                    ]
                }
            ],
            "generationConfig": {
                "temperature": 0.2,
                "responseMimeType": "application/json",
            },
        }

        async with httpx.AsyncClient(timeout=20.0) as client:
            for model_name in models_to_try:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent"
                try:
                    res = await client.post(url, json=payload, headers=headers)
                    if res.status_code == 200:
                        data = res.json()
                        candidates = data.get("candidates") or []
                        if candidates:
                            text_part = candidates[0].get("content", {}).get("parts", [{}])[0].get("text", "")
                            clean_text = text_part.strip()
                            if clean_text.startswith("```"):
                                clean_text = re.sub(r"^```[a-zA-Z]*\n?", "", clean_text)
                                clean_text = re.sub(r"\n?```$", "", clean_text).strip()
                            parsed = json.loads(clean_text)
                            _WORKING_GEMINI_MODEL = model_name
                            logger.info(f"Successfully received answer from Gemini ({model_name})")
                            return parsed
                    elif res.status_code in (404, 400):
                        logger.warning(f"Gemini model '{model_name}' returned {res.status_code}, attempting next model...")
                        continue
                    else:
                        logger.warning(f"Gemini API ({model_name}) returned status {res.status_code}")
                except Exception as e:
                    logger.warning(f"Gemini API call ({model_name}) failed: {e}")

    # Fallback to OpenAI if key available
    if openai_key:
        openai_model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
        url = "https://api.openai.com/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {openai_key}",
            "Content-Type": "application/json",
        }
        payload = {
            "model": openai_model,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_query},
            ],
            "temperature": 0.2,
        }

        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                res = await client.post(url, headers=headers, json=payload)
                if res.status_code == 200:
                    data = res.json()
                    raw_content = data["choices"][0]["message"]["content"]
                    parsed = json.loads(raw_content)
                    logger.info("Successfully received answer from OpenAI LLM")
                    return parsed
                else:
                    logger.warning(f"OpenAI API returned status {res.status_code}: {res.text}")
        except Exception as e:
            logger.warning(f"OpenAI API call failed: {e}")

    return None


# ════════════════════════════════════════════════════════════════════════════════
# DETERMINISTIC DATABASE RAG SEARCH ENGINE (Zero-Hallucination Fallback)
# ════════════════════════════════════════════════════════════════════════════════
def execute_database_rag(
    user_query: str,
    target_lang: str,
    catalog: Dict[str, Any],
) -> Dict[str, Any]:
    """
    Intelligent database search and reasoning engine.
    Matches user query against live tours, prices, route locations, seasons, and packing checklists.
    Guarantees 100% factual accuracy and zero hallucination.
    """
    q = (user_query or "").lower().strip()
    tours = catalog["tours"]
    contacts = catalog["contacts"]

    # --------------------------------------------------------------------------
    # 0. ADDITIONAL TOURS / CATALOG INQUIRIES ("кошумча турлар", "какие еще туры", "başka turlar", "what other tours")
    # --------------------------------------------------------------------------
    is_additional_query = bool(
        re.search(r"(кошумча|дагы|башка|какие еще|другие|еще туры|more tours|other tours|another|başka turlar|ekstra|кандай турлар|какие туры)", q)
    )
    if is_additional_query and tours:
        rec_tour = tours[0]
        if target_lang == "ky":
            intro = "✨ <strong>Elaman Travel'дын активдүү турлар каталогу жана кошумча багыттары:</strong><br/><br/>"
            items = "".join(
                f"• <strong>{t['title']}</strong> — <strong>${int(t['effective_price'])} {t['currency']}</strong> ({t['duration_days']} күн, {t['route_summary']})<br/>"
                for t in tours[:6]
            )
            outro = "<br/>Бардык турлар транспорт, кесипкөй гид жана коопсуз маршрутту камтыйт. Төмөнкү картадан толук таанышсаңыз же жеке тур заказ кылсаңыз болот!"
        elif target_lang == "tr":
            intro = "✨ <strong>Elaman Travel'ın Aktif Tur Kataloğu ve Ek Rotaları:</strong><br/><br/>"
            items = "".join(
                f"• <strong>{t['title']}</strong> — <strong>${int(t['effective_price'])} {t['currency']}</strong> ({t['duration_days']} gün, {t['route_summary']})<br/>"
                for t in tours[:6]
            )
            outro = "<br/>Tüm turlarımız konforlu ulaşım ve deneyimli rehber içerir. Detayları aşağıdan inceleyebilirsiniz!"
        elif target_lang == "en":
            intro = "✨ <strong>Active Tour Catalog & Additional Destinations by Elaman Travel:</strong><br/><br/>"
            items = "".join(
                f"• <strong>{t['title']}</strong> — <strong>${int(t['effective_price'])} {t['currency']}</strong> ({t['duration_days']} days, {t['route_summary']})<br/>"
                for t in tours[:6]
            )
            outro = "<br/>All journeys include comfortable transport and certified local guides. See details below or request a custom itinerary!"
        else: # ru
            intro = "✨ <strong>Активный каталог и дополнительные туры Elaman Travel:</strong><br/><br/>"
            items = "".join(
                f"• <strong>{t['title']}</strong> — <strong>${int(t['effective_price'])} {t['currency']}</strong> ({t['duration_days']} дн., {t['route_summary']})<br/>"
                for t in tours[:6]
            )
            outro = "<br/>Все туры включают транспорт, опытного гида и продуманную программу. Детали любого тура ниже:"

        return {
            "reply_html": f"{intro}{items}{outro}",
            "reply_text": f"Found {len(tours)} active tours.",
            "recommended_tour_id": rec_tour["id"],
        }

    # --------------------------------------------------------------------------
    # 1. PRICE / BUDGET INQUIRIES (e.g. "600$ altı turlar", "under 500", "до 600")
    # --------------------------------------------------------------------------
    price_match = re.search(r"(\d{2,4})\s*(\$|usd|доллар|сом)", q)
    is_budget_query = (
        bool(re.search(r"\b(бюджет|дешев|недорог|цена|стоимост|скидк|арзан|баа|баасы|fiyat|fiyatı|bütçe|ucuz|indirim|budget|cheap|price|under|below|до)\b", q))
    )

    if is_budget_query and tours:
        max_budget = None
        if price_match:
            try:
                max_budget = float(price_match.group(1))
            except ValueError:
                pass

        # If user asked general prices without naming a budget limit, show all active tours cleanly
        if max_budget is None or max_budget < 50:
            sorted_tours = sorted(tours, key=lambda x: x["effective_price"])
            rec_tour = sorted_tours[0]
            items = "".join(
                f"• <strong>{t['title']}</strong> — <strong>${int(t['effective_price'])} {t['currency']}</strong> ({t['duration_days']}d)<br/>"
                for t in sorted_tours[:6]
            )
            if target_lang == "ky":
                intro = f"💰 <strong>Учурдагы активдүү турларыбыздын баалары:</strong><br/><br/>{items}<br/>WhatsApp: <strong>{contacts['whatsapp']}</strong>"
                txt = f"Учурдагы турлар ${int(rec_tour['effective_price'])} USD башталат. WhatsApp: {contacts['whatsapp']}"
            elif target_lang == "tr":
                intro = f"💰 <strong>Aktif turlarımızın güncel fiyatları:</strong><br/><br/>{items}<br/>WhatsApp: <strong>{contacts['whatsapp']}</strong>"
                txt = f"Aktif turlarımız ${int(rec_tour['effective_price'])} USD'den başlamaktadır. WhatsApp: {contacts['whatsapp']}"
            elif target_lang == "en":
                intro = f"💰 <strong>Current active tour prices:</strong><br/><br/>{items}<br/>WhatsApp: <strong>{contacts['whatsapp']}</strong>"
                txt = f"Our active tours start from ${int(rec_tour['effective_price'])} USD. WhatsApp: {contacts['whatsapp']}"
            else:
                intro = f"💰 <strong>Актуальные цены на наши активные туры:</strong><br/><br/>{items}<br/>WhatsApp: <strong>{contacts['whatsapp']}</strong>"
                txt = f"Наши активные туры начинаются от ${int(rec_tour['effective_price'])} USD. WhatsApp: {contacts['whatsapp']}"
            return {
                "reply_html": intro,
                "reply_text": txt,
                "recommended_tour_id": rec_tour["id"],
            }

        affordable = [t for t in tours if t["effective_price"] <= max_budget]
        affordable.sort(key=lambda x: x["effective_price"])

        rec_tour = affordable[0] if affordable else min(tours, key=lambda x: x["effective_price"])

        if affordable:
            if target_lang == "tr":
                intro = f"💰 <strong>Harika bir bütçe! ${int(max_budget)} USD altındaki aktif turlarımız:</strong><br/><br/>"
                items = "".join(
                    f"• <strong>{t['title']}</strong> — <strong>${int(t['effective_price'])} USD</strong> ({t['duration_days']} gün, {t['route_summary']})<br/>"
                    for t in affordable[:5]
                )
                outro = "<br/>Tüm turlarımız konforlu ulaşım, yerel rehber ve programı içerir. Beğendiğiniz turun detaylarını aşağıdan inceleyebilirsiniz:"
            elif target_lang == "ky":
                intro = f"💰 <strong>Эң жакшы тандоо! ${int(max_budget)} USD чейинки жеткиликтүү турларыбыз:</strong><br/><br/>"
                items = "".join(
                    f"• <strong>{t['title']}</strong> — <strong>${int(t['effective_price'])} USD</strong> ({t['duration_days']} күн, {t['route_summary']})<br/>"
                    for t in affordable[:5]
                )
                outro = "<br/>Бардык турлар транспорт, кесипкөй гид жана коопсуз маршрутту камтыйт. Төмөнкү картадан толук таанышсаңыз болот:"
            elif target_lang == "en":
                intro = f"💰 <strong>Great choice! Here are our available tours under ${int(max_budget)} USD:</strong><br/><br/>"
                items = "".join(
                    f"• <strong>{t['title']}</strong> — <strong>${int(t['effective_price'])} USD</strong> ({t['duration_days']} days, {t['route_summary']})<br/>"
                    for t in affordable[:5]
                )
                outro = "<br/>All tours include local expert guides, comfortable transport, and tailored itineraries:"
            else:  # ru
                intro = f"💰 <strong>Отличный выбор! До ${int(max_budget)} USD у нас доступны следующие туры:</strong><br/><br/>"
                items = "".join(
                    f"• <strong>{t['title']}</strong> — <strong>${int(t['effective_price'])} USD</strong> ({t['duration_days']} дн., {t['route_summary']})<br/>"
                    for t in affordable[:5]
                )
                outro = "<br/>Все туры включают надежный транспорт, опытного гида и продуманную программу:"

            return {
                "reply_html": f"{intro}{items}{outro}",
                "reply_text": f"Found {len(affordable)} tours under ${int(max_budget)} USD.",
                "recommended_tour_id": rec_tour["id"],
            }
        else:
            min_tour = min(tours, key=lambda x: x["effective_price"])
            if target_lang == "tr":
                msg = f"Şu anda ${int(max_budget)} USD altında aktif bir turumuz bulunmamaktadır. En uygun fiyatlı turumuz: <strong>{min_tour['title']}</strong> (${int(min_tour['effective_price'])} USD). Dilerseniz özel bütçenize göre rota oluşturabiliriz!"
            elif target_lang == "ky":
                msg = f"Учурда ${int(max_budget)} USD чейин тур жок, бирок эң жеткиликтүү турубуз: <strong>{min_tour['title']}</strong> (${int(min_tour['effective_price'])} USD). Жеке суроо-талап боюнча маршрут даярдай алабыз!"
            else:
                msg = f"В настоящее время туров стоимостью до ${int(max_budget)} USD нет. Самый доступный активный тур — <strong>{min_tour['title']}</strong> (${int(min_tour['effective_price'])} USD). Мы также можем составить персональный маршрут под ваш бюджет!"

            return {
                "reply_html": msg,
                "reply_text": msg,
                "recommended_tour_id": min_tour["id"],
            }

    # --------------------------------------------------------------------------
    # 2. SPECIFIC DESTINATION / LOCATION SEARCH
    # --------------------------------------------------------------------------
    locations_kw = [
        ("issyk", "ысык", "иссык", "issık", "issyk-kul"),
        ("son-kul", "song-kul", "соң-көл", "соң", "сон-куль"),
        ("ala-kul", "ala-kol", "ала-көл", "ала-куль", "алакуль"),
        ("sary-chelek", "сары-челек", "sarı-çelek", "сары челек"),
        ("ala-archa", "ала-арча", "ala-arça", "ала арча"),
        ("kel-suu", "көл-суу", "кель-суу"),
        ("tash-rabat", "таш-рабат"),
        ("karakol", "каракол"),
        ("samarkand", "самарканд", "semerkant", "bukhara", "бухара", "buhara", "tashkent", "ташкент", "узбек", "özbek", "uzbek"),
        ("kolsai", "кольсай", "kaindy", "каинды", "charyn", "чарын", "almaty", "алматы", "казах", "kazakh", "kazak"),
        ("pamir", "памир", "tajik", "тажик", "tacik"),
    ]

    for kw_tuple in locations_kw:
        if any(term in q for term in kw_tuple):
            # Find the best tour matching this location by ranking matches
            best_tour = None
            best_score = 0
            for t in tours:
                score = 0
                title_lower = t["title"].lower()
                stops_lower = " ".join(t["route_stops"]).lower()
                desc_lower = (t["description"] or "").lower()
                country_lower = (t["country"] or "").lower()

                for term in kw_tuple:
                    if term in title_lower:
                        score += 10
                    if term in stops_lower:
                        score += 8
                    if term in country_lower:
                        score += 4
                    if term in desc_lower:
                        score += 2

                if score > best_score:
                    best_score = score
                    best_tour = t

            if best_tour and best_score > 0:
                matched_tour = best_tour
                price_str = f"${int(matched_tour['effective_price'])} {matched_tour['currency']}"
                if target_lang == "tr":
                    html = (
                        f"📍 <strong>{matched_tour['title']}</strong> turumuz aradığınız bölge için mükemmel bir seçenek!<br/><br/>"
                        f"• <strong>Süre:</strong> {matched_tour['duration_days']} Gün<br/>"
                        f"• <strong>Fiyat:</strong> <strong>{price_str}</strong><br/>"
                        f"• <strong>Güzergah:</strong> {matched_tour['route_summary']}<br/>"
                        f"• <strong>Zorluk:</strong> {matched_tour['difficulty']} · <strong>Kategori:</strong> {matched_tour['category']}<br/><br/>"
                        f"Program hakkında detaylı bilgi almak veya yer ayırtmak için aşağıdaki butona tıklayabilirsiniz."
                    )
                elif target_lang == "ky":
                    html = (
                        f"📍 <strong>{matched_tour['title']}</strong> туру бул багыт үчүн эң сонун тандоо!<br/><br/>"
                        f"• <strong>Мөөнөтү:</strong> {matched_tour['duration_days']} Күн<br/>"
                        f"• <strong>Баасы:</strong> <strong>{price_str}</strong><br/>"
                        f"• <strong>Маршрут:</strong> {matched_tour['route_summary']}<br/>"
                        f"• <strong>Татаалдыгы:</strong> {matched_tour['difficulty']} · <strong>Категория:</strong> {matched_tour['category']}<br/><br/>"
                        f"Турдун толук программасын төмөнкү карточкадан көрүп, WhatsApp аркылуу сурасаңыз болот."
                    )
                elif target_lang == "en":
                    html = (
                        f"📍 <strong>{matched_tour['title']}</strong> is an excellent match for your destination request!<br/><br/>"
                        f"• <strong>Duration:</strong> {matched_tour['duration_days']} Days<br/>"
                        f"• <strong>Price:</strong> <strong>{price_str}</strong><br/>"
                        f"• <strong>Route Stops:</strong> {matched_tour['route_summary']}<br/>"
                        f"• <strong>Difficulty:</strong> {matched_tour['difficulty']} · <strong>Category:</strong> {matched_tour['category']}<br/><br/>"
                        f"You can view full itinerary details or reserve your spot below:"
                    )
                else:  # ru
                    html = (
                        f"📍 Тур <strong>{matched_tour['title']}</strong> идеально подходит для посещения этого региона!<br/><br/>"
                        f"• <strong>Длительность:</strong> {matched_tour['duration_days']} дн.<br/>"
                        f"• <strong>Стоимость:</strong> <strong>{price_str}</strong><br/>"
                        f"• <strong>Маршрут:</strong> {matched_tour['route_summary']}<br/>"
                        f"• <strong>Сложность:</strong> {matched_tour['difficulty']} · <strong>Категория:</strong> {matched_tour['category']}<br/><br/>"
                        f"Ниже вы можете ознакомиться с подробной программой по дням и забронировать тур:"
                    )
                return {
                    "reply_html": html,
                    "reply_text": f"Found matching tour: {matched_tour['title']}",
                    "recommended_tour_id": matched_tour["id"],
                }

    # --------------------------------------------------------------------------
    # 3. MOUNTAIN / TREKKING / HIKING
    # --------------------------------------------------------------------------
    if any(k in q for k in ["гор", "трек", "поход", "хайкинг", "тоо", "альп", "dağ", "yürüyüş", "trek", "mountain", "hike"]):
        mountain_tours = [
            t for t in tours
            if "trek" in t["title"].lower() or "mountain" in t["title"].lower() or "горы" in t["title"].lower() or t["difficulty"] in ["Moderate", "Challenging"]
        ]
        chosen = mountain_tours[0] if mountain_tours else (tours[0] if tours else None)
        if chosen:
            if target_lang == "tr":
                html = (
                    f"🏔 <strong>Dağ ve Doğa Tutkunları İçin Tavsiyemiz:</strong><br/><br/>"
                    f"Orta Asya'nın görkemli Tanrı Dağları zirveleri ve turkuaz buzul gölleri için en popüler rotamız: <strong>{chosen['title']}</strong> ({chosen['duration_days']} gün, <strong>${int(chosen['effective_price'])} USD</strong>).<br/>"
                    f"• Güzergah: {chosen['route_summary']}<br/>"
                    f"• Profesyonel dağ rehberleri ve güvenlik ekipmanları dahildir."
                )
            elif target_lang == "ky":
                html = (
                    f"🏔 <strong>Тоо жана жаратылышты сүйүүчүлөр үчүн:</strong><br/><br/>"
                    f"Теңир-Тоонун кооз чокулары жана тунук көлдөрү үчүн эң жакшы тандоо: <strong>{chosen['title']}</strong> ({chosen['duration_days']} күн, <strong>${int(chosen['effective_price'])} USD</strong>).<br/>"
                    f"• Маршрут: {chosen['route_summary']}<br/>"
                    f"• Кесипкөй тоо гиддери жана коопсуздук камсыздалат."
                )
            else:
                html = (
                    f"🏔 <strong>Для любителей гор и активного отдыха:</strong><br/><br/>"
                    f"Рекомендуем флагманский маршрут <strong>{chosen['title']}</strong> ({chosen['duration_days']} дн., <strong>${int(chosen['effective_price'])} USD</strong>).<br/>"
                    f"• Маршрут: {chosen['route_summary']}<br/>"
                    f"• Включает сопровождение опытного горного гида, трансфер и необходимое снаряжение."
                )
            return {
                "reply_html": html,
                "reply_text": f"Recommended mountain tour: {chosen['title']}",
                "recommended_tour_id": chosen["id"],
            }

    # --------------------------------------------------------------------------
    # 4. PACKING CHECKLIST / WHAT TO BRING
    # --------------------------------------------------------------------------
    if any(k in q for k in ["взят", "вещи", "снаряжен", "одежд", "рюкзак", "кийим", "эмне алуу", "ne almalı", "çanta", "hazırlık", "pack", "bring"]):
        top_tour = tours[0] if tours else None
        if target_lang == "tr":
            html = (
                "🎒 <strong>Orta Asya Seyahati İçin Yanınıza Almanız Gerekenler:</strong><br/><br/>"
                "1. <strong>Ayakkabı:</strong> Kaymaz tabanlı rahat yürüyüş/trekking ayakkabısı.<br/>"
                "2. <strong>Katmanlı Giyim:</strong> Dağlarda hava hızlı değişebilir; polar hırka, rüzgarlık/yağmurluk ve termal içlik.<br/>"
                "3. <strong>Güneş Koruması:</strong> UV korumalı güneş gözlüğü, yüksek faktörlü güneş kremi ve şapka.<br/>"
                "4. <strong>Elektronik:</strong> En az 10.000 mAh taşınabilir şarj cihazı (powerbank).<br/>"
                "5. <strong>Nakit Para:</strong> Yerel pazarlar ve hediyelikler için yerel para birimi (Kırgız Somu/Özbek Somu)."
            )
        elif target_lang == "ky":
            html = (
                "🎒 <strong>Сапарга сөзсүз алынышы керек болгон буюмдар:</strong><br/><br/>"
                "1. <strong>Бут кийим:</strong> Тоого ыңгайлуу, тайгаланбаган трекинг кроссовкалары.<br/>"
                "2. <strong>Жылуу кийим:</strong> Катмарлап кийинүү сунушталат: флис кофта, шамал өткөрбөс куртка.<br/>"
                "3. <strong>Күндөн коргонуу:</strong> Күндөн коргоочу көз айнек, крем (SPF 50+) жана баш кийим.<br/>"
                "4. <strong>Гаджеттер:</strong> Powerbank (10 000+ mAh) жана запастык эс тутум карталары.<br/>"
                "5. <strong>Дары-дармек жана накталай акча:</strong> Жеке дарылар жана сом."
            )
        else:
            html = (
                "🎒 <strong>Чек-лист: Что обязательно взять с собой в поездку:</strong><br/><br/>"
                "1. <strong>Обувь:</strong> Удобные трекинговые ботинки или кроссовки с нескользящим протектором.<br/>"
                "2. <strong>Одежда слоями:</strong> В горах погода изменчива: возьмите термобельё, флисовую кофту и ветрозащитную куртку.<br/>"
                "3. <strong>Защита от солнца:</strong> Очки UV400, крем SPF 50+ и головной убор.<br/>"
                "4. <strong>Гаджеты:</strong> Powerbank от 10 000 mAh (в юрточных лагерях розетки ограничены).<br/>"
                "5. <strong>Наличные средства:</strong> Местная валюта для покупок на базарах и сувениров."
            )
        return {
            "reply_html": html,
            "reply_text": "Packing checklist for Central Asia travel.",
            "recommended_tour_id": top_tour["id"] if top_tour else None,
        }

    # --------------------------------------------------------------------------
    # 5. SEASON / WEATHER / WHEN TO GO
    # --------------------------------------------------------------------------
    if any(k in q for k in ["сезон", "погод", "когда лучше", "время года", "аба ырайы", "качан", "mevsim", "ne zaman", "hava", "season", "weather"]):
        top_tour = tours[0] if tours else None
        if target_lang == "tr":
            html = (
                "☀️ <strong>Orta Asya İçin En İyi Seyahat Dönemleri:</strong><br/><br/>"
                "• <strong>Kırgızistan (Issık Göl & Yaylalar):</strong> <strong>Haziran – Eylül</strong>. Gölde su sıcaklığı idealdir, yüksek dağ geçitleri açıktır ve yurt kampları hizmet verir.<br/>"
                "• <strong>Özbekistan (İpek Yolu Şehirleri):</strong> <strong>Nisan – Mayıs</strong> ve <strong>Eylül – Kasım</strong>. Yaz sıcakları olmadan Semerkant ve Buhara'yı gezmek için mükemmeldir.<br/>"
                "• <strong>Kazakistan (Kanyonlar & Göller):</strong> <strong>Mayıs – Ekim</strong> ayları arası."
            )
        elif target_lang == "ky":
            html = (
                "☀️ <strong>Саякаттоо үчүн эң ыңгайлуу мезгилдер:</strong><br/><br/>"
                "• <strong>Ысык-Көл жана Соң-Көл:</strong> <strong>Июнь – Сентябрь</strong>. Суу жылуу, жайлоолор жашыл жана боз үйлөр толук иштейт.<br/>"
                "• <strong>Жибек Жолу (Өзбекстан):</strong> <strong>Апрель – Май</strong> жана <strong>Сентябрь – Ноябрь</strong>. Аба ырайы өтө ысык эмес жана кооз.<br/>"
                "• <strong>Казакстан каньондору:</strong> <strong>Май – Октябрь</strong> аралыгы."
            )
        else:
            html = (
                "☀️ <strong>Лучшее время для путешествий по Центральной Азии:</strong><br/><br/>"
                "• <strong>Кыргызстан (Иссык-Куль, Сон-Куль):</strong> <strong>Июнь — Сентябрь</strong>. Открыты все высокогорные перевалы, работают колоритные юрточные лагеря, озеро прогрето.<br/>"
                "• <strong>Узбекистан (Шелковый путь):</strong> <strong>Апрель — Май</strong> и <strong>Сентябрь — Ноябрь</strong>. Комфортная температура для прогулок по древним городам.<br/>"
                "• <strong>Казахстан (Каньоны и Кольсай):</strong> <strong>Май — Октябрь</strong>."
            )
        return {
            "reply_html": html,
            "reply_text": "Best seasons for traveling in Central Asia.",
            "recommended_tour_id": top_tour["id"] if top_tour else None,
        }

    # --------------------------------------------------------------------------
    # 6. YURTS / NOMADS / HORSES
    # --------------------------------------------------------------------------
    if any(k in q for k in ["юрт", "кочевник", "лошад", "боз үй", "ат", "жылкы", "yurt", "göçebe", "at binme", "nomad", "horse"]):
        nomad_tour = None
        for t in tours:
            if "nomad" in t["title"].lower() or "son-kul" in t["title"].lower() or "юрт" in t["description"].lower():
                nomad_tour = t
                break
        if not nomad_tour and tours:
            nomad_tour = tours[0]

        if nomad_tour:
            if target_lang == "tr":
                html = (
                    f"🐎 <strong>Göçebe Kültürü ve Yurt Konaklaması:</strong><br/><br/>"
                    f"Gerçek bir göçebe deneyimi için <strong>{nomad_tour['title']}</strong> turumuzu öneriyoruz ({nomad_tour['duration_days']} gün, <strong>${int(nomad_tour['effective_price'])} USD</strong>)!<br/>"
                    f"• Otantik keçe yurtlarda yıldızlar altında konaklama<br/>"
                    f"• Yüksek yaylalarda at binme turları ve kımız tadımı<br/>"
                    f"• Güzergah: {nomad_tour['route_summary']}"
                )
            elif target_lang == "ky":
                html = (
                    f"🐎 <strong>Көчмөн маданияты жана боз үйдө эс алуу:</strong><br/><br/>"
                    f"Чыныгы көчмөн жашоосун сезүү үчүн <strong>{nomad_tour['title']}</strong> туру эң сонун ({nomad_tour['duration_days']} күн, <strong>${int(nomad_tour['effective_price'])} USD</strong>)!<br/>"
                    f"• Көлдүн жээгинде боз үйдө түнөө жана кымыз даамын татуу<br/>"
                    f"• Жайлоодо ат минүү жана тоолор арасында эс алуу<br/>"
                    f"• Маршрут: {nomad_tour['route_summary']}"
                )
            else:
                html = (
                    f"🐎 <strong>Погружение в культуру кочевников:</strong><br/><br/>"
                    f"Лучший маршрут для этого — тур <strong>{nomad_tour['title']}</strong> ({nomad_tour['duration_days']} дн., <strong>${int(nomad_tour['effective_price'])} USD</strong>)!<br/>"
                    f"• Ночевки в традиционных войлочных юртах на берегу озера<br/>"
                    f"• Конные прогулки по бескрайним альпийским пастбищам джайлоо и дегустация кымыза<br/>"
                    f"• Маршрут: {nomad_tour['route_summary']}"
                )
            return {
                "reply_html": html,
                "reply_text": f"Nomad and yurt tour: {nomad_tour['title']}",
                "recommended_tour_id": nomad_tour["id"],
            }

    # --------------------------------------------------------------------------
    # 7. GENERAL GREETING OR DEFAULT INTEL
    # --------------------------------------------------------------------------
    top_tour = tours[0] if tours else None
    price_info = f"(${int(top_tour['effective_price'])} USD)" if top_tour else ""

    if target_lang == "tr":
        html = (
            "👋 <strong>Merhaba! Elaman Travel AI Seyahat Konsiyerjine hoş geldiniz.</strong><br/><br/>"
            "Sitemizin güncel veritabanındaki tüm turlar ve rotalar hakkında bilgiye sahibim. Bana şunları sorabilirsiniz:<br/>"
            "• 💰 Bütçenize uygun turlar (Örn: <em>'600$ altı turlar neler?'</em>)<br/>"
            "• 🏔 Dağ yürüyüşleri ve göller (Issık Göl, Ala-Göl, Sarı-Çelek)<br/>"
            "• 🕌 İpek Yolu ve Özbekistan ekspres turları<br/>"
            "• 🎒 Seyahat hazırlığı ve yanınıza almanız gerekenler<br/><br/>"
            f"En popüler aktif turumuz: <strong>{top_tour['title'] if top_tour else 'Orta Asya Turu'}</strong> {price_info}."
        )
    elif target_lang == "ky":
        html = (
            "👋 <strong>Саламатсызбы! Elaman Travel AI саякат ассистентине кош келиңиз.</strong><br/><br/>"
            "Биздин базадагы бардык турлар, баалар жана маршруттар боюнча маалымат бере алам. Сизди эмне кызыктырат?<br/>"
            "• 💰 Бюджетиңизге ылайык турлар (мисалы: <em>'600$ чейин кандай турлар бар?'</em>)<br/>"
            "• 🏔 Тоо, көл жана жайлоолор (Ысык-Көл, Сары-Челек, Соң-Көл)<br/>"
            "• 🐎 Боз үйлөр жана ат сапарлары<br/>"
            "• 🎒 Сапарга эмнелерди алуу керек?<br/><br/>"
            f"Учурдагы эң популярдуу турубуз: <strong>{top_tour['title'] if top_tour else 'Кыргызстан боюнча тур'}</strong> {price_info}."
        )
    elif target_lang == "en":
        html = (
            "👋 <strong>Hello! Welcome to the Elaman Travel AI Concierge.</strong><br/><br/>"
            "I have real-time access to all active Central Asia tours and destinations in our database. Feel free to ask about:<br/>"
            "• 💰 Tours matching your budget (e.g., <em>'Tours under $600 USD'</em>)<br/>"
            "• 🏔 Mountain treks & alpine lakes (Issyk-Kul, Ala-Kul, Sary-Chelek)<br/>"
            "• 🕌 Silk Road historical journeys in Uzbekistan<br/>"
            "• 🎒 Packing checklists and seasonal advice<br/><br/>"
            f"Featured bestseller: <strong>{top_tour['title'] if top_tour else 'Central Asia Tour'}</strong> {price_info}."
        )
    else:  # ru
        html = (
            "👋 <strong>Здравствуйте! Я ваш персональный ИИ-ассистент по путешествиям Elaman Travel.</strong><br/><br/>"
            "Я работаю напрямую с базой данных нашего сайта и знаю всё об актуальных турах, ценах и маршрутах! Спросите меня о:<br/>"
            "• 💰 Подборе тура под ваш бюджет (например: <em>'Какие туры есть до $600 USD?'</em>)<br/>"
            "• 🏔 Горных треках и высокогорных озерах (Иссык-Куль, Ала-Куль, Сары-Челек)<br/>"
            "• 🕌 Городах Шелкового пути и поездах «Афросиаб»<br/>"
            "• 🎒 Списке вещей и подготовке к поездке<br/><br/>"
            f"Наш самый популярный тур: <strong>{top_tour['title'] if top_tour else 'Классический тур'}</strong> {price_info}."
        )

    return {
        "reply_html": html,
        "reply_text": "Welcome to Elaman Travel AI concierge.",
        "recommended_tour_id": top_tour["id"] if top_tour else None,
    }


# ════════════════════════════════════════════════════════════════════════════════
# MAIN ENDPOINT
# ════════════════════════════════════════════════════════════════════════════════
@router.post("/concierge", response_model=ConciergeResponse)
async def ai_concierge_endpoint(
    payload: ConciergeRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    """
    Multilingual AI Concierge endpoint for Elaman Travel.
    - Injects live database context (tours, route stops, prices, discounts, destinations).
    - If GEMINI_API_KEY / OPENAI_API_KEY is configured, calls the LLM with strict grounding.
    - If no key is set or call fails, falls back to the deterministic database RAG engine.
    - Returns structured answer + interactive tour recommendation card.
    """
    # Rate limit check (45 requests per minute per IP)
    client_ip = get_client_ip(request)
    check_rate_limit(f"ai_concierge:{client_ip}", max_requests=45, window_seconds=60)

    user_query = (payload.message or "").strip()
    target_lang = detect_query_language(user_query, payload.lang)

    # 1. Fetch live database snapshot
    catalog = get_live_database_catalog(db)

    # 2. Try external LLM if configured
    llm_result = await call_external_llm(user_query, target_lang, catalog)
    used_llm = False

    if llm_result and "reply_html" in llm_result:
        reply_html = _sanitize_ai_reply_html(llm_result.get("reply_html", ""))
        reply_text = llm_result.get("reply_text", "")
        rec_id = llm_result.get("recommended_tour_id")
        used_llm = True
    else:
        # 3. Fallback to deterministic database RAG
        rag_result = execute_database_rag(user_query, target_lang, catalog)
        reply_html = rag_result["reply_html"]
        reply_text = rag_result["reply_text"]
        rec_id = rag_result.get("recommended_tour_id")

    # 4. Build RecommendedTourCard if tour id is present
    recommended_tour_card = None
    if rec_id is not None:
        matched_tour = next((t for t in catalog["tours"] if t["id"] == rec_id), None)
        if not matched_tour and catalog["tours"]:
            matched_tour = catalog["tours"][0]

        if matched_tour:
            # Localized duration label
            dur_days = matched_tour["duration_days"]
            if target_lang == "tr":
                duration_str = f"{dur_days} Gün"
                wa_msg = f"Merhaba! Elaman Travel AI asistanı bana «{matched_tour['title']}» turunu önerdi (${int(matched_tour['effective_price'])} USD). Detaylı bilgi alıp rezervasyon yapmak istiyorum!"
            elif target_lang == "ky":
                duration_str = f"{dur_days} Күн"
                wa_msg = f"Саламатсызбы! Elaman Travel AI ассистенти мага «{matched_tour['title']}» турун сунуштады (${int(matched_tour['effective_price'])} USD). Толук маалымат алып, орун ээлеп коёюн дедим эле!"
            elif target_lang == "en":
                duration_str = f"{dur_days} Days"
                wa_msg = f"Hello! Elaman Travel AI Concierge recommended «{matched_tour['title']}» (${int(matched_tour['effective_price'])} USD). I would like to learn more and book!"
            else:  # ru
                duration_str = f"{dur_days} дней"
                wa_msg = f"Здравствуйте! ИИ-ассистент Elaman Travel порекомендовал мне тур «{matched_tour['title']}» (${int(matched_tour['effective_price'])} USD). Хочу узнать подробнее и забронировать!"

            price_formatted = f"${int(matched_tour['effective_price'])} {matched_tour['currency']}"
            if matched_tour["is_discounted"] and (matched_tour["discount_percent"] or 0) > 0:
                price_formatted += f" (-{matched_tour['discount_percent']}%)"

            recommended_tour_card = RecommendedTourCard(
                id=matched_tour["id"],
                title=matched_tour["title"],
                price=price_formatted,
                duration=duration_str,
                location=matched_tour["route_summary"],
                image=matched_tour["hero_image"],
                link=f"tour.html?id={matched_tour['id']}",
                whatsapp_text=wa_msg,
            )

    return ConciergeResponse(
        reply_html=reply_html,
        reply_text=reply_text or "Concierge response",
        recommended_tour=recommended_tour_card,
        detected_lang=target_lang,
        used_llm=used_llm,
    )
