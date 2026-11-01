from __future__ import annotations

from typing import Any, Optional
from pydantic import BaseModel, ConfigDict


class SettingItem(BaseModel):
    key: str
    value: str
    description: Optional[str] = None


class SettingsBulkUpdate(BaseModel):
    settings: dict[str, Any]
