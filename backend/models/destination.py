from __future__ import annotations

from datetime import datetime

from sqlalchemy import Boolean, DateTime, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from database import Base


class Destination(Base):
    __tablename__ = "destinations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(120), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    flag: Mapped[str] = mapped_column(String(20), default="📍", nullable=False)
    flag_badge: Mapped[str] = mapped_column(String(150), default="", nullable=False)
    image_url: Mapped[str] = mapped_column(Text, default="", nullable=False)
    title: Mapped[str] = mapped_column(String(255), default="", nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    capital_hub: Mapped[str] = mapped_column(String(150), default="", nullable=False)
    best_season: Mapped[str] = mapped_column(String(150), default="", nullable=False)
    landscape: Mapped[str] = mapped_column(String(150), default="", nullable=False)
    top_highlights: Mapped[str] = mapped_column(String(255), default="", nullable=False)
    highlight_tags: Mapped[str] = mapped_column(Text, default="[]", nullable=False)
    cta_text: Mapped[str] = mapped_column(String(150), default="Explore Tours", nullable=False)
    cta_link: Mapped[str] = mapped_column(String(255), default="group-tours.html", nullable=False)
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
