from __future__ import annotations

from datetime import datetime

from sqlalchemy import Boolean, DateTime, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from database import Base


class Attraction(Base):
    __tablename__ = "attractions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(120), unique=True, index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    country: Mapped[str] = mapped_column(String(100), default="Kyrgyzstan", nullable=False, index=True)
    country_badge: Mapped[str] = mapped_column(String(120), default="📍 Kyrgyzstan", nullable=False)
    category: Mapped[str] = mapped_column(String(120), default="Landmark", nullable=False)
    type: Mapped[str] = mapped_column(String(60), default="mountains", nullable=False, index=True)
    location: Mapped[str] = mapped_column(String(255), default="", nullable=False)
    elevation: Mapped[str] = mapped_column(String(100), default="", nullable=False)
    distance: Mapped[str] = mapped_column(String(255), default="", nullable=False)
    best_season: Mapped[str] = mapped_column(String(255), default="", nullable=False)
    tour_badge: Mapped[str] = mapped_column(String(100), default="", nullable=False)
    short_desc: Mapped[str] = mapped_column(Text, default="", nullable=False)
    full_desc: Mapped[str] = mapped_column(Text, default="", nullable=False)
    highlights: Mapped[str] = mapped_column(Text, default="[]", nullable=False)
    images: Mapped[str] = mapped_column(Text, default="[]", nullable=False)
    tour_link: Mapped[str] = mapped_column(String(255), default="group-tours.html", nullable=False)
    whatsapp_text: Mapped[str] = mapped_column(String(255), default="", nullable=False)
    translations: Mapped[str] = mapped_column(Text, default="{}", nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False, index=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False, index=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        server_default=func.now(),
        default=datetime.utcnow,
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        server_default=func.now(),
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False,
    )
