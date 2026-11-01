from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models.tour import Tour
from models.tour_departure import TourDeparture
from schemas.tour_departure import (
    TourDepartureCreate,
    TourDepartureResponse,
)
from security import require_admin

router = APIRouter(
    prefix="/tours/{tour_id}/departures",
    tags=["Tour Departures"],
)


def get_tour_or_404(tour_id: int, db: Session) -> Tour:
    tour = db.get(Tour, tour_id)
    if tour is None:
        raise HTTPException(status_code=404, detail="Тур табылган жок")
    return tour


# Admin: turun tüm tarih aralıklarını görür.
@router.get("/", response_model=list[TourDepartureResponse])
def list_departures(
    tour_id: int,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    get_tour_or_404(tour_id, db)
    statement = (
        select(TourDeparture)
        .where(TourDeparture.tour_id == tour_id)
        .order_by(TourDeparture.start_date.asc())
    )
    return db.scalars(statement).all()


# Müşteri: yalnızca aktif ve henüz başlamamış tarihleri görür.
@router.get("/public", response_model=list[TourDepartureResponse])
def list_public_departures(
    tour_id: int,
    db: Session = Depends(get_db),
):
    tour = db.get(Tour, tour_id)
    if tour is None or not tour.is_active:
        raise HTTPException(
            status_code=404,
            detail="Tour not found or unavailable",
        )

    statement = (
        select(TourDeparture)
        .where(
            TourDeparture.tour_id == tour_id,
            TourDeparture.is_active.is_(True),
            TourDeparture.start_date >= date.today(),
        )
        .order_by(TourDeparture.start_date.asc())
    )
    return db.scalars(statement).all()


# Admin: yeni tarih aralığı ekler.
@router.post("/", response_model=TourDepartureResponse, status_code=201)
def create_departure(
    tour_id: int,
    data: TourDepartureCreate,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    get_tour_or_404(tour_id, db)

    departure = TourDeparture(
        tour_id=tour_id,
        **data.model_dump(),
    )
    db.add(departure)
    db.commit()
    db.refresh(departure)
    return departure


# Admin: tarih aralığını günceller.
@router.put("/{departure_id}", response_model=TourDepartureResponse)
def update_departure(
    tour_id: int,
    departure_id: int,
    data: TourDepartureCreate,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    departure = db.scalar(
        select(TourDeparture).where(
            TourDeparture.id == departure_id,
            TourDeparture.tour_id == tour_id,
        )
    )
    if departure is None:
        raise HTTPException(
            status_code=404,
            detail="Турдун чыгуу датасы табылган жок",
        )

    for key, value in data.model_dump().items():
        setattr(departure, key, value)

    db.commit()
    db.refresh(departure)
    return departure


# Admin: tarih aralığını siler.
@router.delete("/{departure_id}")
def delete_departure(
    tour_id: int,
    departure_id: int,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    departure = db.scalar(
        select(TourDeparture).where(
            TourDeparture.id == departure_id,
            TourDeparture.tour_id == tour_id,
        )
    )
    if departure is None:
        raise HTTPException(
            status_code=404,
            detail="Турдун чыгуу датасы табылган жок",
        )

    db.delete(departure)
    db.commit()
    return {"message": "Турдун чыгуу датасы ийгиликтүү өчүрүлдү"}