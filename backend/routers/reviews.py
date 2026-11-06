from __future__ import annotations

import json
from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models.review import Review
from schemas.review import (
    ReviewAutoTranslateRequest,
    ReviewAutoTranslateResponse,
    ReviewCreate,
    ReviewResponse,
    ReviewUpdate,
)
from security import require_admin
from routers.translations import (
    apply_glossary_fixes,
    google_translate_single,
    offline_glossary_translate,
)

router = APIRouter(prefix="/reviews", tags=["Reviews"])


def parse_translations(val: Any) -> dict[str, Any]:
    if not val:
        return {}
    if isinstance(val, dict):
        return val
    if isinstance(val, str):
        try:
            parsed = json.loads(val)
            if isinstance(parsed, dict):
                return parsed
        except Exception:
            pass
    return {}


def format_review_response(review: Review, lang: Optional[str] = None) -> ReviewResponse:
    trans_map = parse_translations(getattr(review, "translations", None))

    author_name = review.author_name
    country = review.country
    tour_name = review.tour_name or ""
    comment = review.comment

    if lang and isinstance(trans_map, dict):
        target = lang.strip().lower()
        if target == "kg":
            target = "ky"
        if target in trans_map and isinstance(trans_map[target], dict):
            lt = trans_map[target]
            if lt.get("author_name"):
                author_name = str(lt["author_name"])
            if lt.get("country"):
                country = str(lt["country"])
            if lt.get("tour_name"):
                tour_name = str(lt["tour_name"])
            if lt.get("comment"):
                comment = str(lt["comment"])

    return ReviewResponse(
        id=review.id,
        author_name=author_name,
        country=country,
        rating=review.rating,
        comment=comment,
        avatar_url=review.avatar_url,
        tour_name=tour_name or None,
        translations=trans_map,
        is_active=review.is_active,
        created_at=review.created_at,
    )


def ensure_all_review_translations(data_dict: dict[str, Any]) -> dict[str, Any]:
    raw_trans = data_dict.get("translations")
    trans_map = parse_translations(raw_trans)

    needed_langs = ["ky", "ru", "en", "tr"]
    missing_langs = [l for l in needed_langs if not (trans_map.get(l) and trans_map[l].get("comment"))]

    if not missing_langs:
        data_dict["translations"] = json.dumps(trans_map, ensure_ascii=False)
        return data_dict

    source_lang = "ky"
    author_name = (data_dict.get("author_name") or "").strip()
    country = (data_dict.get("country") or "").strip()
    tour_name = (data_dict.get("tour_name") or "").strip()
    comment = (data_dict.get("comment") or "").strip()

    for l in needed_langs:
        if trans_map.get(l) and trans_map[l].get("comment"):
            source_lang = l
            if not comment:
                comment = str(trans_map[l].get("comment") or "")
            if not author_name:
                author_name = str(trans_map[l].get("author_name") or "")
            if not country:
                country = str(trans_map[l].get("country") or "")
            if not tour_name:
                tour_name = str(trans_map[l].get("tour_name") or "")
            break

    if not comment:
        data_dict["translations"] = json.dumps(trans_map, ensure_ascii=False)
        return data_dict

    if source_lang not in trans_map:
        trans_map[source_lang] = {
            "author_name": author_name,
            "country": country,
            "tour_name": tour_name,
            "comment": comment,
        }

    texts_to_translate = {
        "author_name": author_name,
        "country": country,
        "tour_name": tour_name,
        "comment": comment,
    }

    cache: dict[tuple[str, str], str] = {}
    tasks = []
    for field, txt in texts_to_translate.items():
        if txt and not (txt.startswith("http://") or txt.startswith("https://")):
            for tl in missing_langs:
                tasks.append((txt, tl))

    def _worker(task: tuple[str, str]) -> tuple[tuple[str, str], str]:
        t_text, t_target = task
        try:
            translated = google_translate_single(t_text, target_lang=t_target, source_lang=source_lang)
            if not translated:
                translated = offline_glossary_translate(t_text, target_lang=t_target, source_lang=source_lang)
            if translated:
                translated = apply_glossary_fixes(translated, t_target, t_text)
            return (task, translated or t_text)
        except Exception:
            return (task, t_text)

    if tasks:
        with ThreadPoolExecutor(max_workers=min(8, len(tasks))) as executor:
            futs = {executor.submit(_worker, t): t for t in tasks}
            for fut in as_completed(futs):
                try:
                    k, v = fut.result()
                    cache[k] = v
                except Exception:
                    pass

    for tl in missing_langs:
        trans_map[tl] = {
            "author_name": cache.get((author_name, tl), author_name),
            "country": cache.get((country, tl), country),
            "tour_name": cache.get((tour_name, tl), tour_name),
            "comment": cache.get((comment, tl), comment),
        }

    data_dict["translations"] = json.dumps(trans_map, ensure_ascii=False)
    return data_dict


@router.get("/", response_model=list[ReviewResponse])
def list_active_reviews(lang: Optional[str] = Query(None), db: Session = Depends(get_db)):
    statement = (
        select(Review)
        .where(Review.is_active.is_(True))
        .order_by(Review.id.desc())
    )
    items = db.scalars(statement).all()
    return [format_review_response(r, lang=lang) for r in items]


@router.get("/all", response_model=list[ReviewResponse])
def list_all_reviews(
    request: Request,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    statement = select(Review).order_by(Review.id.desc())
    items = db.scalars(statement).all()
    return [format_review_response(r) for r in items]


@router.post("/auto-translate", response_model=ReviewAutoTranslateResponse)
def auto_translate_review(
    payload: ReviewAutoTranslateRequest,
    admin: str = Depends(require_admin),
):
    src = (payload.source_lang or "ky").strip().lower()
    if src not in ["ky", "en", "ru", "tr"]:
        src = "ky"

    src_trans = {
        "author_name": (payload.author_name or "").strip(),
        "country": (payload.country or "").strip(),
        "tour_name": (payload.tour_name or "").strip(),
        "comment": (payload.comment or "").strip(),
    }

    out: dict[str, Any] = {src: src_trans}
    all_target_langs = [l for l in ["ky", "en", "ru", "tr"] if l != src]

    unique_texts: set[str] = set()
    for field in ["author_name", "country", "tour_name", "comment"]:
        val = src_trans.get(field, "")
        if val and not (val.startswith("http://") or val.startswith("https://")):
            unique_texts.add(val)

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
        with ThreadPoolExecutor(max_workers=min(8, len(tasks))) as executor:
            futs = {executor.submit(_worker, t): t for t in tasks}
            for fut in as_completed(futs):
                try:
                    k, v = fut.result()
                    cache[k] = v
                except Exception:
                    pass

    for tl in all_target_langs:
        trans_dict: dict[str, Any] = {}
        for field in ["author_name", "country", "tour_name", "comment"]:
            text_val = src_trans.get(field, "")
            if not text_val:
                trans_dict[field] = ""
            else:
                trans_dict[field] = cache.get((text_val, tl), text_val)
        out[tl] = trans_dict

    return ReviewAutoTranslateResponse(translations=out)


@router.post("/", response_model=ReviewResponse, status_code=201)
def create_review(
    data: ReviewCreate,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    data_dict = data.model_dump()
    data_dict = ensure_all_review_translations(data_dict)

    review = Review(**data_dict)
    db.add(review)
    db.commit()
    db.refresh(review)
    return format_review_response(review)


@router.put("/{review_id}", response_model=ReviewResponse)
def update_review(
    review_id: int,
    data: ReviewUpdate,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    review = db.get(Review, review_id)
    if not review:
        raise HTTPException(status_code=404, detail="Сын-пикир табылган жок")

    update_data = data.model_dump(exclude_unset=True)
    merged_data = {
        "author_name": update_data.get("author_name", review.author_name),
        "country": update_data.get("country", review.country),
        "tour_name": update_data.get("tour_name", review.tour_name),
        "comment": update_data.get("comment", review.comment),
        "translations": update_data.get("translations", review.translations),
    }
    merged_data = ensure_all_review_translations(merged_data)
    update_data["translations"] = merged_data["translations"]

    for key, value in update_data.items():
        setattr(review, key, value)

    db.commit()
    db.refresh(review)
    return format_review_response(review)


@router.delete("/{review_id}")
def delete_review(
    review_id: int,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    review = db.get(Review, review_id)
    if not review:
        raise HTTPException(status_code=404, detail="Сын-пикир табылган жок")

    db.delete(review)
    db.commit()
    return {"message": "Сын-пикир өчүрүлдү", "id": review_id}
