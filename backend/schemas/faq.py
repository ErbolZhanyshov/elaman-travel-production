from __future__ import annotations

from typing import Any, Optional

from pydantic import BaseModel, ConfigDict, Field


class FAQTranslationInput(BaseModel):
    model_config = ConfigDict(extra='ignore')
    question: Optional[str] = None
    answer: Optional[str] = None


class FAQCreate(BaseModel):
    model_config = ConfigDict(extra='ignore')
    question: str = Field(..., min_length=1)
    answer: str = Field(..., min_length=1)
    section: str = 'general'
    target_sections: list[str] = Field(default_factory=list)
    translations: dict[str, FAQTranslationInput] = Field(default_factory=dict)
    is_active: bool = True
    sort_order: int = 0


class FAQUpdate(FAQCreate):
    pass


class FAQItem(BaseModel):
    id: int
    section: str
    target_sections: list[str]
    question: str
    answer: str
    translations: dict[str, Any]
    is_active: bool
    sort_order: int


class FAQListResponse(BaseModel):
    items: list[FAQItem]


class FAQTranslateRequest(BaseModel):
    model_config = ConfigDict(extra='ignore')
    question: str = Field(..., min_length=1)
    answer: str = Field(..., min_length=1)
    source_lang: str = 'ky'


class FAQTranslateResponse(BaseModel):
    translations: dict[str, FAQTranslationInput]
