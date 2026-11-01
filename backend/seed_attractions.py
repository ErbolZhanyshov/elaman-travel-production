import json
from pathlib import Path
from sqlalchemy.orm import Session
from models.attraction import Attraction

CURRENT_DIR = Path(__file__).resolve().parent
JSON_FILE = CURRENT_DIR / "extracted_attractions.json"


def seed_default_attractions(db: Session) -> None:
    if db.query(Attraction).count() > 0:
        return

    if not JSON_FILE.exists():
        return

    try:
        with open(JSON_FILE, "r", encoding="utf-8") as f:
            data = json.load(f)
    except Exception as e:
        print(f"Error loading attractions JSON: {e}")
        return

    for idx, item in enumerate(data):
        ky_title = item.get("kyTitle") or item.get("title", "")
        en_title = item.get("title", "")
        short_desc = item.get("shortDesc", "")
        full_desc = item.get("fullDesc", "")
        highlights = item.get("highlights", [])
        location = item.get("location", "")
        elevation = item.get("elevation", "")
        distance = item.get("distance", "")
        best_season = item.get("bestSeason", "")
        category = item.get("category", "")
        country = item.get("country", "")

        # Initial 4-language translations map
        translations = {
            "ky": {
                "title": ky_title,
                "category": category,
                "country": country,
                "location": location,
                "elevation": elevation,
                "distance": distance,
                "best_season": best_season,
                "short_desc": short_desc,
                "full_desc": full_desc,
                "highlights": highlights,
            },
            "en": {
                "title": en_title,
                "category": category,
                "country": country,
                "location": location,
                "elevation": elevation,
                "distance": distance,
                "best_season": best_season,
                "short_desc": short_desc,
                "full_desc": full_desc,
                "highlights": highlights,
            },
            "ru": {
                "title": en_title,
                "category": category,
                "country": country,
                "location": location,
                "elevation": elevation,
                "distance": distance,
                "best_season": best_season,
                "short_desc": short_desc,
                "full_desc": full_desc,
                "highlights": highlights,
            },
            "tr": {
                "title": en_title,
                "category": category,
                "country": country,
                "location": location,
                "elevation": elevation,
                "distance": distance,
                "best_season": best_season,
                "short_desc": short_desc,
                "full_desc": full_desc,
                "highlights": highlights,
            },
        }

        attraction = Attraction(
            slug=item.get("id", f"attraction-{idx + 1}"),
            title=en_title,
            country=country or "Kyrgyzstan",
            country_badge=item.get("countryBadge") or f"📍 {country}",
            category=category or "Landmark",
            type=item.get("type") or "mountains",
            location=location,
            elevation=elevation,
            distance=distance,
            best_season=best_season,
            tour_badge=item.get("tourBadge") or "",
            short_desc=short_desc,
            full_desc=full_desc,
            highlights=json.dumps(highlights, ensure_ascii=False),
            images=json.dumps(item.get("images", []), ensure_ascii=False),
            tour_link=item.get("tourLink") or "group-tours.html",
            whatsapp_text=item.get("whatsAppText") or "",
            translations=json.dumps(translations, ensure_ascii=False),
            is_active=True,
            sort_order=idx,
        )
        db.add(attraction)

    db.commit()
    print(f"Successfully seeded {len(data)} attractions.")

