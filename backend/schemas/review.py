from __future__ import annotations

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class ReviewCreate(BaseModel):
    author_name: str = Field(min_length=2, max_length=120)
    country: str = Field(default="Kyrgyzstan", max_length=80)
    rating: int = Field(default=5, ge=1, le=5)
    comment: str = Field(min_length=5, max_length=2000)
    avatar_url: Optional[str] = None
    tour_name: Optional[str] = None
    is_active: bool = True


class ReviewUpdate(BaseModel):
    author_name: Optional[str] = None
    country: Optional[str] = None
    rating: Optional[int] = Field(default=None, ge=1, le=5)
    comment: Optional[str] = None
    avatar_url: Optional[str] = None
    tour_name: Optional[str] = None
    is_active: Optional[bool] = None


class ReviewResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    author_name: str
    country: str
    rating: int
    comment: str
    avatar_url: Optional[str] = None
    tour_name: Optional[str] = None
    is_active: bool
    created_at: datetime
