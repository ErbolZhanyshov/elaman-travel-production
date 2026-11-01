from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models.team_member import TeamMember
from schemas.team_member import TeamMemberCreate, TeamMemberResponse
from security import require_admin

router = APIRouter(prefix="/team-members", tags=["Team members"])


@router.get("/", response_model=list[TeamMemberResponse])
def list_public_team_members(db: Session = Depends(get_db)):
    statement = select(TeamMember).where(TeamMember.is_active.is_(True)).order_by(TeamMember.sort_order, TeamMember.id)
    return db.scalars(statement).all()


@router.get("/admin/all", response_model=list[TeamMemberResponse])
def list_all_team_members(db: Session = Depends(get_db), admin: str = Depends(require_admin)):
    statement = select(TeamMember).order_by(TeamMember.sort_order, TeamMember.id)
    return db.scalars(statement).all()


@router.post("/", response_model=TeamMemberResponse, status_code=201)
def create_team_member(data: TeamMemberCreate, db: Session = Depends(get_db), admin: str = Depends(require_admin)):
    member = TeamMember(**data.model_dump())
    db.add(member)
    db.commit()
    db.refresh(member)
    return member


@router.put("/{member_id}", response_model=TeamMemberResponse)
def update_team_member(member_id: int, data: TeamMemberCreate, db: Session = Depends(get_db), admin: str = Depends(require_admin)):
    member = db.get(TeamMember, member_id)
    if member is None:
        raise HTTPException(status_code=404, detail="Team member not found")
    for key, value in data.model_dump().items():
        setattr(member, key, value)
    db.commit()
    db.refresh(member)
    return member


@router.delete("/{member_id}", status_code=204)
def delete_team_member(member_id: int, db: Session = Depends(get_db), admin: str = Depends(require_admin)):
    member = db.get(TeamMember, member_id)
    if member is None:
        raise HTTPException(status_code=404, detail="Team member not found")
    db.delete(member)
    db.commit()
    return None
