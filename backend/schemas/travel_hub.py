from __future__ import annotations

from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel


class TravelHubsHeader(BaseModel):
    badge: str = "Regional Highlights"
    title: str = "Most Popular Travel Hubs"
    subtitle: str = "Key regions where our guided expeditions and private journeys take place"


class TravelHubBase(BaseModel):
    title: str
    description: str
    icon: str = "🌊"
    image_url: str = ""
    sort_order: int = 0
    is_active: bool = True


class TravelHubCreate(TravelHubBase):
    pass


class TravelHubUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    icon: Optional[str] = None
    image_url: Optional[str] = None
    sort_order: Optional[int] = None
    is_active: Optional[bool] = None


class TravelHubItem(TravelHubBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class TravelHubsResponse(BaseModel):
    header: TravelHubsHeader
    items: List[TravelHubItem]

