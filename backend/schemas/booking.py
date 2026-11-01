from __future__ import annotations

import re
from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator
from pydantic import EmailStr

class BookingCreate(BaseModel):
    tour_id: int = Field(gt=0)
    first_name: str = Field(min_length=1, max_length=100)
    last_name: str = Field(min_length=1, max_length=100)
    phone: str = Field(min_length=3, max_length=40)
    preferred_date: date
    people_count: int = Field(default=1, ge=1, le=100)
    message: str | None = Field(default=None, max_length=5000)
    email: EmailStr | None = None
    hp: str | None = None  # Honeypot field for bot spam detection

    @model_validator(mode="before")
    @classmethod
    def normalize_booking_input(cls, data):
        if not isinstance(data, dict):
            return data
        d = dict(data)

        # Check honeypot: if filled, reject
        if d.get("hp") or d.get("website_url"):
            raise ValueError("Spam detected")

        # Sanitize text inputs from malicious scripts/HTML
        for key in ["first_name", "last_name", "full_name", "name", "phone", "message", "notes"]:
            if key in d and isinstance(d[key], str):
                d[key] = re.sub(r"<[^>]+>", "", d[key]).strip()

        # Normalize people_count
        if "people_count" not in d:
            d["people_count"] = d.get("participants_count") or d.get("guests") or d.get("adults") or 1
        try:
            d["people_count"] = max(1, min(100, int(d["people_count"])))
        except (ValueError, TypeError):
            d["people_count"] = 1

        # Normalize names
        if not d.get("first_name"):
            full = str(d.get("full_name") or d.get("name") or "").strip()
            if full:
                parts = full.split(None, 1)
                d["first_name"] = parts[0][:100]
                d["last_name"] = parts[1][:100] if len(parts) > 1 else "-"
            else:
                d["first_name"] = "Traveler"
                d["last_name"] = "-"
        if not d.get("last_name"):
            d["last_name"] = "-"

        # Normalize phone
        raw_phone = str(d.get("phone") or "").strip()
        # Clean up whitespace
        clean_phone = re.sub(r"[^\d+()\- ]", "", raw_phone).strip()
        d["phone"] = clean_phone or raw_phone

        # Normalize preferred_date
        pref = d.get("preferred_date")
        if isinstance(pref, str):
            pref_clean = pref.strip()
            # If format like 25.10.2026 or range like 25.10.2026 – 28.10.2026
            dot_match = re.search(r"(\d{2})\.(\d{2})\.(\d{4})", pref_clean)
            if dot_match:
                d["preferred_date"] = f"{dot_match.group(3)}-{dot_match.group(2)}-{dot_match.group(1)}"
            else:
                iso_match = re.search(r"\d{4}-\d{2}-\d{2}", pref_clean)
                if iso_match:
                    d["preferred_date"] = iso_match.group(0)

        # Normalize notes / message
        if not d.get("message") and d.get("notes"):
            d["message"] = str(d["notes"])

        return d


class BookingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    tour_id: int
    first_name: str
    last_name: str
    phone: str
    preferred_date: date
    people_count: int
    message: str | None = None
    status: str
    admin_notes: str | None = None
    created_at: datetime
    email: str | None = None
    tour_title: str | None = None
    tour_price: float | None = None
    total_amount: float | None = None
