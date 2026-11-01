from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models.private_inquiry import PrivateInquiry
from schemas.private_inquiry import PrivateInquiryCreate, PrivateInquiryResponse
from security import require_admin, get_client_ip, check_rate_limit

router = APIRouter(prefix="/private-inquiries", tags=["private-inquiries"])


class StatusUpdate(BaseModel):
    status: Optional[str] = Field(default=None, pattern="^(new|contacted|confirmed|closed|cancelled)$")
    admin_notes: Optional[str] = None


@router.post("/", response_model=PrivateInquiryResponse, status_code=201)
def create_private_inquiry(
    payload: PrivateInquiryCreate,
    request: Request,
    db: Session = Depends(get_db),
):
    client_ip = get_client_ip(request)
    check_rate_limit(
        key=f"inquiry:{client_ip}",
        max_requests=15,
        window_seconds=60,
        detail="Өтө көп билдирүү жөнөтүлдү. Сураныч, бир мүнөттөн кийин кайра аракет кылыңыз.",
    )
    full_name = " ".join(payload.full_name.split())
    parts = full_name.split(" ", 1)
    first_name = parts[0]
    last_name = parts[1] if len(parts) > 1 else "-"
    inquiry = PrivateInquiry(
        first_name=first_name, last_name=last_name, phone=payload.phone.strip(),
        email=str(payload.email), message=(payload.message.strip() or None) if payload.message else None,
        source_page=(payload.source_page.strip() or None) if payload.source_page else None,
        status="new", created_at=datetime.now(),
    )
    db.add(inquiry)
    db.commit()
    db.refresh(inquiry)
    return inquiry


@router.get("/", response_model=list[PrivateInquiryResponse])
def list_private_inquiries(
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    return list(db.scalars(select(PrivateInquiry).order_by(PrivateInquiry.created_at.desc())).all())


@router.patch("/{inquiry_id}/status", response_model=PrivateInquiryResponse)
def update_private_inquiry_status(
    inquiry_id: int,
    payload: StatusUpdate,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    inquiry = db.get(PrivateInquiry, inquiry_id)
    if inquiry is None:
        raise HTTPException(status_code=404, detail="Message not found")
    if payload.status:
        inquiry.status = payload.status
    if payload.admin_notes is not None:
        inquiry.admin_notes = payload.admin_notes
    db.commit()
    db.refresh(inquiry)
    return inquiry


@router.delete("/{inquiry_id}", status_code=204)
def delete_private_inquiry(
    inquiry_id: int,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    inquiry = db.get(PrivateInquiry, inquiry_id)
    if inquiry is None:
        raise HTTPException(status_code=404, detail="Message not found")
    db.delete(inquiry)
    db.commit()
    return None
