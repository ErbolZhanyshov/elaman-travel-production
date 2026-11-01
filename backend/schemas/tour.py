
from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator


class TourCreate(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    slug: str = Field(min_length=2, max_length=220)
    description: str = Field(min_length=10)
    duration_days: int = Field(ge=1)
    price: Decimal = Field(ge=0)
    currency: Literal["USD", "KGS"] = "USD"
    is_active: bool = True
    is_discounted: bool = False
    discount_percent: int = Field(default=0, ge=0, le=90)
    category: Optional[str] = None
    country: Optional[str] = None

    @field_validator("slug")
    @classmethod
    def validate_slug(cls, value: str) -> str:
        value = value.strip().lower().replace(" ", "-")
        if not value:
            raise ValueError("Slug cannot be empty")
        return value

    @field_validator("discount_percent")
    @classmethod
    def validate_discount(cls, value: int, info):
        return value

    @field_validator("currency", mode="before")
    @classmethod
    def normalize_currency(cls, value):
        if isinstance(value, str):
            value = value.strip().upper()
            if value == "SOM":
                value = "KGS"
        return value


class TourResponse(TourCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    hero_image: Optional[str] = None
    overview_image: Optional[str] = None
    country: Optional[str] = None
    category: Optional[str] = None
    difficulty: Optional[str] = None
    season: Optional[str] = None
    group_size: Optional[str] = None
    location_summary: Optional[str] = None
    next_departure: Optional[str] = None
    bookings_count: int = 0
    confirmed_bookings_count: int = 0
    travelers_count: int = 0
    popularity_score: float = 0.0
    sales_rank: Optional[int] = None
    is_bestseller: bool = False
    badge_label: Optional[str] = None
    effective_price: Optional[float] = None


class TourDiscountUpdate(BaseModel):
    is_discounted: bool
    discount_percent: int = Field(default=0, ge=0, le=90)
