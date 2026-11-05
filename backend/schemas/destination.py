from __future__ import annotations

from datetime import datetime
from typing import Any, List, Optional
from pydantic import BaseModel, Field


class DestinationTranslation(BaseModel):
    name: Optional[str] = ""
    title: Optional[str] = ""
    description: Optional[str] = ""
    capital_hub: Optional[str] = ""
    best_season: Optional[str] = ""
    landscape: Optional[str] = ""
    top_highlights: Optional[str] = ""
    highlight_tags: Optional[List[str]] = Field(default_factory=list)
    cta_text: Optional[str] = ""


class DestinationBase(BaseModel):
    slug: Optional[str] = None
    name: str
    flag: str = "📍"
    flag_badge: Optional[str] = None
    image_url: str = ""
    title: str = ""
    description: str = ""
    capital_hub: str = ""
    best_season: str = ""
    landscape: str = ""
    top_highlights: str = ""
    highlight_tags: List[str] = Field(default_factory=list)
    cta_text: str = "Explore Tours"
    cta_link: str = "group-tours.html"
    translations: dict[str, Any] = Field(default_factory=dict)
    is_active: bool = True
    sort_order: int = 0


class DestinationCreate(DestinationBase):
    pass


class DestinationUpdate(BaseModel):
    slug: Optional[str] = None
    name: Optional[str] = None
    flag: Optional[str] = None
    flag_badge: Optional[str] = None
    image_url: Optional[str] = None
    title: Optional[str] = None
    description: Optional[str] = None
    capital_hub: Optional[str] = None
    best_season: Optional[str] = None
    landscape: Optional[str] = None
    top_highlights: Optional[str] = None
    highlight_tags: Optional[List[str]] = None
    cta_text: Optional[str] = None
    cta_link: Optional[str] = None
    translations: Optional[dict[str, Any]] = None
    is_active: Optional[bool] = None
    sort_order: Optional[int] = None


class DestinationItem(DestinationBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class DestinationListResponse(BaseModel):
    items: List[DestinationItem]
    total: int


class DestinationAutoTranslateRequest(BaseModel):
    name: str
    title: Optional[str] = ""
    description: Optional[str] = ""
    capital_hub: Optional[str] = ""
    best_season: Optional[str] = ""
    landscape: Optional[str] = ""
    top_highlights: Optional[str] = ""
    highlight_tags: Optional[List[str]] = Field(default_factory=list)
    cta_text: Optional[str] = ""
    source_lang: str = "ky"


class DestinationAutoTranslateResponse(BaseModel):
    translations: dict[str, Any]
    source_lang: Optional[str] = "ky"


class BenefitItem(BaseModel):
    id: Optional[str] = None
    icon: str = "🏔️"
    text: str = ""
    translations: dict[str, str] = Field(default_factory=dict)


class DestinationPageContent(BaseModel):
    badge: str = "Central Asia Destinations"
    title: str = "Destinations"
    description: str = (
        "Choose a country and discover the incredible diversity of Central Asia — "
        "from high alpine passes to ancient Silk Road oasis cities"
    )
    section_badge: str = "Signature Lands"
    section_title: str = "Where Will Your Journey Take You?"
    benefits: List[BenefitItem] = Field(default_factory=list)
    translations: dict[str, Any] = Field(default_factory=dict)


class DestinationPageConfigResponse(BaseModel):
    is_published: bool = True
    has_unpublished_changes: bool = False
    active: DestinationPageContent
    draft: Optional[DestinationPageContent] = None
    last_published_at: Optional[str] = None


class DestinationPageConfigUpdateRequest(BaseModel):
    content: DestinationPageContent
    publish_now: bool = False


class DestinationPageAutoTranslateRequest(BaseModel):
    badge: str = ""
    title: str = ""
    description: str = ""
    section_badge: str = ""
    section_title: str = ""
    benefits: List[BenefitItem] = Field(default_factory=list)
    source_lang: str = "ky"


class DestinationPageAutoTranslateResponse(BaseModel):
    translations: dict[str, Any]
    benefits: List[BenefitItem]
