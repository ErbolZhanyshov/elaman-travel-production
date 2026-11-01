from __future__ import annotations

from decimal import Decimal

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class TourDayInput(BaseModel):
    day_number: int = Field(ge=1)
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1)
    image_url: str | None = None
    image_urls: list[str] = Field(default_factory=list)
    activities: str | None = None
    altitude: str | None = None
    walking_distance: str | None = None
    transport_distance: str | None = None
    accommodation: str | None = None


class TourLocationInput(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: int | None = None
    name: str = Field(min_length=1, max_length=200)
    city: str | None = None
    description: str | None = None
    image_url: str | None = None
    sort_order: int = 0
    latitude: float | None = None
    longitude: float | None = None


class TourExtraServiceInput(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str | None = None
    price: Decimal = Field(ge=0)
    currency: str = Field(default="USD", pattern="^(USD|KGS|TRY|EUR)$")
    is_active: bool = True


class TourDetailsInput(BaseModel):
    country: str = Field(default="Kyrgyzstan", min_length=1, max_length=100)
    category: str = Field(default="Group Tour", min_length=1, max_length=100)
    group_size: str = "Up to 10 persons"
    difficulty: str = Field(default="Easy", min_length=1, max_length=80)
    season: str = Field(default="Year-round", min_length=1, max_length=150)
    overview_description: str | None = None
    hero_image: str | None = None
    overview_image: str | None = None

    days: list[TourDayInput] = Field(default_factory=list)
    locations: list[TourLocationInput] = Field(default_factory=list)
    inclusions: list[str] = Field(default_factory=list)
    exclusions: list[str] = Field(default_factory=list)
    extra_services: list[TourExtraServiceInput] = Field(default_factory=list)


class TourDetailsResponse(TourDetailsInput):
    model_config = ConfigDict(from_attributes=True)
    tour_id: int
