from __future__ import annotations

from datetime import datetime
from typing import Any, List, Optional
from pydantic import BaseModel, Field


class AttractionTranslation(BaseModel):
    title: Optional[str] = ""
    category: Optional[str] = ""
    country: Optional[str] = ""
    location: Optional[str] = ""
    elevation: Optional[str] = ""
    distance: Optional[str] = ""
    best_season: Optional[str] = ""
    short_desc: Optional[str] = ""
    full_desc: Optional[str] = ""
    highlights: Optional[List[str]] = Field(default_factory=list)


class AttractionBase(BaseModel):
    slug: Optional[str] = None
    title: str
    country: str = "Kyrgyzstan"
    country_badge: Optional[str] = None
    category: str = "Landmark"
    type: str = "mountains"
    location: str = ""
    elevation: str = ""
    distance: str = ""
    best_season: str = ""
    tour_badge: str = ""
    short_desc: str = ""
    full_desc: str = ""
    highlights: List[str] = Field(default_factory=list)
    images: List[str] = Field(default_factory=list)
    tour_link: str = "group-tours.html"
    whatsapp_text: str = ""
    translations: dict[str, Any] = Field(default_factory=dict)
    is_active: bool = True
    sort_order: int = 0


class AttractionCreate(AttractionBase):
    pass


class AttractionUpdate(BaseModel):
    slug: Optional[str] = None
    title: Optional[str] = None
    country: Optional[str] = None
    country_badge: Optional[str] = None
    category: Optional[str] = None
    type: Optional[str] = None
    location: Optional[str] = None
    elevation: Optional[str] = None
    distance: Optional[str] = None
    best_season: Optional[str] = None
    tour_badge: Optional[str] = None
    short_desc: Optional[str] = None
    full_desc: Optional[str] = None
    highlights: Optional[List[str]] = None
    images: Optional[List[str]] = None
    tour_link: Optional[str] = None
    whatsapp_text: Optional[str] = None
    translations: Optional[dict[str, Any]] = None
    is_active: Optional[bool] = None
    sort_order: Optional[int] = None


class AttractionItem(AttractionBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class AttractionListResponse(BaseModel):
    items: List[AttractionItem]
    total: int


class AttractionAutoTranslateRequest(BaseModel):
    title: str
    category: Optional[str] = ""
    location: Optional[str] = ""
    elevation: Optional[str] = ""
    distance: Optional[str] = ""
    best_season: Optional[str] = ""
    short_desc: Optional[str] = ""
    full_desc: Optional[str] = ""
    highlights: Optional[List[str]] = Field(default_factory=list)
    source_lang: str = "ky"


class AttractionAutoTranslateResponse(BaseModel):
    translations: dict[str, Any]

