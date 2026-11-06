from __future__ import annotations

import json
import os
import re
import ssl
import urllib.parse
import urllib.request
from typing import Dict, List, Optional, Tuple, Any
import httpx

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models.setting import SiteSetting
from security import require_admin

router = APIRouter(prefix="/translations", tags=["Translations"])

CUSTOM_TRANSLATIONS_KEY = "custom_translations"

# ============================================================================
# CENTRAL ASIA TOURISM GLOSSARY (Prevents mistranslation of proper nouns/terms)
# Each entry maps canonical terms across EN, RU, KY, TR
# ============================================================================
TOURISM_GLOSSARY = [
    {
        "en": "Issyk-Kul",
        "ru": "Иссык-Куль",
        "ky": "Ысык-Көл",
        "tr": "Issık Göl",
        "variants": ["ысык-көл", "ысык көл", "иссык-куль", "иссык куль", "issyk-kul", "issyk kul", "issık göl"],
    },
    {
        "en": "Song-Kul",
        "ru": "Сон-Куль",
        "ky": "Соң-Көл",
        "tr": "Son-Göl",
        "variants": ["соң-көл", "сон-көл", "сон-куль", "сон куль", "son-kul", "song-kul", "son-göl"],
    },
    {
        "en": "Sary-Chelek",
        "ru": "Сары-Челек",
        "ky": "Сары-Челек",
        "tr": "Sarı-Çelek",
        "variants": ["сары-челек", "sary-chelek", "sarı-çelek"],
    },
    {
        "en": "Ala-Archa",
        "ru": "Ала-Арча",
        "ky": "Ала-Арча",
        "tr": "Ala-Arça",
        "variants": ["ала-арча", "ala-archa", "ala-arça"],
    },
    {
        "en": "Jeti-Oguz",
        "ru": "Джети-Огуз",
        "ky": "Жети-Өгүз",
        "tr": "Ceti-Ögüz",
        "variants": ["жети-өгүз", "джети-огуз", "jeti-oguz", "dzheti-oguz", "ceti-ögüz"],
    },
    {
        "en": "Kel-Suu",
        "ru": "Кель-Суу",
        "ky": "Кел-Суу",
        "tr": "Kel-Suu",
        "variants": ["кел-суу", "кель-суу", "kel-suu"],
    },
    {
        "en": "Tash-Rabat",
        "ru": "Таш-Рабат",
        "ky": "Таш-Рабат",
        "tr": "Taş-Rabat",
        "variants": ["таш-рабат", "tash-rabat", "taş-rabat"],
    },
    {
        "en": "Ala-Kul",
        "ru": "Ала-Куль",
        "ky": "Ала-Көл",
        "tr": "Ala-Kul",
        "variants": ["ала-көл", "ала-куль", "ala-kul"],
    },
    {
        "en": "Altyn-Arashan",
        "ru": "Алтын-Арашан",
        "ky": "Алтын-Арашан",
        "tr": "Altın-Araşan",
        "variants": ["алтын-арашан", "altyn-arashan", "altın-araşan"],
    },
    {
        "en": "Skazka Canyon",
        "ru": "Каньон Сказка",
        "ky": "Жомок (Сказка) каньону",
        "tr": "Masal (Skazka) Kanyonu",
        "variants": ["сказка каньону", "каньон сказка", "skazka canyon", "fairytale canyon"],
    },
    {
        "en": "Burana Tower",
        "ru": "Башня Бурана",
        "ky": "Бурана мунарасы",
        "tr": "Burana Kulesi",
        "variants": ["бурана мунарасы", "башня бурана", "burana tower", "burana kulesi"],
    },
    {
        "en": "Chon-Kemin",
        "ru": "Чон-Кемин",
        "ky": "Чоң-Кемин",
        "tr": "Çon-Kemin",
        "variants": ["чоң-кемин", "чон-кемин", "chon-kemin", "çon-kemin"],
    },
    {
        "en": "Barskoon",
        "ru": "Барскоон",
        "ky": "Барскоон",
        "tr": "Barskoon",
        "variants": ["барскоон", "barskoon"],
    },
    {
        "en": "Karakol",
        "ru": "Каракол",
        "ky": "Каракол",
        "tr": "Karakol",
        "variants": ["каракол", "karakol"],
    },
    {
        "en": "Cholpon-Ata",
        "ru": "Чолпон-Ата",
        "ky": "Чолпон-Ата",
        "tr": "Çolpon-Ata",
        "variants": ["чолпон-ата", "cholpon-ata", "çolpon-ata"],
    },
    {
        "en": "Kochkor",
        "ru": "Кочкор",
        "ky": "Кочкор",
        "tr": "Koçkor",
        "variants": ["кочкор", "kochkor", "koçkor"],
    },
    {
        "en": "Bokonbaevo",
        "ru": "Боконбаево",
        "ky": "Бөкөнбаев",
        "tr": "Bökonbayevo",
        "variants": ["бөкөнбаев", "боконбаево", "bokonbaevo"],
    },
    {
        "en": "Arslanbob",
        "ru": "Арсланбоб",
        "ky": "Арсланбаб",
        "ky_alt": "Арстанбап",
        "tr": "Arslanbob",
        "variants": ["арсланбаб", "арстанбап", "арсланбоб", "arslanbob"],
    },
    {
        "en": "Sulaiman-Too",
        "ru": "Сулайман-Тоо",
        "ky": "Сулайман-Тоо",
        "tr": "Süleyman Dağı",
        "variants": ["сулайман-тоо", "sulaiman-too", "süleyman dağı"],
    },
    {
        "en": "Bishkek",
        "ru": "Бишкек",
        "ky": "Бишкек",
        "tr": "Bişkek",
        "variants": ["бишкек", "bishkek", "bişkek"],
    },
    {
        "en": "Osh",
        "ru": "Ош",
        "ky": "Ош",
        "tr": "Oş",
        "variants": ["ош шаары", "г. ош", "osh city"],
    },
    {
        "en": "Naryn",
        "ru": "Нарын",
        "ky": "Нарын",
        "tr": "Narın",
        "variants": ["нарын", "naryn", "narın"],
    },
    {
        "en": "Samarkand",
        "ru": "Самарканд",
        "ky": "Самарканд",
        "tr": "Semerkant",
        "variants": ["самарканд", "samarkand", "semerkant"],
    },
    {
        "en": "Bukhara",
        "ru": "Бухара",
        "ky": "Бухара",
        "tr": "Buhara",
        "variants": ["бухара", "bukhara", "buhara"],
    },
    {
        "en": "Tashkent",
        "ru": "Ташкент",
        "ky": "Ташкент",
        "tr": "Taşkent",
        "variants": ["ташкент", "tashkent", "taşkent"],
    },
    {
        "en": "Almaty",
        "ru": "Алматы",
        "ky": "Алматы",
        "tr": "Almatı",
        "variants": ["алматы", "almaty", "almatı"],
    },
    {
        "en": "Charyn Canyon",
        "ru": "Чарынский каньон",
        "ky": "Чарын каньону",
        "tr": "Çarın Kanyonu",
        "variants": ["чарын каньону", "чарынский каньон", "charyn canyon", "çarın kanyonu"],
    },
    {
        "en": "Kolsai",
        "ru": "Кольсай",
        "ky": "Көлсай",
        "tr": "Kolsay",
        "variants": ["көлсай", "кольсай", "kolsai", "kolsay"],
    },
    {
        "en": "Kaindy",
        "ru": "Каинды",
        "ky": "Кайыңды",
        "tr": "Kayındı",
        "variants": ["кайыңды", "каинды", "kaindy", "kayındı"],
    },
    {
        "en": "Kyrgyzstan",
        "ru": "Кыргызстан",
        "ky": "Кыргызстан",
        "tr": "Kırgızistan",
        "variants": ["кыргызстан", "kyrgyzstan", "kırgızistan"],
    },
    {
        "en": "Uzbekistan",
        "ru": "Узбекистан",
        "ky": "Өзбекстан",
        "tr": "Özbekistan",
        "variants": ["өзбекстан", "узбекистан", "uzbekistan", "özbekistan"],
    },
    {
        "en": "Kazakhstan",
        "ru": "Казахстан",
        "ky": "Казакстан",
        "tr": "Kazakistan",
        "variants": ["казакстан", "казахстан", "kazakhstan", "kazakistan"],
    },
    {
        "en": "Tien Shan",
        "ru": "Тянь-Шань",
        "ky": "Тянь-Шань",
        "tr": "Tanrı Dağları",
        "variants": ["тянь-шань", "tien shan", "tian shan", "tanrı dağları"],
    },
    {
        "en": "Hotel",
        "ru": "Гостиница",
        "ky": "Мейманкана",
        "tr": "Otel",
        "variants": ["мейманкана", "meimankana"],
    },
    {
        "en": "Guesthouse",
        "ru": "Гостевой дом",
        "ky": "Конок үйү",
        "tr": "Konukevi",
        "variants": ["конок үйү", "конок үй", "конок уйу", "конок уй", "guest house", "guesthouse"],
    },
    {
        "en": "Yurt",
        "ru": "Юрта",
        "ky": "Боз үй",
        "tr": "Yurt",
        "variants": ["боз үй", "боз уй", "yurt", "юрта"],
    },
    {
        "en": "Yurt camp",
        "ru": "Юрточный лагерь",
        "ky": "Боз үй лагери",
        "tr": "Yurt kampı",
        "variants": ["боз үй лагери", "боз уй лагери", "yurt camp", "юрточный лагерь"],
    },
    {
        "en": "Trekking / Hiking",
        "ru": "Пеший поход",
        "ky": "Жөө жүрүш",
        "tr": "Doğa yürüyüşü",
        "variants": ["жөө жүрүш", "жөө журуш", "hiking", "trekking"],
    },
    {
        "en": "Horseback riding",
        "ru": "Конная прогулка",
        "ky": "Ат минүү",
        "tr": "At binme",
        "variants": ["ат минүү", "ат минуу", "horseback riding"],
    },
    {
        "en": "Breakfast",
        "ru": "Завтрак",
        "ky": "Таңкы тамак",
        "tr": "Kahvaltı",
        "variants": ["таңкы тамак", "танкы тамак"],
    },
    {
        "en": "Lunch",
        "ru": "Обед",
        "ky": "Түшкү тамак",
        "tr": "Öğle yemeği",
        "variants": ["түшкү тамак", "тушку тамак"],
    },
    {
        "en": "Dinner",
        "ru": "Ужин",
        "ky": "Кечки тамак",
        "tr": "Akşam yemeği",
        "variants": ["кечки тамак"],
    },
]

# Common word/phrase dictionary for offline fallback translation
WORD_MAP = [
    {"en": "Tour", "ru": "Тур", "ky": "Тур", "tr": "Tur", "patterns": [r"\bтуру\b", r"\bтур\b", r"\btour\b", r"\bturu\b"]},
    {"en": "Expedition", "ru": "Экспедиция", "ky": "Экспедициясы", "tr": "Ekspedisyonu", "patterns": [r"\bэкспедициясы\b", r"\bэкспедиция\b", r"\bexpedition\b"]},
    {"en": "Lake", "ru": "Озеро", "ky": "Көлү", "tr": "Gölü", "patterns": [r"\bкөлү\b", r"\bкөл\b", r"\bозеро\b", r"\blake\b", r"\bgölü\b"]},
    {"en": "Lakes", "ru": "Озёра", "ky": "Көлдөрү", "tr": "Gölleri", "patterns": [r"\bкөлдөрү\b", r"\bкөлдөр\b", r"\bозера\b", r"\bозёра\b", r"\blakes\b"]},
    {"en": "Gorge", "ru": "Ущелье", "ky": "Капчыгайы", "tr": "Kanyonu", "patterns": [r"\bкапчыгайы\b", r"\bкапчыгай\b", r"\bущелье\b", r"\bgorge\b"]},
    {"en": "Canyon", "ru": "Каньон", "ky": "Каньону", "tr": "Kanyonu", "patterns": [r"\bканьону\b", r"\bканьон\b", r"\bcanyon\b"]},
    {"en": "Waterfall", "ru": "Водопад", "ky": "Шаркыратмасы", "tr": "Şelalesi", "patterns": [r"\bшаркыратмасы\b", r"\bшаркыратма\b", r"\bводопад\b", r"\bwaterfall\b"]},
    {"en": "Mountains", "ru": "Горы", "ky": "Тоолору", "tr": "Dağları", "patterns": [r"\bтоолору\b", r"\bтоолор\b", r"\bгоры\b", r"\bmountains\b"]},
    {"en": "and", "ru": "и", "ky": "жана", "tr": "ve", "patterns": [r"\bжана\b", r"\bи\b", r"\band\b", r"\bve\b"]},
]


def load_custom_translations(db: Session) -> Dict[str, Dict[str, str]]:
    row = db.scalar(select(SiteSetting).where(SiteSetting.key == CUSTOM_TRANSLATIONS_KEY))
    if not row or not row.value:
        return {}
    try:
        parsed = json.loads(row.value)
        if isinstance(parsed, dict):
            return parsed
    except Exception:
        pass
    return {}


def save_custom_translations_to_db(db: Session, data: Dict[str, Dict[str, str]]) -> None:
    row = db.scalar(select(SiteSetting).where(SiteSetting.key == CUSTOM_TRANSLATIONS_KEY))
    json_str = json.dumps(data, ensure_ascii=False)
    if row:
        row.value = json_str
    else:
        db.add(SiteSetting(key=CUSTOM_TRANSLATIONS_KEY, value=json_str))
    db.commit()


def detect_source_lang(text: str) -> str:
    s = text.lower()
    if any(ch in s for ch in ("ө", "ү", "ң")):
        return "ky"
    if any(ch in s for ch in ("ğ", "ş", "ı", "ç")):
        return "tr"
    if re.search(r"[а-яё]", s):
        # Kyrgyz tourism vocabulary & markers
        ky_patterns = (
            r"\b(жана|менен|үчүн|шаары|шаар|көлү|көл|көлдөрү|тоолору|тоо|капчыгайы|капчыгай|"
            r"туру|тур|боюнча|кооз|күн|саякат|саякаттоо|саякатчы|нарын|талас|баткен|ош|чуй|чүй|"
            r"эсте|көз|ирмем|жаратылышы|тунук|кереметтүү|өлкө|борбор|мүмкүнчүлүк|берет|таанышууга|"
            r"сиздерге|болосуздар|тоолор|жайлоо|жайлоосу|боз үй|боз|үй|үйү|конок|конок үйү|мейманкана|"
            r"чайкана|ашкана|дарыкана|кыргыз|кыргызстан|кыргызстандын|нарындын|ысык-көл|соң-көл|сары-челек|"
            r"ала-арча|жети-өгүз|кел-суу|таш-рабат|ала-көл|алтын-арашан|бурана|чоң-кемин|ашуусу|"
            r"ашуу|чокусу|чоку|шаркыратма|шаркыратмасы|дарыя|дарыясы|булак|булагы|тарыхый|маданий|"
            r"улуттук|тамак|таңкы|түшкү|кечки|жөө|жүрүш|ат|минүү|эс|алуу|айыл|айылы|район|району|"
            r"облус|облусу|программа|программасы|башталышы|аякташы|баасы|камтылган|камтылбаган|"
            r"кошумча|кызмат|кызматтар|гид|айдоочу|унаа|авто|кесипкөй|керемет|сонун|абдан|өтө|"
            r"көп|аз|бар|жок|болот|чыгуу|келүү|кетүү|көрүү|таанышуу)\b"
        )
        if re.search(ky_patterns, s):
            return "ky"
        # Check Kyrgyz common suffixes
        if re.search(r"(?:кана|дагы|деги|догу|дөгү|шаары|району|облусу|айылы|көлү|капчыгайы|жайлоосу|ашуусу|чокусу|тары|тери|тору|төрү|дары|дери|дору|дөрү)\b", s):
            return "ky"
        # Russian-specific common words
        if re.search(r"\b(и|в|на|с|по|для|о|об|от|до|из|к|не|что|как|это|город|озеро|горы|ущелье|перевал|район|область|гостиница|отель|завтрак|обед|ужин|тур|день|дни|маршрут|программа|включено|не включено|трансфер|водитель|время|стоимость)\b", s):
            return "ru"
        return "ky"
    return "en"


def is_suspicious_translit(translated_str: str, target_l: str, original_clean: str) -> bool:
    if not translated_str or not translated_str.strip():
        return True
    tr_lower = translated_str.strip().lower()
    orig_lower = original_clean.strip().lower()
    # English or Turkish must NEVER contain Cyrillic characters
    if target_l in ("en", "tr") and re.search(r"[а-яёөүң]", translated_str, re.IGNORECASE):
        return True
    # If source is Cyrillic, target shouldn't be verbatim identical if length > 3 and not in tourism glossary
    if re.search(r"[а-яёөүң]", original_clean, re.IGNORECASE):
        if target_l in ("en", "tr") and tr_lower == orig_lower:
            return True
        if tr_lower in ("meimankana", "meymankana"):
            return True
        if target_l == "ru" and tr_lower == "мейманкана":
            return True
    # English should NEVER contain phonetic Kyrgyz transliterations
    if target_l == "en":
        ky_translit_pat = (
            r"\b(sizderge|menen|zhana|kuldoru|koldoru|tooloru|zharatylyshy|zharatilyshy|"
            r"keremettuu|keremettüü|taanyshuuga|mumkunchuluk|mümkünchülük|beret|bolosuuzdar|"
            r"kyrgyzstandyn|kooz|tunuk|shaary|rayonu|oblusu|uchun|keluu|ketuu|korduk|"
            r"baruu|jolu|kunu|meimankana|meymankana)\b"
        )
        if re.search(ky_translit_pat, tr_lower):
            return True
    return False


def apply_glossary_fixes(text: str, target_lang: str, source_text: str) -> str:
    """Ensures Central Asian proper nouns match the exact tourism glossary in target_lang."""
    result = text
    src_lower = source_text.lower()
    for item in TOURISM_GLOSSARY:
        matched_in_source = any(v in src_lower for v in item["variants"])
        if matched_in_source:
            target_term = item.get(target_lang) or item["en"]
            # Also replace any variant that leaked into the translated output
            for v in item["variants"]:
                pattern = re.compile(re.escape(v), re.IGNORECASE)
                if pattern.search(result):
                    result = pattern.sub(target_term, result)

    # Post-translation structural fixes for common terms
    if target_lang == "en":
        result = re.sub(r"\bmeimankana\b", "Hotel", result, flags=re.I)
        result = re.sub(r"\b([A-Za-z\-]+)\s+shaary\b", r"\1 city", result, flags=re.I)
        result = re.sub(r"\b([A-Za-z\-]+)\s+rayonu\b", r"\1 district", result, flags=re.I)
        result = re.sub(r"\b([A-Za-z\-]+)\s+oblusu\b", r"\1 region", result, flags=re.I)
        if "боз үй" in src_lower or "боз уй" in src_lower:
            result = re.sub(r"\bgray house\b", "Yurt", result, flags=re.I)
    elif target_lang == "ru":
        result = re.sub(r"\bмейманкана\b", "Гостиница", result, flags=re.I)
        result = re.sub(r"\b([А-Яа-яЁё\-]+)\s+шаары\b", r"город \1", result, flags=re.I)
        result = re.sub(r"\b([А-Яа-яЁё\-]+)\s+району\b", r"\1 район", result, flags=re.I)
        if "боз үй" in src_lower or "боз уй" in src_lower:
            result = re.sub(r"\bсерый дом\b", "Юрта", result, flags=re.I)
    elif target_lang == "tr":
        result = re.sub(r"\bmeimankana\b", "Otel", result, flags=re.I)
        result = re.sub(r"\b([A-Za-z\-]+)\s+shaary\b", r"\1 şehri", result, flags=re.I)
        result = re.sub(r"\b([A-Za-z\-]+)\s+rayonu\b", r"\1 bölgesi", result, flags=re.I)
        if "боз үй" in src_lower or "боз уй" in src_lower:
            result = re.sub(r"\bgri ev\b", "Yurt", result, flags=re.I)

    return result


_GOOGLE_TRANSLATE_CACHE: Dict[Tuple[str, str, str], str] = {}


def get_gemini_api_key(db: Optional[Session] = None) -> Optional[str]:
    # 1. Environment variable
    env_k = (os.getenv("GEMINI_API_KEY") or "").strip()
    # 2. Database setting
    db_k = None
    if db is not None:
        try:
            row = db.scalar(select(SiteSetting).where(SiteSetting.key == "gemini_api_key"))
            if row and row.value and row.value.strip():
                db_k = row.value.strip()
        except Exception:
            pass
    else:
        try:
            from database import SessionLocal
            with SessionLocal() as s:
                row = s.scalar(select(SiteSetting).where(SiteSetting.key == "gemini_api_key"))
                if row and row.value and row.value.strip():
                    db_k = row.value.strip()
        except Exception:
            pass

    if db_k:
        return db_k
    if env_k:
        return env_k
    return None


def get_gemini_model(db: Optional[Session] = None) -> str:
    env_m = (os.getenv("GEMINI_MODEL") or "").strip()
    db_m = ""
    if db is not None:
        try:
            row = db.scalar(select(SiteSetting).where(SiteSetting.key == "gemini_model"))
            if row and row.value and row.value.strip():
                db_m = row.value.strip()
        except Exception:
            pass
    else:
        try:
            from database import SessionLocal
            with SessionLocal() as s:
                row = s.scalar(select(SiteSetting).where(SiteSetting.key == "gemini_model"))
                if row and row.value and row.value.strip():
                    db_m = row.value.strip()
        except Exception:
            pass
    return db_m or env_m or "gemini-3.5-flash"


def translate_batch_with_gemini(
    texts: List[str],
    source_lang: Optional[str] = None,
    api_key: Optional[str] = None,
    db: Optional[Session] = None,
) -> Dict[str, Dict[str, str]]:
    if not texts:
        return {}
    key = api_key or get_gemini_api_key(db)
    if not key or not key.strip():
        return {}

    user_model = get_gemini_model(db)
    models_to_try = [user_model]
    for m in ["gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-flash-latest"]:
        if m not in models_to_try:
            models_to_try.append(m)

    system_instruction = (
        "You are the official senior tourism translator for 'Elaman Travel', Kyrgyzstan's leading travel company.\n"
        "Your task: Translate every provided input string into exactly 4 languages:\n"
        "- 'ky': Kyrgyz (Кыргызча)\n"
        "- 'ru': Russian (Русский)\n"
        "- 'en': English\n"
        "- 'tr': Turkish (Türkçe)\n\n"
        "STRICT TOURISM TERMINOLOGY RULES:\n"
        "1. Central Asian proper nouns and locations MUST follow canonical forms:\n"
        "   - Ысык-Көл / Иссык-Куль / Issyk-Kul / Issık Göl\n"
        "   - Соң-Көл / Сон-Куль / Song-Kul / Son-Göl\n"
        "   - Сары-Челек / Сары-Челек / Sary-Chelek / Sarı-Çelek\n"
        "   - Таш-Рабат / Таш-Рабат / Tash-Rabat / Taş-Rabat\n"
        "   - Ала-Арча / Ала-Арча / Ala-Archa / Ala-Arça\n"
        "   - Жети-Өгүз / Джети-Огуз / Jeti-Oguz / Ceti-Ögüz\n"
        "   - Кел-Суу / Кель-Суу / Kel-Suu / Kel-Suu\n"
        "   - Алтын-Арашан / Алтын-Арашан / Altyn-Arashan / Altın-Araşan\n"
        "   - Жомок (Сказка) каньону / Каньон Сказка / Skazka Canyon / Masal Kanyonu\n"
        "   - Бурана / Башня Бурана / Burana Tower / Burana Kulesi\n"
        "   - Чоң-Кемин / Чон-Кемин / Chon-Kemin / Çon-Kemin\n"
        "   - Барскоон / Барскоон / Barskoon / Barskoon\n"
        "   - Каракол / Каракол / Karakol / Karakol\n"
        "   - боз үй = Yurt / Юрта / Yurt (NEVER 'gray house' or phonetic 'boz uy')\n"
        "   - мейманкана = Hotel / Гостиница / Otel (NEVER 'meimankana')\n"
        "   - жайлоо = Jailoo (highland pasture) / Джайлоо / Yayla\n"
        "   - конок үйү = Guesthouse / Гостевой дом / Konuk evi\n"
        "   - таңкы тамак = Breakfast / Завтрак / Kahvaltı\n"
        "   - түшкү тамак = Lunch / Обед / Öğle yemeği\n"
        "   - кечки тамак = Dinner / Ужин / Akşam yemeği\n"
        "   - ат минүү = Horseback riding / Верховая езда / At binme\n"
        "   - жөө жүрүш = Hiking / Пеший поход / Doğa yürüyüşü\n"
        "2. English and Turkish MUST NEVER contain Cyrillic characters or phonetic Kyrgyz transliterations.\n"
        "3. Preserve all numbers, distances (км, km, m), quotes, bullet points, and emoji.\n"
        "4. Return ONLY a single JSON object where the key 'translations' maps each input text to its 4 translations:\n"
        "{\n"
        '  "translations": {\n'
        '    "input_text": { "ky": "...", "ru": "...", "en": "...", "tr": "..." }\n'
        "  }\n"
        "}"
    )

    items_to_translate = [t.strip() for t in texts if t and t.strip()]
    if not items_to_translate:
        return {}

    user_prompt = "Translate these texts into 'ky', 'ru', 'en', 'tr':\n" + json.dumps(items_to_translate, ensure_ascii=False)

    payload = {
        "contents": [
            {
                "parts": [
                    {"text": system_instruction},
                    {"text": user_prompt},
                ]
            }
        ],
        "generationConfig": {
            "temperature": 0.1,
            "responseMimeType": "application/json",
        },
    }

    headers = {
        "Content-Type": "application/json",
        "x-goog-api-key": key.strip(),
    }

    for model_name in models_to_try:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={key.strip()}"
        try:
            with httpx.Client(timeout=30.0) as client:
                resp = client.post(url, json=payload, headers=headers)
                if resp.status_code == 200:
                    data = resp.json()
                    candidates = data.get("candidates") or []
                    if candidates:
                        text_part = candidates[0].get("content", {}).get("parts", [{}])[0].get("text", "")
                        clean_text = text_part.strip()
                        if clean_text.startswith("```"):
                            clean_text = re.sub(r"^```[a-zA-Z]*\n?", "", clean_text)
                            clean_text = re.sub(r"\n?```$", "", clean_text).strip()
                        parsed = json.loads(clean_text)
                        translations = parsed.get("translations") if isinstance(parsed, dict) and "translations" in parsed else parsed
                        out: Dict[str, Dict[str, str]] = {}
                        if isinstance(translations, dict):
                            for orig in items_to_translate:
                                entry = translations.get(orig)
                                if isinstance(entry, dict):
                                    out[orig] = {
                                        "ky": apply_glossary_fixes(str(entry.get("ky") or orig).strip(), "ky", orig),
                                        "ru": apply_glossary_fixes(str(entry.get("ru") or orig).strip(), "ru", orig),
                                        "en": apply_glossary_fixes(str(entry.get("en") or orig).strip(), "en", orig),
                                        "tr": apply_glossary_fixes(str(entry.get("tr") or orig).strip(), "tr", orig),
                                    }
                            if out:
                                return out
                elif resp.status_code == 404:
                    continue
                else:
                    print(f"Gemini API warning ({model_name}): status {resp.status_code} - {resp.text}")
        except Exception as e:
            print(f"Gemini translation error ({model_name}): {e}")

    return {}


def gemini_translate_single(text: str, target_lang: str, source_lang: str = "auto", api_key: Optional[str] = None) -> Optional[str]:
    if not text or not text.strip():
        return text
    clean_text = text.strip()
    cache_key = (clean_text, target_lang, "gemini")
    if cache_key in _GOOGLE_TRANSLATE_CACHE:
        return _GOOGLE_TRANSLATE_CACHE[cache_key]

    res = translate_batch_with_gemini([clean_text], source_lang=source_lang, api_key=api_key)
    if res and clean_text in res and res[clean_text].get(target_lang):
        tr = res[clean_text][target_lang]
        _GOOGLE_TRANSLATE_CACHE[cache_key] = tr
        return tr
    return None


def google_translate_single(text: str, target_lang: str, source_lang: str = "auto") -> Optional[str]:
    if not text or not text.strip():
        return text
    clean_text = text.strip()

    # Automatically resolve source language if auto was passed
    detected_sl = detect_source_lang(clean_text)
    effective_sl = source_lang if (source_lang and source_lang != "auto") else detected_sl

    if effective_sl == target_lang:
        return text

    cache_key = (clean_text, target_lang, effective_sl)
    if cache_key in _GOOGLE_TRANSLATE_CACHE:
        return _GOOGLE_TRANSLATE_CACHE[cache_key]

    # 0. If Google Gemini API is configured, use it for highest quality tourism translation
    gemini_key = get_gemini_api_key()
    if gemini_key:
        try:
            gem_tr = gemini_translate_single(clean_text, target_lang, source_lang=effective_sl, api_key=gemini_key)
            if gem_tr and not is_suspicious_translit(gem_tr, target_lang, clean_text):
                gem_tr = apply_glossary_fixes(gem_tr, target_lang, clean_text)
                _GOOGLE_TRANSLATE_CACHE[cache_key] = gem_tr
                return gem_tr
        except Exception:
            pass

    has_cyrillic = bool(re.search(r"[а-яёөүң]", clean_text, re.IGNORECASE))

    # Build fallback candidates list to avoid transliterations
    sources_to_try: list[str] = []
    if source_lang and source_lang != "auto":
        sources_to_try.append(source_lang)
    if detected_sl not in sources_to_try:
        sources_to_try.append(detected_sl)
    if "auto" not in sources_to_try:
        sources_to_try.append("auto")
    if has_cyrillic:
        if "ky" not in sources_to_try:
            sources_to_try.append("ky")
        if "ru" not in sources_to_try:
            sources_to_try.append("ru")

    ctx = ssl._create_unverified_context()

    for sl in sources_to_try:
        # 1. Primary: HTTP POST with urlencoded form body
        try:
            form_data = urllib.parse.urlencode({
                "client": "gtx",
                "sl": sl,
                "tl": target_lang,
                "dt": "t",
                "q": clean_text,
            }).encode("utf-8")
            req = urllib.request.Request(
                "https://translate.googleapis.com/translate_a/single",
                data=form_data,
                headers={
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
                    "Content-Type": "application/x-www-form-urlencoded;charset=utf-8",
                    "Accept": "*/*",
                },
            )
            with urllib.request.urlopen(req, context=ctx, timeout=10.0) as resp:
                payload = json.loads(resp.read().decode("utf-8"))
                if isinstance(payload, list) and payload and isinstance(payload[0], list):
                    translated = "".join(part[0] for part in payload[0] if part and part[0])
                    if translated and translated.strip():
                        if not is_suspicious_translit(translated, target_lang, clean_text):
                            res = apply_glossary_fixes(translated.strip(), target_lang, clean_text)
                            _GOOGLE_TRANSLATE_CACHE[cache_key] = res
                            return res
        except Exception:
            pass

        # 2. Secondary: HTTP GET query
        try:
            q = urllib.parse.quote(clean_text)
            url = f"https://translate.googleapis.com/translate_a/single?client=gtx&sl={sl}&tl={target_lang}&dt=t&q={q}"
            req = urllib.request.Request(
                url,
                headers={
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
                },
            )
            with urllib.request.urlopen(req, context=ctx, timeout=6.0) as resp:
                payload = json.loads(resp.read().decode("utf-8"))
                if isinstance(payload, list) and payload and isinstance(payload[0], list):
                    translated = "".join(part[0] for part in payload[0] if part and part[0])
                    if translated and translated.strip():
                        if not is_suspicious_translit(translated, target_lang, clean_text):
                            res = apply_glossary_fixes(translated.strip(), target_lang, clean_text)
                            _GOOGLE_TRANSLATE_CACHE[cache_key] = res
                            return res
        except Exception:
            pass

    # 3. Multiline fallback: split into paragraphs if entire block failed
    if "\n" in clean_text:
        paragraphs = clean_text.split("\n")
        translated_parts = []
        any_success = False
        for p in paragraphs:
            p_clean = p.strip()
            if not p_clean:
                translated_parts.append("")
                continue
            sub_tr = google_translate_single(p_clean, target_lang, effective_sl)
            if sub_tr:
                translated_parts.append(sub_tr)
                any_success = True
            else:
                translated_parts.append(p_clean)
        if any_success:
            res = apply_glossary_fixes("\n".join(translated_parts), target_lang, clean_text)
            _GOOGLE_TRANSLATE_CACHE[cache_key] = res
            return res

    # 4. Secondary fallback: MyMemory public API
    try:
        sl_mm = effective_sl or detect_source_lang(clean_text)
        if sl_mm != target_lang and target_lang in ("en", "ru", "tr"):
            q_enc = urllib.parse.quote(clean_text[:600])
            mm_url = f"https://api.mymemory.translated.net/get?q={q_enc}&langpair={sl_mm}|{target_lang}"
            mm_req = urllib.request.Request(mm_url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"})
            with urllib.request.urlopen(mm_req, context=ctx, timeout=7.0) as mm_resp:
                mm_data = json.loads(mm_resp.read().decode("utf-8"))
                mm_tr = mm_data.get("responseData", {}).get("translatedText")
                if mm_tr and mm_tr.strip() and not mm_tr.startswith("MYMEMORY WARNING"):
                    cand = apply_glossary_fixes(mm_tr.strip(), target_lang, clean_text)
                    # Check for Latin transliterated Kyrgyz gibberish leaking into EN
                    is_translit = is_suspicious_translit(cand, target_lang, clean_text)
                    if not is_translit:
                        _GOOGLE_TRANSLATE_CACHE[cache_key] = cand
                        return cand
    except Exception:
        pass

    # 5. Bridge fallback for Cyrillic -> EN / TR (ky -> ru -> en / tr)
    if has_cyrillic and target_lang in ("en", "tr") and effective_sl != "ru":
        try:
            ru_inter = google_translate_single(clean_text, target_lang="ru", source_lang="ky")
            if ru_inter and not is_suspicious_translit(ru_inter, "ru", clean_text):
                bridge_final = google_translate_single(ru_inter, target_lang=target_lang, source_lang="ru")
                if bridge_final and not is_suspicious_translit(bridge_final, target_lang, clean_text):
                    res = apply_glossary_fixes(bridge_final, target_lang, clean_text)
                    _GOOGLE_TRANSLATE_CACHE[cache_key] = res
                    return res
        except Exception:
            pass

    return None


OFFLINE_SENTENCE_MAP: list[dict[str, str]] = [
    {
        "ky": "Борбордук Азиянын жүрөгүндө?",
        "en": "In the heart of Central Asia?",
        "ru": "В самом сердце Центральной Азии?",
        "tr": "Orta Asya'nın Kalbinde mi?",
    },
    {
        "ky": "Борбордук Азиянын жүрөгүндө",
        "en": "In the heart of Central Asia",
        "ru": "В самом сердце Центральной Азии",
        "tr": "Orta Asya'nın Kalbinde",
    },
    {
        "ky": "Кыргызстан (Кыргыз Республикасы) — Борбордук Азиянын жүрөгүндө, Тянь-Шань жана Памир-Алай тоо системаларынын кучагында жайгашкан эгемендүү мамлекет. Өлкө түндүктөн Казакстан, батыштан Өзбекстан, түштүк-батыштан Тажикстан жана чыгыштан Кытай Эл Республикасы менен чектешет. Кыргызстан — өзүнүн тунук жаратылышы, бийик тоолору, бай көчмөн маданияты жана меймандостугу менен белгилүү.",
        "en": "Kyrgyzstan (Kyrgyz Republic) is a sovereign nation in the heart of Central Asia, embraced by the Tien Shan and Pamir-Alay mountain ranges. The country borders Kazakhstan to the north, Uzbekistan to the west, Tajikistan to the southwest, and the People's Republic of China to the east. Kyrgyzstan is renowned for its pristine natural beauty, soaring alpine peaks, rich nomadic culture, and warm hospitality.",
        "ru": "Кыргызстан (Кыргызская Республика) — суверенное государство в самом сердце Центральной Азии, расположенное в объятиях горных систем Тянь-Шаня и Памир-Алая. На севере страна граничит с Казахстаном, на западе — с Узбекистаном, на юго-западе — с Таджикистаном, а на востоке — с Китайской Народной Республикой. Кыргызстан славится своей первозданной природой, величественными горами, богатой кочевой культурой и радушным гостеприимством.",
        "tr": "Kırgızistan (Kırgız Cumhuriyeti) — Orta Asya'nın kalbinde, Tanrı Dağları ve Pamir-Alay sıradağlarının kucağında yer alan bağımsız bir devlettir. Ülke kuzeyde Kazakistan, batıda Özbekistan, güneybatıda Tacikistan ve doğuda Çin Halk Cumhuriyeti ile sınır komşusudur. Kırgızistan; el değmemiş berrak doğası, görkemli dağları, zengin göçebe kültürü ve sıcak misafirperverliği ile tanınır.",
    },
]


def offline_glossary_translate(text: str, target_lang: str, source_lang: str) -> str:
    if source_lang == target_lang:
        return text
    clean_text = text.strip()

    # 1. Match full sentences or questions first
    for item in OFFLINE_SENTENCE_MAP:
        for val in item.values():
            if clean_text.lower() == val.strip().lower():
                return item.get(target_lang) or item["en"]

    # 2. For multi-sentence paragraphs (more than 4 words), do NOT perform random single-word substitution
    # Random substitution breaks grammar and produces confusing hybrid text. Keep clean original instead.
    if len(clean_text.split()) > 4:
        return clean_text

    # 3. For short phrases (<= 4 words, badges, button labels), apply glossary and word map:
    res = text
    # Replace glossary terms (longest variants first)
    for item in TOURISM_GLOSSARY:
        target_term = item.get(target_lang) or item["en"]
        for v in sorted(item["variants"], key=len, reverse=True):
            res = re.sub(re.escape(v), target_term, res, flags=re.IGNORECASE)
    # Replace common tourism words
    for wm in WORD_MAP:
        target_w = wm.get(target_lang) or wm["en"]
        for pat in wm["patterns"]:
            res = re.sub(pat, target_w, res, flags=re.IGNORECASE)
    return res


def is_valid_translation_entry(entry: dict, source_text: str) -> bool:
    if not isinstance(entry, dict):
        return False
    for k in ("en", "ru", "ky", "tr"):
        val = (entry.get(k) or "").strip()
        if not val:
            return False

    src_has_cyrillic = bool(re.search(r"[а-яёөүң]", source_text, re.IGNORECASE))
    en_val = (entry.get("en") or "").strip()
    tr_val = (entry.get("tr") or "").strip()

    # English must NEVER contain Cyrillic characters
    if re.search(r"[а-яёөүң]", en_val, re.IGNORECASE):
        return False

    # If source is Cyrillic, Turkish must NEVER contain Cyrillic characters
    if src_has_cyrillic and re.search(r"[а-яёөүң]", tr_val, re.IGNORECASE):
        return False

    # If source has more than 3 words and has Cyrillic, English or Turkish must not be verbatim Russian/Kyrgyz
    if src_has_cyrillic and len(source_text.split()) > 3:
        if en_val.lower() == source_text.strip().lower() or tr_val.lower() == source_text.strip().lower():
            return False

    # Check for known transliterations that must be re-translated properly
    if en_val.lower() == "meimankana" or tr_val.lower() == "meimankana":
        return False
    if "shaary" in en_val.lower() or "rayonu" in en_val.lower() or "oblusu" in en_val.lower():
        return False

    return True


def translate_text_to_all_langs(
    text: str,
    existing_custom: Dict[str, Dict[str, str]],
    source_lang: Optional[str] = None,
) -> Dict[str, str]:
    clean = (text or "").strip()
    if not clean:
        return {"en": "", "ru": "", "ky": "", "tr": ""}

    valid_src = (source_lang or "").strip().lower()
    detected = detect_source_lang(clean)
    s_lower = clean.lower()
    has_cyrillic = bool(re.search(r"[а-яёөүң]", s_lower))
    has_ky_specific = any(ch in s_lower for ch in ("ө", "ү", "ң"))
    has_tr_specific = any(ch in s_lower for ch in ("ğ", "ş", "ı", "ç"))

    if has_ky_specific and valid_src != "ky":
        src_lang = "ky"
    elif has_tr_specific and valid_src != "tr":
        src_lang = "tr"
    elif has_cyrillic and valid_src in ("en", "tr"):
        src_lang = detected
    elif not has_cyrillic and valid_src in ("ky", "ru"):
        src_lang = detected
    elif valid_src in ("en", "ru", "ky", "tr"):
        src_lang = valid_src
    else:
        src_lang = detected

    if clean in existing_custom:
        entry = existing_custom[clean]
        if is_valid_translation_entry(entry, clean):
            res = {
                "en": entry["en"],
                "ru": entry["ru"],
                "ky": entry["ky"],
                "tr": entry["tr"],
            }
            res[src_lang] = clean
            return res

    out: Dict[str, str] = {}
    for lang in ("en", "ru", "ky", "tr"):
        if lang == src_lang:
            out[lang] = clean
        else:
            tr = google_translate_single(clean, lang, "auto")
            if not tr:
                tr = offline_glossary_translate(clean, lang, src_lang)
            out[lang] = tr or clean
    return out


def ensure_texts_translated(db: Session, texts: List[Optional[str]]) -> None:
    """Automatically translates and stores any new strings that are not yet in custom_translations."""
    try:
        existing = load_custom_translations(db)
        changed = False
        for raw in texts:
            clean = (raw or "").strip()
            if not clean:
                continue
            if clean not in existing or not all(existing[clean].get(k) for k in ("en", "ru", "ky", "tr")):
                existing[clean] = translate_text_to_all_langs(clean, existing)
                changed = True
        if changed:
            save_custom_translations_to_db(db, existing)
    except Exception:
        pass


class AutoTranslateRequest(BaseModel):
    texts: List[str]
    source_lang: Optional[str] = None
    force: Optional[bool] = False


class SaveTranslationsRequest(BaseModel):
    translations: Dict[str, Dict[str, str]]


class TestGeminiRequest(BaseModel):
    api_key: Optional[str] = None


@router.get("/custom")
def get_custom_translations(db: Session = Depends(get_db)):
    return load_custom_translations(db)


@router.post("/auto-translate")
def auto_translate_texts(
    body: AutoTranslateRequest,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    existing = load_custom_translations(db)
    result: Dict[str, Dict[str, str]] = {}
    valid_source = (body.source_lang or "").strip().lower()
    src_lang_param = valid_source if valid_source in ("en", "ru", "ky", "tr") else None
    force_retranslate = bool(body.force)

    needed_texts: list[str] = []
    for raw in body.texts:
        clean = (raw or "").strip()
        if not clean:
            continue
        if not force_retranslate and clean in existing and is_valid_translation_entry(existing[clean], clean):
            result[clean] = {
                "en": existing[clean].get("en", clean),
                "ru": existing[clean].get("ru", clean),
                "ky": existing[clean].get("ky", clean),
                "tr": existing[clean].get("tr", clean),
            }
        else:
            needed_texts.append(clean)
            # If the text is an arrow chain like "Кыргызстан → Ысык-Көл облусу → Ысык-Көл району", also translate each segment
            if re.search(r"→|->|➔", clean):
                for part in re.split(r"\s*(?:→|->|➔)\s*", clean):
                    p_clean = part.strip()
                    if p_clean and p_clean not in needed_texts and (force_retranslate or p_clean not in existing):
                        needed_texts.append(p_clean)

    # 1. Fast Batch Translation via Google Gemini AI Studio if key configured
    gemini_key = get_gemini_api_key(db)
    if gemini_key and needed_texts:
        try:
            gemini_results = translate_batch_with_gemini(needed_texts, source_lang=src_lang_param, api_key=gemini_key, db=db)
            for clean, trans in gemini_results.items():
                if trans and any(trans.values()):
                    result[clean] = trans
                    existing[clean] = trans
        except Exception as e:
            print(f"Notice: Gemini batch translation: {e}")

    # 2. For any remaining texts, fall back to individual translation
    for clean in needed_texts:
        if clean not in result or not all(result[clean].get(l) for l in ("en", "ru", "ky", "tr")):
            res = translate_text_to_all_langs(clean, existing, source_lang=src_lang_param)
            result[clean] = res
            existing[clean] = res

    save_custom_translations_to_db(db, existing)
    return {"translations": result}


@router.post("/test-gemini")
def test_gemini_connection(
    body: Optional[TestGeminiRequest] = None,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    key = (body.api_key if body else None) or get_gemini_api_key(db)
    if not key or not key.strip():
        return {
            "ok": False,
            "detail": "Gemini API ачкычы киргизиле элек. Google AI Studio'дон ачкыч алып, бул жерге жазыңыз.",
        }

    test_phrase = "Ысык-Көлгө жана Соң-Көлгө кош келиңиздер! Боз үйдө түнөп, керемет жаратылышка күбө болуңуз."
    res = translate_batch_with_gemini([test_phrase], source_lang="ky", api_key=key.strip(), db=db)
    if res and test_phrase in res and all(res[test_phrase].get(l) for l in ("ky", "ru", "en", "tr")):
        return {
            "ok": True,
            "message": "Gemini AI ийгиликтүү байланышты! 4 тилге тең өтө жогорку деңгээлде авто-которуу даяр.",
            "sample": res[test_phrase],
        }
    return {
        "ok": False,
        "detail": "Gemini API ачкычы менен байланыш ишке ашкан жок. Ачкычты текшерип, aistudio.google.com сайтынан кайра көчүрүп көрүңүз.",
    }


@router.post("/save")
def save_translations(
    body: SaveTranslationsRequest,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    existing = load_custom_translations(db)
    for orig_key, lang_map in (body.translations or {}).items():
        clean_key = (orig_key or "").strip()
        if not clean_key or not isinstance(lang_map, dict):
            continue
        cleaned_langs = {
            lang: (lang_map.get(lang) or "").strip()
            for lang in ("en", "ru", "ky", "tr")
            if (lang_map.get(lang) or "").strip()
        }
        if cleaned_langs:
            existing[clean_key] = {**existing.get(clean_key, {}), **cleaned_langs}
    save_custom_translations_to_db(db, existing)
    return {"message": "Котормолор ийгиликтүү сакталды", "count": len(existing)}
