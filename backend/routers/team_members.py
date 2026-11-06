from __future__ import annotations

import json
from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models.team_member import TeamMember
from schemas.team_member import (
    TeamMemberAutoTranslateRequest,
    TeamMemberAutoTranslateResponse,
    TeamMemberCreate,
    TeamMemberResponse,
)
from security import require_admin
from routers.translations import (
    apply_glossary_fixes,
    google_translate_single,
    offline_glossary_translate,
)

router = APIRouter(prefix="/team-members", tags=["Team members"])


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


def format_team_member_response(member: TeamMember, lang: Optional[str] = None) -> TeamMemberResponse:
    trans_map = parse_translations(getattr(member, "translations", None))

    name = member.name
    role = member.role
    bio = member.bio or ""
    experience = member.experience or ""
    languages = member.languages or ""

    if lang and isinstance(trans_map, dict):
        target = lang.strip().lower()
        if target == "kg":
            target = "ky"
        if target in trans_map and isinstance(trans_map[target], dict):
            lt = trans_map[target]
            if lt.get("name"):
                name = str(lt["name"])
            if lt.get("role"):
                role = str(lt["role"])
            if lt.get("bio"):
                bio = str(lt["bio"])
            if lt.get("experience"):
                experience = str(lt["experience"])
            if lt.get("languages"):
                languages = str(lt["languages"])

    return TeamMemberResponse(
        id=member.id,
        name=name,
        role=role,
        bio=bio,
        image_url=member.image_url,
        experience=experience,
        languages=languages,
        translations=trans_map,
        sort_order=member.sort_order,
        is_active=member.is_active,
    )


def ensure_all_team_member_translations(data_dict: dict[str, Any]) -> dict[str, Any]:
    raw_trans = data_dict.get("translations")
    trans_map = parse_translations(raw_trans)

    needed_langs = ["ky", "ru", "en", "tr"]
    missing_langs = [l for l in needed_langs if not (trans_map.get(l) and trans_map[l].get("role"))]

    if not missing_langs:
        data_dict["translations"] = json.dumps(trans_map, ensure_ascii=False)
        return data_dict

    source_lang = "ky"
    name = (data_dict.get("name") or "").strip()
    role = (data_dict.get("role") or "").strip()
    bio = (data_dict.get("bio") or "").strip()
    experience = (data_dict.get("experience") or "").strip()

    for l in needed_langs:
        if trans_map.get(l) and trans_map[l].get("role"):
            source_lang = l
            if not name:
                name = str(trans_map[l].get("name") or "")
            if not role:
                role = str(trans_map[l].get("role") or "")
            if not bio:
                bio = str(trans_map[l].get("bio") or "")
            if not experience:
                experience = str(trans_map[l].get("experience") or "")
            break

    if not role and not name:
        data_dict["translations"] = json.dumps(trans_map, ensure_ascii=False)
        return data_dict

    if source_lang not in trans_map:
        trans_map[source_lang] = {
            "name": name,
            "role": role,
            "bio": bio,
            "experience": experience,
        }

    texts_to_translate = {
        "name": name,
        "role": role,
        "bio": bio,
        "experience": experience,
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
            "name": cache.get((name, tl), name),
            "role": cache.get((role, tl), role),
            "bio": cache.get((bio, tl), bio),
            "experience": cache.get((experience, tl), experience),
        }

    data_dict["translations"] = json.dumps(trans_map, ensure_ascii=False)
    return data_dict


@router.get("/", response_model=list[TeamMemberResponse])
def list_public_team_members(lang: Optional[str] = Query(None), db: Session = Depends(get_db)):
    statement = select(TeamMember).where(TeamMember.is_active.is_(True)).order_by(TeamMember.sort_order, TeamMember.id)
    items = db.scalars(statement).all()
    return [format_team_member_response(m, lang=lang) for m in items]


@router.get("/admin/all", response_model=list[TeamMemberResponse])
def list_all_team_members(db: Session = Depends(get_db), admin: str = Depends(require_admin)):
    statement = select(TeamMember).order_by(TeamMember.sort_order, TeamMember.id)
    items = db.scalars(statement).all()
    return [format_team_member_response(m) for m in items]


@router.post("/auto-translate", response_model=TeamMemberAutoTranslateResponse)
def auto_translate_team_member(
    payload: TeamMemberAutoTranslateRequest,
    admin: str = Depends(require_admin),
):
    src = (payload.source_lang or "ky").strip().lower()
    if src not in ["ky", "en", "ru", "tr"]:
        src = "ky"

    src_trans = {
        "name": (payload.name or "").strip(),
        "role": (payload.role or "").strip(),
        "bio": (payload.bio or "").strip(),
        "experience": (payload.experience or "").strip(),
    }

    out: dict[str, Any] = {src: src_trans}
    all_target_langs = [l for l in ["ky", "en", "ru", "tr"] if l != src]

    unique_texts: set[str] = set()
    for field in ["name", "role", "bio", "experience"]:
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
        for field in ["name", "role", "bio", "experience"]:
            text_val = src_trans.get(field, "")
            if not text_val:
                trans_dict[field] = ""
            else:
                trans_dict[field] = cache.get((text_val, tl), text_val)
        out[tl] = trans_dict

    return TeamMemberAutoTranslateResponse(translations=out)


@router.post("/", response_model=TeamMemberResponse, status_code=201)
def create_team_member(data: TeamMemberCreate, db: Session = Depends(get_db), admin: str = Depends(require_admin)):
    data_dict = data.model_dump()
    data_dict = ensure_all_team_member_translations(data_dict)

    member = TeamMember(**data_dict)
    db.add(member)
    db.commit()
    db.refresh(member)
    return format_team_member_response(member)


@router.put("/{member_id}", response_model=TeamMemberResponse)
def update_team_member(member_id: int, data: TeamMemberCreate, db: Session = Depends(get_db), admin: str = Depends(require_admin)):
    member = db.get(TeamMember, member_id)
    if member is None:
        raise HTTPException(status_code=404, detail="Team member not found")

    data_dict = data.model_dump()
    merged_data = {
        "name": data_dict.get("name", member.name),
        "role": data_dict.get("role", member.role),
        "bio": data_dict.get("bio", member.bio),
        "experience": data_dict.get("experience", member.experience),
        "languages": data_dict.get("languages", member.languages),
        "translations": data_dict.get("translations", member.translations),
    }
    merged_data = ensure_all_team_member_translations(merged_data)
    data_dict["translations"] = merged_data["translations"]

    for key, value in data_dict.items():
        setattr(member, key, value)
    db.commit()
    db.refresh(member)
    return format_team_member_response(member)


@router.delete("/{member_id}", status_code=204)
def delete_team_member(member_id: int, db: Session = Depends(get_db), admin: str = Depends(require_admin)):
    member = db.get(TeamMember, member_id)
    if member is None:
        raise HTTPException(status_code=404, detail="Team member not found")
    db.delete(member)
    db.commit()
    return None
