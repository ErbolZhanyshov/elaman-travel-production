from __future__ import annotations

from typing import Any, Optional
from pydantic import BaseModel, ConfigDict, Field


class TeamMemberBase(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    role: str = Field(min_length=1, max_length=180)
    bio: str = ""
    image_url: str = ""
    experience: str = Field(default="", max_length=80)
    languages: str = Field(default="", max_length=240)
    translations: Optional[Any] = Field(default_factory=dict)
    sort_order: int = 0
    is_active: bool = True


class TeamMemberCreate(TeamMemberBase):
    pass


class TeamMemberResponse(TeamMemberBase):
    id: int
    model_config = ConfigDict(from_attributes=True)


class TeamMemberAutoTranslateRequest(BaseModel):
    name: str = ""
    role: str = ""
    bio: str = ""
    experience: str = ""
    source_lang: str = "ky"


class TeamMemberAutoTranslateResponse(BaseModel):
    translations: dict[str, Any]
