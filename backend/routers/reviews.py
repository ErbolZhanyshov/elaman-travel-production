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
    if "translations" in data_dict:
        if isinstance(data_dict["translations"], (dict, list)):
            data_dict["translations"] = json.dumps(data_dict["translations"], ensure_ascii=False)
        elif not isinstance(data_dict["translations"], str):
            data_dict["translations"] = "{}"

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
    if "translations" in update_data:
        if isinstance(update_data["translations"], (dict, list)):
            update_data["translations"] = json.dumps(update_data["translations"], ensure_ascii=False)
        elif not isinstance(update_data["translations"], str):
            update_data["translations"] = "{}"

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
