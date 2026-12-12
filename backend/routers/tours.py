from __future__ import annotations

from datetime import date
import logging
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

logger = logging.getLogger(__name__)

from database import get_db
from models.booking import Booking
from models.tour import Tour
from models.tour_details import (
    TourDetail,
    TourLocation,
    TourDay,
    TourInclusion,
    TourExclusion,
    TourExtraService,
)
from models.tour_departure import TourDeparture
from schemas.tour import TourCreate, TourResponse, TourDiscountUpdate
from security import require_admin, is_admin_session
from routers.translations import ensure_texts_translated

router = APIRouter(prefix="/tours", tags=["Tours"])


def enrich_tours(db: Session, tours: list[Tour]) -> list[TourResponse]:
    if not tours:
        return []

    tour_ids = [t.id for t in tours]

    details = db.scalars(
        select(TourDetail).where(TourDetail.tour_id.in_(tour_ids))
    ).all()
    detail_map = {d.tour_id: d for d in details}

    locations = db.scalars(
        select(TourLocation)
        .where(TourLocation.tour_id.in_(tour_ids))
        .order_by(TourLocation.sort_order, TourLocation.id)
    ).all()
    loc_map: dict[int, list[str]] = {}
    for loc in locations:
        label = (loc.city or loc.name or "").strip()
        if label:
            bucket = loc_map.setdefault(loc.tour_id, [])
            if label not in bucket:
                bucket.append(label)

    departures = db.scalars(
        select(TourDeparture)
        .where(
            TourDeparture.tour_id.in_(tour_ids),
            TourDeparture.is_active.is_(True),
            TourDeparture.start_date >= date.today(),
        )
        .order_by(TourDeparture.start_date.asc())
    ).all()
    dep_map: dict[int, TourDeparture] = {}
    for dep in departures:
        if dep.tour_id not in dep_map:
            dep_map[dep.tour_id] = dep

    # Aggregate real booking & sales statistics per tour (excluding cancelled bookings)
    bookings = db.scalars(
        select(Booking).where(Booking.tour_id.in_(tour_ids))
    ).all()
    stats_map: dict[int, dict[str, int]] = {}
    for b in bookings:
        if b.status == "cancelled":
            continue
        st = stats_map.setdefault(
            b.tour_id,
            {"bookings": 0, "confirmed": 0, "pending": 0, "travelers": 0},
        )
        st["bookings"] += 1
        st["travelers"] += max(1, int(b.people_count or 1))
        if b.status == "confirmed":
            st["confirmed"] += 1
        else:
            st["pending"] += 1

    enriched: list[TourResponse] = []
    for t in tours:
        resp = TourResponse.model_validate(t)
        d = detail_map.get(t.id)
        if d:
            resp.hero_image = d.hero_image
            resp.overview_image = d.overview_image
            resp.country = d.country
            resp.category = d.category
            resp.difficulty = d.difficulty
            resp.season = d.season
            resp.group_size = d.group_size
        loc_names = loc_map.get(t.id, [])
        if loc_names:
            resp.location_summary = " → ".join(loc_names[:3])
        dep = dep_map.get(t.id)
        if dep and dep.start_date:
            resp.next_departure = dep.start_date.isoformat()

        # Effective price calculation (with discount if active)
        base_price = float(t.price or 0)
        if t.is_discounted and (t.discount_percent or 0) > 0:
            resp.effective_price = round(
                base_price * (1.0 - float(t.discount_percent) / 100.0), 2
            )
        else:
            resp.effective_price = round(base_price, 2)

        # Sales & popularity score algorithm
        st = stats_map.get(
            t.id, {"bookings": 0, "confirmed": 0, "pending": 0, "travelers": 0}
        )
        resp.bookings_count = st["bookings"]
        resp.confirmed_bookings_count = st["confirmed"]
        resp.travelers_count = st["travelers"]

        score = (
            (st["confirmed"] * 30.0)
            + (st["pending"] * 12.0)
            + (st["travelers"] * 5.0)
            + (15.0 if resp.next_departure else 0.0)
            + (8.0 if (t.is_discounted and (t.discount_percent or 0) > 0) else 0.0)
        )
        resp.popularity_score = round(score, 1)
        enriched.append(resp)

    # Compute sales_rank and bestseller badges among active tours
    active_sorted = sorted(
        [item for item in enriched if item.is_active],
        key=lambda x: (
            x.popularity_score,
            x.confirmed_bookings_count,
            x.travelers_count,
            x.bookings_count,
            x.id,
        ),
        reverse=True,
    )
    rank_map = {item.id: idx + 1 for idx, item in enumerate(active_sorted)}

    for item in enriched:
        rank = rank_map.get(item.id)
        item.sales_rank = rank
        if rank is not None and rank <= 3 and item.bookings_count > 0:
            item.is_bestseller = True

        if item.sales_rank == 1 and item.bookings_count > 0:
            item.badge_label = "🏆 #1 Bestseller"
        elif item.is_bestseller:
            item.badge_label = "🔥 Top Seller"
        elif item.is_discounted and (item.discount_percent or 0) > 0:
            item.badge_label = f"🔥 {item.discount_percent}% OFF"
        elif item.next_departure:
            item.badge_label = "📅 Guaranteed Date"
        else:
            item.badge_label = "✨ Popular Route"

    return enriched


def sort_enriched_tours(
    items: list[TourResponse],
    sort_by: Optional[str],
) -> list[TourResponse]:
    mode = (sort_by or "popular").strip().lower()
    if mode in {"popular", "bestselling", "top"}:
        return sorted(
            items,
            key=lambda x: (
                x.is_active,
                x.popularity_score,
                x.confirmed_bookings_count,
                x.travelers_count,
                x.bookings_count,
                x.id,
            ),
            reverse=True,
        )
    if mode == "upcoming":
        return sorted(
            items,
            key=lambda x: (
                0 if x.next_departure else 1,
                x.next_departure or "9999-12-31",
                -x.popularity_score,
                -x.id,
            ),
        )
    if mode == "discount":
        return sorted(
            items,
            key=lambda x: (
                bool(x.is_discounted and (x.discount_percent or 0) > 0),
                x.discount_percent or 0,
                x.popularity_score,
                x.id,
            ),
            reverse=True,
        )
    if mode == "price_asc":
        return sorted(items, key=lambda x: (x.effective_price or 0.0, -x.popularity_score))
    if mode == "price_desc":
        return sorted(items, key=lambda x: (x.effective_price or 0.0, x.popularity_score), reverse=True)
    if mode == "newest":
        return sorted(items, key=lambda x: x.id, reverse=True)
    return items


# Herkes aktif turları görüntüleyebilir; admin oturumu varsa tüm turları görebilir.
@router.get("/", response_model=list[TourResponse])
def list_tours(
    request: Request,
    active_only: Optional[bool] = None,
    sort: Optional[str] = Query(
        default=None,
        description="Sort algorithm: popular | bestselling | upcoming | discount | price_asc | price_desc | newest",
    ),
    category: Optional[str] = None,
    country: Optional[str] = None,
    limit: Optional[int] = Query(default=None, ge=1, le=100),
    db: Session = Depends(get_db),
):
    statement = select(Tour)
    show_all = (active_only is False and is_admin_session(request)) or (
        active_only is None and is_admin_session(request)
    )
    if not show_all:
        statement = statement.where(Tour.is_active.is_(True))
    statement = statement.order_by(Tour.id.desc())
    tours = list(db.scalars(statement).all())
    enriched = enrich_tours(db, tours)

    if country:
        c_norm = country.strip().lower()
        enriched = [
            t for t in enriched if (t.country or "").strip().lower() == c_norm
        ]

    if category:
        cat_norm = category.strip().lower()
        enriched = [
            t for t in enriched if cat_norm in (t.category or "").strip().lower()
        ]

    effective_sort = sort or ("newest" if show_all and active_only is None else "popular")
    sorted_list = sort_enriched_tours(enriched, effective_sort)

    if limit is not None:
        return sorted_list[:limit]
    return sorted_list


# Herkes aktif bir turun detayını görüntüleyebilir; admin pasif turu da görebilir.
@router.get("/{tour_id}", response_model=TourResponse)
def get_tour(
    tour_id: int,
    request: Request,
    db: Session = Depends(get_db),
):
    tour = db.get(Tour, tour_id)

    if tour is None or (not tour.is_active and not is_admin_session(request)):
        raise HTTPException(
            status_code=404,
            detail="Tour not found or unavailable",
        )

    return enrich_tours(db, [tour])[0]


# Yalnızca admin yeni tur ekleyebilir.
@router.post("/", response_model=TourResponse, status_code=201)
def create_tour(
    data: TourCreate,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    existing = db.scalar(
        select(Tour).where(Tour.slug == data.slug)
    )

    if existing:
        raise HTTPException(
            status_code=409,
            detail="A tour with this slug already exists",
        )

    tour_fields = data.model_dump(exclude={"category", "country"})
    tour = Tour(**tour_fields)
    db.add(tour)
    db.commit()
    db.refresh(tour)

    # Automatically set category / country in tour_details
    detail = db.scalar(select(TourDetail).where(TourDetail.tour_id == tour.id))
    cat = (data.category or "Group Tour").strip()
    cntry = (data.country or "Kyrgyzstan").strip()
    if not detail:
        detail = TourDetail(tour_id=tour.id, category=cat, country=cntry)
        db.add(detail)
    else:
        if data.category:
            detail.category = cat
        if data.country:
            detail.country = cntry
    db.commit()

    ensure_texts_translated(db, [tour.title, tour.description])

    return enrich_tours(db, [tour])[0]


# Yalnızca admin tur güncelleyebilir.
@router.put("/{tour_id}", response_model=TourResponse)
def update_tour(
    tour_id: int,
    data: TourCreate,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    tour = db.get(Tour, tour_id)

    if tour is None:
        raise HTTPException(
            status_code=404,
            detail="Tour not found",
        )

    duplicate = db.scalar(
        select(Tour).where(
            Tour.slug == data.slug,
            Tour.id != tour_id,
        )
    )

    if duplicate:
        raise HTTPException(
            status_code=409,
            detail="A tour with this slug already exists",
        )

    tour_fields = data.model_dump(exclude={"category", "country"})
    for key, value in tour_fields.items():
        setattr(tour, key, value)

    detail = db.scalar(select(TourDetail).where(TourDetail.tour_id == tour.id))
    if not detail:
        detail = TourDetail(
            tour_id=tour.id,
            category=(data.category or "Group Tour").strip(),
            country=(data.country or "Kyrgyzstan").strip(),
        )
        db.add(detail)
    else:
        if data.category:
            detail.category = data.category.strip()
        if data.country:
            detail.country = data.country.strip()

    db.commit()
    db.refresh(tour)
    ensure_texts_translated(db, [tour.title, tour.description])

    return enrich_tours(db, [tour])[0]


# Yalnızca admin turun indirim durumunu hızlıca güncelleyebilir.
@router.patch("/{tour_id}/discount", response_model=TourResponse)
def update_tour_discount(
    tour_id: int,
    data: TourDiscountUpdate,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    tour = db.get(Tour, tour_id)
    if tour is None:
        raise HTTPException(
            status_code=404,
            detail="Tour not found",
        )

    tour.is_discounted = data.is_discounted
    tour.discount_percent = data.discount_percent if data.is_discounted else 0
    db.commit()
    db.refresh(tour)
    return enrich_tours(db, [tour])[0]


# Yalnızca admin turu kalıcı катары өчүрө алат (fiziksel olarak silebilir).
@router.delete("/{tour_id}")
def delete_tour(
    tour_id: int,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    tour = db.get(Tour, tour_id)

    if tour is None:
        raise HTTPException(
            status_code=404,
            detail="Tour not found",
        )

    try:
        # Delete related dependent records explicitly
        db.query(TourDeparture).filter(TourDeparture.tour_id == tour_id).delete(synchronize_session=False)
        db.query(TourDay).filter(TourDay.tour_id == tour_id).delete(synchronize_session=False)
        db.query(TourLocation).filter(TourLocation.tour_id == tour_id).delete(synchronize_session=False)
        db.query(TourInclusion).filter(TourInclusion.tour_id == tour_id).delete(synchronize_session=False)
        db.query(TourExclusion).filter(TourExclusion.tour_id == tour_id).delete(synchronize_session=False)
        db.query(TourExtraService).filter(TourExtraService.tour_id == tour_id).delete(synchronize_session=False)
        db.query(TourDetail).filter(TourDetail.tour_id == tour_id).delete(synchronize_session=False)
        db.query(Booking).filter(Booking.tour_id == tour_id).delete(synchronize_session=False)

        db.delete(tour)
        db.commit()
    except Exception:
        db.rollback()
        logger.exception("Failed to delete tour id=%s", tour_id)
        raise HTTPException(
            status_code=500,
            detail="Турду өчүрүүдө ички ката чыкты.",
        )

    return {"message": "Tour deleted successfully", "id": tour_id}


# Yalnızca admin turun активдүүлүк абалын тез алмаштыра алат (активдүү / жигерсиз)
@router.patch("/{tour_id}/toggle-status", response_model=TourResponse)
def toggle_tour_status(
    tour_id: int,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    tour = db.get(Tour, tour_id)

    if tour is None:
        raise HTTPException(
            status_code=404,
            detail="Tour not found",
        )

    tour.is_active = not tour.is_active
    db.commit()
    db.refresh(tour)

    return enrich_tours(db, [tour])[0]
