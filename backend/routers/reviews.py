from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models.review import Review
from schemas.review import ReviewCreate, ReviewUpdate, ReviewResponse
from security import require_admin

router = APIRouter(prefix="/reviews", tags=["Reviews"])


@router.get("/", response_model=list[ReviewResponse])
def list_active_reviews(db: Session = Depends(get_db)):
    statement = (
        select(Review)
        .where(Review.is_active.is_(True))
        .order_by(Review.id.desc())
    )
    return db.scalars(statement).all()


@router.get("/all", response_model=list[ReviewResponse])
def list_all_reviews(
    request: Request,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    statement = select(Review).order_by(Review.id.desc())
    return db.scalars(statement).all()


@router.post("/", response_model=ReviewResponse, status_code=201)
def create_review(
    data: ReviewCreate,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    review = Review(**data.model_dump())
    db.add(review)
    db.commit()
    db.refresh(review)
    return review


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
    for key, value in update_data.items():
        setattr(review, key, value)

    db.commit()
    db.refresh(review)
    return review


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
