from __future__ import annotations

import json
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models.faq import FAQ
from schemas.faq import (
    FAQCreate,
    FAQItem,
    FAQListResponse,
    FAQTranslateRequest,
    FAQTranslateResponse,
    FAQTranslationInput,
    FAQUpdate,
)
from security import require_admin
from routers.translations import (
    apply_glossary_fixes,
    detect_source_lang,
    google_translate_single,
    offline_glossary_translate,
)

router = APIRouter(prefix="/faqs", tags=["FAQs"])

SECTION_ALIASES = {
    "home": "home",
    "homepage": "home",
    "main": "home",
    "tour_detail": "tour_detail",
    "tour-details": "tour_detail",
    "tour details": "tour_detail",
    "tour": "tour_detail",
    "general": "general",
    "default": "general",
}


def normalize_sections(value: list[str] | str | None) -> list[str]:
    items: list[str] = []
    raw = value if isinstance(value, list) else ([value] if value else [])
    for part in raw:
        if not part:
            continue
        text = str(part).strip().lower()
        if not text:
            continue
        key = SECTION_ALIASES.get(text, text)
        if key not in items:
            items.append(key)
    return items


def serialize_faq(item: FAQ) -> FAQItem:
    translations: dict[str, Any] = {}
    if item.translations:
        try:
            parsed = json.loads(item.translations)
            if isinstance(parsed, dict):
                translations = parsed
        except Exception:
            translations = {}

    # Ensure canonical structure for all 4 languages if possible
    # For legacy records:
    # If translations['ky'] is not present, use item.question/answer
    if "ky" not in translations and item.question:
        translations["ky"] = {"question": item.question, "answer": item.answer}
    if "en" not in translations and item.question:
        translations["en"] = {"question": item.question, "answer": item.answer}

    target_sections = []
    try:
        parsed_sec = json.loads(item.target_sections or "[]")
        if isinstance(parsed_sec, list):
            target_sections = [str(x) for x in parsed_sec]
    except Exception:
        target_sections = []

    return FAQItem(
        id=item.id,
        section=item.section or "general",
        target_sections=target_sections,
        question=item.question or "",
        answer=item.answer or "",
        translations=translations,
        is_active=item.is_active,
        sort_order=item.sort_order,
    )


def get_localized_translation(item: FAQ, lang: str | None) -> dict[str, str]:
    lang_key = (lang or "en").strip().lower()
    translations: dict[str, Any] = {}
    if item.translations:
        try:
            parsed = json.loads(item.translations)
            if isinstance(parsed, dict):
                translations = parsed
        except Exception:
            translations = {}

    # 1. Exact match in translations dictionary
    normalized = translations.get(lang_key)
    if isinstance(normalized, dict):
        q = (normalized.get("question") or "").strip()
        a = (normalized.get("answer") or "").strip()
        if q and a:
            return {"question": q, "answer": a}

    # 2. If requested lang is "ky"
    if lang_key == "ky":
        ky_trans = translations.get("ky")
        if isinstance(ky_trans, dict) and ky_trans.get("question"):
            return {
                "question": str(ky_trans.get("question")),
                "answer": str(ky_trans.get("answer") or item.answer),
            }
        return {"question": item.question, "answer": item.answer}

    # 3. If requested lang is "en"
    if lang_key == "en":
        en_trans = translations.get("en")
        if isinstance(en_trans, dict) and en_trans.get("question"):
            return {
                "question": str(en_trans.get("question")),
                "answer": str(en_trans.get("answer") or item.answer),
            }
        return {"question": item.question, "answer": item.answer}

    # 4. Fallback search: en -> ky -> ru -> tr
    for fallback in ("en", "ky", "ru", "tr"):
        fb = translations.get(fallback)
        if isinstance(fb, dict) and fb.get("question") and fb.get("answer"):
            return {"question": str(fb["question"]), "answer": str(fb["answer"])}

    return {"question": item.question, "answer": item.answer}


@router.post("/auto-translate", response_model=FAQTranslateResponse)
def auto_translate_faq(
    payload: FAQTranslateRequest,
    admin: str = Depends(require_admin),
):
    q = (payload.question or "").strip()
    a = (payload.answer or "").strip()

    if not q or not a:
        raise HTTPException(status_code=400, detail="Суроо жана жоопту жазыңыз.")

    valid_src = (payload.source_lang or "").strip().lower()
    combined_sample = f"{q} {a}".lower()
    detected = detect_source_lang(f"{q} {a}")
    has_cyrillic = bool(re.search(r"[а-яёөүң]", combined_sample))
    has_ky_specific = any(ch in combined_sample for ch in ("ө", "ү", "ң"))
    has_tr_specific = any(ch in combined_sample for ch in ("ğ", "ş", "ı", "ç"))

    if has_ky_specific and valid_src != "ky":
        src = "ky"
    elif has_tr_specific and valid_src != "tr":
        src = "tr"
    elif has_cyrillic and valid_src in ("en", "tr"):
        src = detected
    elif not has_cyrillic and valid_src in ("ky", "ru"):
        src = detected
    elif valid_src in ("en", "ru", "ky", "tr"):
        src = valid_src
    else:
        src = detected

    out: dict[str, FAQTranslationInput] = {
        src: FAQTranslationInput(question=q, answer=a)
    }

    target_langs = ["en", "ru", "tr"] if src == "ky" else [l for l in ["ky", "en", "ru", "tr"] if l != src]

    for tl in target_langs:
        # Translate question
        tr_q = google_translate_single(q, target_lang=tl, source_lang="auto")
        if not tr_q:
            tr_q = offline_glossary_translate(q, target_lang=tl, source_lang=src)
        tr_q = apply_glossary_fixes(tr_q or q, tl, q)

        # Translate answer
        tr_a = google_translate_single(a, target_lang=tl, source_lang="auto")
        if not tr_a:
            tr_a = offline_glossary_translate(a, target_lang=tl, source_lang=src)
        tr_a = apply_glossary_fixes(tr_a or a, tl, a)

        out[tl] = FAQTranslationInput(question=tr_q, answer=tr_a)

    return FAQTranslateResponse(translations=out)


@router.get("/", response_model=FAQListResponse)
def list_faqs(
    section: str | None = Query(default=None),
    lang: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    stmt = select(FAQ).where(FAQ.is_active.is_(True)).order_by(FAQ.sort_order.asc(), FAQ.id.asc())
    if section:
        normalized_section = SECTION_ALIASES.get(str(section).strip().lower(), str(section).strip().lower())
        stmt = stmt.where(
            (FAQ.section == normalized_section)
            | (FAQ.section == "general")
            | (FAQ.target_sections.like(f'%"{normalized_section}"%'))
            | (FAQ.target_sections.like('%"general"%'))
            | (FAQ.target_sections == "[]")
            | (FAQ.target_sections.is_(None))
        )
    items = db.scalars(stmt).all()
    serialized = [serialize_faq(item) for item in items]

    if lang:
        response_items = []
        for item in serialized:
            translated = get_localized_translation(
                FAQ(
                    id=item.id,
                    section=item.section,
                    target_sections=json.dumps(item.target_sections),
                    question=item.question,
                    answer=item.answer,
                    translations=json.dumps(item.translations, ensure_ascii=False),
                    is_active=item.is_active,
                    sort_order=item.sort_order,
                ),
                lang,
            )
            response_items.append(
                FAQItem(
                    id=item.id,
                    section=item.section,
                    target_sections=item.target_sections,
                    question=translated["question"],
                    answer=translated["answer"],
                    translations=item.translations,
                    is_active=item.is_active,
                    sort_order=item.sort_order,
                )
            )
        return FAQListResponse(items=response_items)

    return FAQListResponse(items=serialized)


@router.get("/all", response_model=FAQListResponse)
def list_all_faqs(
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    items = db.scalars(select(FAQ).order_by(FAQ.sort_order.asc(), FAQ.id.asc())).all()
    return FAQListResponse(items=[serialize_faq(item) for item in items])


@router.post("/", response_model=FAQItem)
def create_faq(payload: FAQCreate, db: Session = Depends(get_db), admin: str = Depends(require_admin)):
    normalized_sections = normalize_sections(payload.target_sections)

    translations_dict: dict[str, dict[str, str]] = {}
    for key, value in (payload.translations or {}).items():
        if value:
            q_val = (value.question or "").strip()
            a_val = (value.answer or "").strip()
            if q_val or a_val:
                translations_dict[key.lower()] = {
                    "question": q_val,
                    "answer": a_val,
                }

    # If ky not in translations, set from main question & answer
    if "ky" not in translations_dict and payload.question:
        translations_dict["ky"] = {
            "question": payload.question.strip(),
            "answer": payload.answer.strip(),
        }

    faq = FAQ(
        section=SECTION_ALIASES.get(str(payload.section or 'general').strip().lower(), str(payload.section or 'general').strip().lower()),
        target_sections=json.dumps(normalized_sections),
        question=(payload.question or '').strip(),
        answer=(payload.answer or '').strip(),
        translations=json.dumps(translations_dict, ensure_ascii=False),
        is_active=payload.is_active,
        sort_order=payload.sort_order,
    )
    db.add(faq)
    db.commit()
    db.refresh(faq)
    return serialize_faq(faq)


@router.put("/{faq_id}", response_model=FAQItem)
def update_faq(faq_id: int, payload: FAQUpdate, db: Session = Depends(get_db), admin: str = Depends(require_admin)):
    faq = db.get(FAQ, faq_id)
    if not faq:
        raise HTTPException(status_code=404, detail='FAQ bulunamadı')
    faq.section = SECTION_ALIASES.get(str(payload.section or faq.section).strip().lower(), str(payload.section or faq.section).strip().lower())
    faq.target_sections = json.dumps(normalize_sections(payload.target_sections))
    faq.question = (payload.question or faq.question).strip()
    faq.answer = (payload.answer or faq.answer).strip()

    translations_dict: dict[str, dict[str, str]] = {}
    for key, value in (payload.translations or {}).items():
        if value:
            q_val = (value.question or "").strip()
            a_val = (value.answer or "").strip()
            if q_val or a_val:
                translations_dict[key.lower()] = {
                    "question": q_val,
                    "answer": a_val,
                }

    if "ky" not in translations_dict and payload.question:
        translations_dict["ky"] = {
            "question": payload.question.strip(),
            "answer": payload.answer.strip(),
        }

    faq.translations = json.dumps(translations_dict, ensure_ascii=False)
    faq.is_active = payload.is_active
    faq.sort_order = payload.sort_order
    db.commit()
    db.refresh(faq)
    return serialize_faq(faq)


@router.delete("/{faq_id}")
def delete_faq(faq_id: int, db: Session = Depends(get_db), admin: str = Depends(require_admin)):
    faq = db.get(FAQ, faq_id)
    if not faq:
        raise HTTPException(status_code=404, detail='FAQ bulunamadı')
    db.delete(faq)
    db.commit()
    return {"success": True}


@router.post("/{faq_id}/reorder")
def reorder_faqs(faq_id: int, payload: dict, db: Session = Depends(get_db), admin: str = Depends(require_admin)):
    target_order = payload.get('order') or []
    for idx, item_id in enumerate(target_order):
        faq = db.get(FAQ, item_id)
        if faq:
            faq.sort_order = idx
    db.commit()
    return {"success": True}
