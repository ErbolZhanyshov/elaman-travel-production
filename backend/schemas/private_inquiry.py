from __future__ import annotations

import re
from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field, model_validator


class PrivateInquiryCreate(BaseModel):
    full_name: str = Field(min_length=1, max_length=200)
    phone: str = Field(min_length=3, max_length=80)
    email: EmailStr
    message: str | None = Field(default=None, max_length=5000)
    source_page: str | None = Field(default=None, max_length=100)
    hp: str | None = None  # Honeypot field for bot spam detection

    @model_validator(mode="before")
    @classmethod
    def normalize_inquiry_input(cls, data):
        if not isinstance(data, dict):
            return data
        d = dict(data)

        # Check honeypot: if filled, reject
        if d.get("hp") or d.get("website_url"):
            raise ValueError("Spam detected")

        # Sanitize text inputs from malicious scripts/HTML
        for key in ["full_name", "name", "first_name", "last_name", "phone", "message", "source_page"]:
            if key in d and isinstance(d[key], str):
                d[key] = re.sub(r"<[^>]+>", "", d[key]).strip()

        if not d.get("full_name"):
            name = d.get("name")
            if name:
                d["full_name"] = str(name).strip()
            elif d.get("first_name"):
                d["full_name"] = f"{d.get('first_name', '')} {d.get('last_name', '')}".strip()
            else:
                d["full_name"] = "Guest"
        return d


class PrivateInquiryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    first_name: str
    last_name: str
    phone: str
    email: str
    message: str | None
    source_page: str | None = None
    status: str
    admin_notes: str | None = None
    created_at: datetime
