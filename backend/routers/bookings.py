from __future__ import annotations

from typing import Optional
from fastapi import APIRouter, Body, Depends, HTTPException, Query, Request
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models.booking import Booking
from models.tour import Tour
from schemas.booking import BookingCreate, BookingResponse
from security import require_admin, get_client_ip, check_rate_limit
from services.email_service import send_booking_confirmation_email

router = APIRouter(prefix="/bookings", tags=["Bookings"])


class BookingStatusUpdate(BaseModel):
    status: Optional[str] = None
    admin_notes: Optional[str] = None


# Ziyaretçiler giriş yapmadan rezervasyon talebi gönderebilir
@router.post("/", response_model=BookingResponse, status_code=201)
def create_booking(
    data: BookingCreate,
    request: Request,
    db: Session = Depends(get_db),
):
    client_ip = get_client_ip(request)
    check_rate_limit(
        key=f"booking:{client_ip}",
        max_requests=15,
        window_seconds=60,
        detail="Өтө көп брондоо жөнөтүлдү. Сураныч, бир мүнөттөн кийин кайра аракет кылыңыз.",
    )
    tour = db.get(Tour, data.tour_id)

    if tour is None or not tour.is_active:
        raise HTTPException(
            status_code=404,
            detail="Tour not found or unavailable",
        )

    booking_data = data.model_dump(exclude={"hp"})
    booking = Booking(**booking_data)

    db.add(booking)
    db.commit()
    db.refresh(booking)

    return booking


# Yalnızca admin rezervasyonları listeleyebilir
@router.get("/", response_model=list[BookingResponse])
def list_bookings(
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    statement = select(Booking, Tour).outerjoin(Tour, Booking.tour_id == Tour.id).order_by(Booking.id.desc())
    results = db.execute(statement).all()
    bookings_out = []
    for booking, tour in results:
        resp = BookingResponse.model_validate(booking)
        if tour:
            resp.tour_title = tour.title
            try:
                price_val = float(tour.price) if tour.price else 0.0
            except (ValueError, TypeError):
                price_val = 0.0
            resp.tour_price = price_val
            resp.total_amount = round(price_val * booking.people_count, 2)
        bookings_out.append(resp)
    return bookings_out


# Yalnızca admin rezervasyon durumunu жана эскертүүлөрүн өзгөртө алат
@router.patch("/{booking_id}/status", response_model=BookingResponse)
def update_booking_status(
    booking_id: int,
    status: Optional[str] = Query(default=None),
    payload: Optional[BookingStatusUpdate] = Body(default=None),
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    allowed_statuses = {"pending", "contacted", "confirmed", "cancelled"}
    new_status = status or (payload.status if payload else None)

    booking = db.get(Booking, booking_id)
    if booking is None:
        raise HTTPException(
            status_code=404,
            detail="Booking not found",
        )

    status_changed_to_confirmed = False
    if new_status:
        if new_status not in allowed_statuses:
            raise HTTPException(
                status_code=400,
                detail="Status must be pending, contacted, confirmed, or cancelled",
            )
        if booking.status != "confirmed" and new_status == "confirmed":
            status_changed_to_confirmed = True
        booking.status = new_status

    if payload and payload.admin_notes is not None:
        booking.admin_notes = payload.admin_notes

    db.commit()
    db.refresh(booking)

    resp = BookingResponse.model_validate(booking)
    tour = db.get(Tour, booking.tour_id)
    tour_title = "Tour"
    total_amount = None
    if tour:
        tour_title = tour.title
        resp.tour_title = tour.title
        try:
            price_val = float(tour.price) if tour.price else 0.0
        except (ValueError, TypeError):
            price_val = 0.0
        resp.tour_price = price_val
        total_amount = round(price_val * booking.people_count, 2)
        resp.total_amount = total_amount

    # Send confirmation email if status was changed to confirmed and client has email
    if status_changed_to_confirmed and booking.email:
        try:
            send_booking_confirmation_email(
                to_email=booking.email,
                first_name=booking.first_name,
                last_name=booking.last_name,
                tour_title=tour_title,
                preferred_date=str(booking.preferred_date),
                people_count=booking.people_count,
                total_amount=total_amount,
                db_session=db,
            )
        except Exception as e:
            # Email delivery failure should not revert the status change
            pass

    return resp


# Yalnızca admin rezervasyonду өчүрө алат (спам же тесттерди тазалоо)
@router.delete("/{booking_id}", status_code=204)
def delete_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    booking = db.get(Booking, booking_id)
    if booking is None:
        raise HTTPException(status_code=404, detail="Booking not found")

    db.delete(booking)
    db.commit()
    return None
