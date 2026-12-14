
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models.tour import Tour
from models.tour_details import (
    TourDetail,
    TourDay,
    TourLocation,
    TourInclusion,
    TourExclusion,
    TourExtraService,
)
from schemas.tour_details import TourDetailsInput
from security import require_admin, is_admin_session
from routers.translations import ensure_texts_translated

router = APIRouter(prefix="/tours", tags=["Tour Details"])


def build_details(db: Session, tour_id: int):
    detail = db.scalar(
        select(TourDetail).where(TourDetail.tour_id == tour_id)
    )

    if detail is None:
        detail = TourDetail(tour_id=tour_id)
        db.add(detail)
        db.flush()

    days = db.scalars(
        select(TourDay)
        .where(TourDay.tour_id == tour_id)
        .order_by(TourDay.day_number)
    ).all()

    locations = db.scalars(
        select(TourLocation)
        .where(TourLocation.tour_id == tour_id)
        .order_by(TourLocation.sort_order, TourLocation.id)
    ).all()

    inclusions = db.scalars(
        select(TourInclusion)
        .where(TourInclusion.tour_id == tour_id)
        .order_by(TourInclusion.id)
    ).all()

    exclusions = db.scalars(
        select(TourExclusion)
        .where(TourExclusion.tour_id == tour_id)
        .order_by(TourExclusion.id)
    ).all()

    services = db.scalars(
        select(TourExtraService)
        .where(TourExtraService.tour_id == tour_id)
        .order_by(TourExtraService.id)
    ).all()

    return {
        "tour_id": tour_id,
        "country": detail.country,
        "category": detail.category,
        "group_size": detail.group_size,
        "difficulty": detail.difficulty,
        "season": detail.season,
        "overview_description": detail.overview_description,
        "hero_image": detail.hero_image,
        "overview_image": detail.overview_image,
        "days": [
            {
                "day_number": x.day_number,
                "title": x.title,
                "description": x.description,
                "image_url": x.image_url or (x.image_urls[0] if x.image_urls else None),
                "image_urls": x.image_urls or ([x.image_url] if x.image_url else []),
                "activities": x.activities,
                "altitude": x.altitude,
                "walking_distance": x.walking_distance,
                "transport_distance": x.transport_distance,
                "accommodation": x.accommodation,
            }
            for x in days
        ],
        "locations": [
            {
                "name": x.name,
                "city": x.city,
                "description": x.description,
                "image_url": x.image_url,
                "sort_order": x.sort_order,
                "latitude": x.latitude,
                "longitude": x.longitude,
            }
            for x in locations
        ],
        "inclusions": [x.title for x in inclusions],
        "exclusions": [x.title for x in exclusions],
        "extra_services": [
            {
                "title": x.title,
                "description": x.description,
                "price": x.price,
                "currency": x.currency,
                "is_active": x.is_active,
            }
            for x in services
        ],
    }


@router.get("/{tour_id}/details")
def get_tour_details(
    tour_id: int,
    request: Request,
    db: Session = Depends(get_db),
):
    tour = db.get(Tour, tour_id)

    if tour is None or (not tour.is_active and not is_admin_session(request)):
        raise HTTPException(status_code=404, detail="Tour not found")

    detail = db.scalar(
        select(TourDetail).where(TourDetail.tour_id == tour_id)
    )

    if detail is None:
        return {
            "tour_id": tour_id,
            "country": None,
            "category": "Group Tour",
            "group_size": "Up to 10 persons",
            "difficulty": "Easy",
            "season": "Year-round",
            "overview_description": tour.description,
            "hero_image": None,
            "overview_image": None,
            "days": [],
            "locations": [],
            "inclusions": [],
            "exclusions": [],
            "extra_services": [],
        }

    return build_details(db, tour_id)


@router.put("/{tour_id}/details")
def save_tour_details(
    tour_id: int,
    data: TourDetailsInput,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    tour = db.get(Tour, tour_id)

    if tour is None:
        raise HTTPException(status_code=404, detail="Tour not found")

    if len({x.day_number for x in data.days}) != len(data.days):
        raise HTTPException(
            status_code=422,
            detail="Each day number must be unique",
        )

    try:
        detail = db.scalar(
            select(TourDetail).where(TourDetail.tour_id == tour_id)
        )

        if detail is None:
            detail = TourDetail(tour_id=tour_id)
            db.add(detail)

        for field in (
            "country",
            "category",
            "group_size",
            "difficulty",
            "season",
            "overview_description",
            "hero_image",
            "overview_image",
        ):
            val = getattr(data, field)
            if field in ("hero_image", "overview_image") and isinstance(val, str):
                val = val.strip() or None
            setattr(detail, field, val)

        for model in (
            TourDay,
            TourLocation,
            TourInclusion,
            TourExclusion,
            TourExtraService,
        ):
            db.execute(
                model.__table__.delete().where(
                    model.tour_id == tour_id
                )
            )

        for item in data.days:
            day_dump = item.model_dump()
            urls = [u.strip() for u in (day_dump.get("image_urls") or []) if isinstance(u, str) and u.strip()]
            day_dump["image_urls"] = urls
            if urls:
                day_dump["image_url"] = urls[0]
            elif (day_dump.get("image_url") or "").strip():
                clean_single = day_dump["image_url"].strip()
                day_dump["image_url"] = clean_single
                day_dump["image_urls"] = [clean_single]
            else:
                day_dump["image_url"] = None
            db.add(TourDay(tour_id=tour_id, **day_dump))

        for item in data.locations:
            loc_data = item.model_dump(exclude={"id"})
            if isinstance(loc_data.get("image_url"), str):
                loc_data["image_url"] = loc_data["image_url"].strip() or None
            db.add(TourLocation(tour_id=tour_id, **loc_data))

        for title in data.inclusions:
            if title.strip():
                db.add(
                    TourInclusion(tour_id=tour_id, title=title.strip())
                )

        for title in data.exclusions:
            if title.strip():
                db.add(
                    TourExclusion(tour_id=tour_id, title=title.strip())
                )

        for item in data.extra_services:
            db.add(
                TourExtraService(tour_id=tour_id, **item.model_dump())
            )

        db.commit()

        texts_to_translate = [data.overview_description]
        for d in data.days:
            texts_to_translate.extend([d.title, d.description, d.accommodation])
            if d.activities:
                texts_to_translate.extend(d.activities)
        for loc in data.locations:
            texts_to_translate.extend([loc.name, loc.city, loc.description])
        texts_to_translate.extend(data.inclusions)
        texts_to_translate.extend(data.exclusions)
        for srv in data.extra_services:
            texts_to_translate.extend([srv.title, srv.description])
        ensure_texts_translated(db, texts_to_translate)

    except Exception:
        db.rollback()
        raise

    return build_details(db, tour_id)
