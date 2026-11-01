from __future__ import annotations

from datetime import datetime
from typing import Optional

from sqlalchemy import (
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    Numeric,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column

from database import Base


class TourDetail(Base):
    __tablename__ = "tour_details"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    tour_id: Mapped[int] = mapped_column(
        ForeignKey("tours.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        index=True,
    )

    country: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    category: Mapped[str] = mapped_column(String(100), default="Group Tour")
    group_size: Mapped[str] = mapped_column(
        String(100), default="Up to 10 persons"
    )
    difficulty: Mapped[str] = mapped_column(String(50), default="Easy")
    season: Mapped[str] = mapped_column(String(150), default="Year-round")
    overview_description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    hero_image: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    overview_image: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)


class TourDay(Base):
    __tablename__ = "tour_days"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    tour_id: Mapped[int] = mapped_column(
        ForeignKey("tours.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    day_number: Mapped[int] = mapped_column(Integer, nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    image_url: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    activities: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    altitude: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    walking_distance: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    transport_distance: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    accommodation: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)

    image_urls: Mapped[list[str]] = mapped_column(
    JSON,
    nullable=False,
    default=list,
)


class TourLocation(Base):
    __tablename__ = "tour_locations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    tour_id: Mapped[int] = mapped_column(
        ForeignKey("tours.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    city: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    image_url: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0)
    latitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    longitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True)


class TourInclusion(Base):
    __tablename__ = "tour_inclusions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    tour_id: Mapped[int] = mapped_column(
        ForeignKey("tours.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    title: Mapped[str] = mapped_column(String(250), nullable=False)


class TourExclusion(Base):
    __tablename__ = "tour_exclusions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    tour_id: Mapped[int] = mapped_column(
        ForeignKey("tours.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    title: Mapped[str] = mapped_column(String(250), nullable=False)


class TourExtraService(Base):
    __tablename__ = "tour_extra_services"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    tour_id: Mapped[int] = mapped_column(
        ForeignKey("tours.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    price: Mapped[float] = mapped_column(Numeric(10, 2), nullable=False, default=0)
    currency: Mapped[str] = mapped_column(String(3), default="USD")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
