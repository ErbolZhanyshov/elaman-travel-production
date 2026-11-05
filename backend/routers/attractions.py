from __future__ import annotations

import json
import re
import unicodedata
from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import Any, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models.attraction import Attraction
from schemas.attraction import (
    AttractionAutoTranslateRequest,
    AttractionAutoTranslateResponse,
    AttractionCreate,
    AttractionItem,
    AttractionListResponse,
    AttractionUpdate,
)
from security import require_admin
from routers.translations import (
    apply_glossary_fixes,
    google_translate_single,
    offline_glossary_translate,
)

router = APIRouter(prefix="/attractions", tags=["Attractions"])


def slugify(text: str) -> str:
    """Generate a clean URL-friendly slug from text."""
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    text = re.sub(r"[^\w\s-]", "", text.lower()).strip()
    return re.sub(r"[-\s]+", "-", text) or "attraction"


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


def serialize_attraction(item: Attraction, lang: Optional[str] = None) -> AttractionItem:
    translations = parse_json_safely(item.translations, {})
    highlights = parse_json_safely(item.highlights, [])
    images = parse_json_safely(item.images, [])

    # Localize fields if lang requested
    title = item.title
    category = item.category
    location = item.location
    distance = item.distance
    best_season = item.best_season
    short_desc = item.short_desc
    full_desc = item.full_desc
    local_highlights = list(highlights)

    if lang:
        lang_key = lang.strip().lower()
        lang_trans = translations.get(lang_key)
        if isinstance(lang_trans, dict):
            if lang_trans.get("title"):
                title = str(lang_trans["title"])
            if lang_trans.get("category"):
                category = str(lang_trans["category"])
            if lang_trans.get("location"):
                location = str(lang_trans["location"])
            if lang_trans.get("distance"):
                distance = str(lang_trans["distance"])
            if lang_trans.get("best_season"):
                best_season = str(lang_trans["best_season"])
            if lang_trans.get("short_desc"):
                short_desc = str(lang_trans["short_desc"])
            if lang_trans.get("full_desc"):
                full_desc = str(lang_trans["full_desc"])
            if isinstance(lang_trans.get("highlights"), list) and lang_trans["highlights"]:
                local_highlights = [str(h) for h in lang_trans["highlights"] if str(h).strip()]

    return AttractionItem(
        id=item.id,
        slug=item.slug,
        title=title,
        country=item.country,
        country_badge=item.country_badge,
        category=category,
        type=item.type,
        location=location,
        elevation=item.elevation,
        distance=distance,
        best_season=best_season,
        tour_badge=item.tour_badge,
        short_desc=short_desc,
        full_desc=full_desc,
        highlights=local_highlights,
        images=images,
        tour_link=item.tour_link,
        whatsapp_text=item.whatsapp_text,
        translations=translations,
        is_active=item.is_active,
        sort_order=item.sort_order,
        created_at=item.created_at,
        updated_at=item.updated_at,
    )


@router.post("/auto-translate", response_model=AttractionAutoTranslateResponse)
def auto_translate_attraction(
    payload: AttractionAutoTranslateRequest,
    admin: str = Depends(require_admin),
):
    """
    Translates attraction details from source_lang (default 'ky', or 'ru', 'en', 'tr')
    to all other 3 languages fast and concurrently with ThreadPoolExecutor.
    """
    src = (payload.source_lang or "ky").strip().lower()
    if src not in ["ky", "en", "ru", "tr"]:
        src = "ky"

    # Base dictionary for source language
    src_trans = {
        "title": payload.title.strip(),
        "category": (payload.category or "").strip(),
        "location": (payload.location or "").strip(),
        "elevation": (payload.elevation or "").strip(),
        "distance": (payload.distance or "").strip(),
        "best_season": (payload.best_season or "").strip(),
        "short_desc": (payload.short_desc or "").strip(),
        "full_desc": (payload.full_desc or "").strip(),
        "highlights": [str(h).strip() for h in (payload.highlights or []) if str(h).strip()],
    }

    out: dict[str, Any] = {src: src_trans}
    all_target_langs = [l for l in ["ky", "en", "ru", "tr"] if l != src]

    # Collect unique strings to translate
    unique_texts: set[str] = set()
    for field in ["title", "category", "location", "elevation", "distance", "best_season", "short_desc", "full_desc"]:
        val = src_trans.get(field, "")
        if val and not (val.startswith("@") or val.startswith("+") or "http" in val):
            unique_texts.add(val)
    for h in src_trans["highlights"]:
        if h and not (h.startswith("@") or h.startswith("+") or "http" in h):
            unique_texts.add(h)

    # Concurrently execute translations
    tasks: list[tuple[str, str]] = []
    for text in unique_texts:
        for tl in all_target_langs:
            tasks.append((text, tl))

    cache: dict[tuple[str, str], str] = {}

    def _worker(task: tuple[str, str]) -> tuple[tuple[str, str], str]:
        t_text, t_target = task
        try:
            translated = google_translate_single(t_text, target_lang=t_target, source_lang="auto")
            if not translated:
                translated = offline_glossary_translate(t_text, target_lang=t_target, source_lang=src)
            if translated:
                translated = apply_glossary_fixes(translated, t_target, t_text)
            return (task, translated or t_text)
        except Exception:
            return (task, t_text)

    if tasks:
        with ThreadPoolExecutor(max_workers=min(10, len(tasks))) as executor:
            futs = {executor.submit(_worker, t): t for t in tasks}
            for fut in as_completed(futs):
                try:
                    k, v = fut.result()
                    cache[k] = v
                except Exception:
                    pass

    for tl in all_target_langs:
        trans_dict: dict[str, Any] = {}
        for field in ["title", "category", "location", "elevation", "distance", "best_season", "short_desc", "full_desc"]:
            text_val = src_trans.get(field, "")
            if not text_val:
                trans_dict[field] = ""
            else:
                trans_dict[field] = cache.get((text_val, tl), text_val)

        translated_highlights = []
        for h in src_trans["highlights"]:
            if not h:
                continue
            translated_highlights.append(cache.get((h, tl), h))

        trans_dict["highlights"] = translated_highlights
        out[tl] = trans_dict

    return AttractionAutoTranslateResponse(translations=out)


@router.get("/", response_model=AttractionListResponse)
def list_attractions(
    country: Optional[str] = Query(None),
    type: Optional[str] = Query(None),
    lang: Optional[str] = Query(None),
    include_inactive: bool = Query(False),
    db: Session = Depends(get_db),
):
    query = select(Attraction)
    if not include_inactive:
        query = query.where(Attraction.is_active == True)  # noqa: E712
    if country and country.strip().lower() != "all":
        query = query.where(Attraction.country.ilike(country.strip()))
    if type and type.strip().lower() != "all":
        query = query.where(Attraction.type.ilike(type.strip()))

    query = query.order_by(Attraction.sort_order.asc(), Attraction.id.asc())
    records = db.execute(query).scalars().all()

    items = [serialize_attraction(rec, lang=lang) for rec in records]
    return AttractionListResponse(items=items, total=len(items))


@router.get("/{id_or_slug}", response_model=AttractionItem)
def get_attraction(
    id_or_slug: str,
    lang: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    if id_or_slug.isdigit():
        item = db.get(Attraction, int(id_or_slug))
    else:
        query = select(Attraction).where(Attraction.slug == id_or_slug.strip().lower())
        item = db.execute(query).scalars().first()

    if not item:
        raise HTTPException(status_code=404, detail="Attraction not found")

    return serialize_attraction(item, lang=lang)


@router.post("/", response_model=AttractionItem)
def create_attraction(
    payload: AttractionCreate,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    # Ensure unique slug
    base_slug = payload.slug.strip().lower() if payload.slug else slugify(payload.title)
    final_slug = base_slug
    counter = 1
    while db.execute(select(Attraction).where(Attraction.slug == final_slug)).scalars().first():
        final_slug = f"{base_slug}-{counter}"
        counter += 1

    country_badge = payload.country_badge
    if not country_badge:
        country_badge = f"📍 {payload.country}"

    record = Attraction(
        slug=final_slug,
        title=payload.title.strip(),
        country=payload.country.strip(),
        country_badge=country_badge.strip(),
        category=payload.category.strip(),
        type=payload.type.strip().lower(),
        location=payload.location.strip(),
        elevation=payload.elevation.strip(),
        distance=payload.distance.strip(),
        best_season=payload.best_season.strip(),
        tour_badge=payload.tour_badge.strip(),
        short_desc=payload.short_desc.strip(),
        full_desc=payload.full_desc.strip(),
        highlights=json.dumps(payload.highlights, ensure_ascii=False),
        images=json.dumps(payload.images, ensure_ascii=False),
        tour_link=payload.tour_link.strip(),
        whatsapp_text=payload.whatsapp_text.strip(),
        translations=json.dumps(payload.translations, ensure_ascii=False),
        is_active=payload.is_active,
        sort_order=payload.sort_order,
    )

    db.add(record)
    db.commit()
    db.refresh(record)
    return serialize_attraction(record)


@router.put("/{id}", response_model=AttractionItem)
def update_attraction(
    id: int,
    payload: AttractionUpdate,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    item = db.get(Attraction, id)
    if not item:
        raise HTTPException(status_code=404, detail="Attraction not found")

    data = payload.dict(exclude_unset=True)

    if "slug" in data and data["slug"]:
        new_slug = slugify(data["slug"])
        existing = db.execute(
            select(Attraction).where(Attraction.slug == new_slug, Attraction.id != id)
        ).scalars().first()
        if existing:
            raise HTTPException(status_code=400, detail="Бул slug эчак колдонулган")
        item.slug = new_slug

    if "title" in data and data["title"] is not None:
        item.title = data["title"].strip()
    if "country" in data and data["country"] is not None:
        item.country = data["country"].strip()
    if "country_badge" in data and data["country_badge"] is not None:
        item.country_badge = data["country_badge"].strip()
    if "category" in data and data["category"] is not None:
        item.category = data["category"].strip()
    if "type" in data and data["type"] is not None:
        item.type = data["type"].strip().lower()
    if "location" in data and data["location"] is not None:
        item.location = data["location"].strip()
    if "elevation" in data and data["elevation"] is not None:
        item.elevation = data["elevation"].strip()
    if "distance" in data and data["distance"] is not None:
        item.distance = data["distance"].strip()
    if "best_season" in data and data["best_season"] is not None:
        item.best_season = data["best_season"].strip()
    if "tour_badge" in data and data["tour_badge"] is not None:
        item.tour_badge = data["tour_badge"].strip()
    if "short_desc" in data and data["short_desc"] is not None:
        item.short_desc = data["short_desc"].strip()
    if "full_desc" in data and data["full_desc"] is not None:
        item.full_desc = data["full_desc"].strip()
    if "highlights" in data and data["highlights"] is not None:
        item.highlights = json.dumps(data["highlights"], ensure_ascii=False)
    if "images" in data and data["images"] is not None:
        item.images = json.dumps(data["images"], ensure_ascii=False)
    if "tour_link" in data and data["tour_link"] is not None:
        item.tour_link = data["tour_link"].strip()
    if "whatsapp_text" in data and data["whatsapp_text"] is not None:
        item.whatsapp_text = data["whatsapp_text"].strip()
    if "translations" in data and data["translations"] is not None:
        item.translations = json.dumps(data["translations"], ensure_ascii=False)
    if "is_active" in data and data["is_active"] is not None:
        item.is_active = data["is_active"]
    if "sort_order" in data and data["sort_order"] is not None:
        item.sort_order = data["sort_order"]

    db.commit()
    db.refresh(item)
    return serialize_attraction(item)


@router.delete("/{id}")
def delete_attraction(
    id: int,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    item = db.get(Attraction, id)
    if not item:
        raise HTTPException(status_code=404, detail="Attraction not found")

    db.delete(item)
    db.commit()
    return {"message": "Ийгиликтүү өчүрүлдү", "id": id}

