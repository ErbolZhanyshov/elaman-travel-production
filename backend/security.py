
from __future__ import annotations

import os
from pathlib import Path
import re
import secrets
import time
from collections import defaultdict
from dotenv import load_dotenv
from fastapi import HTTPException, Request, status
from pydantic_settings import BaseSettings, SettingsConfigDict

ENV_FILE = Path(__file__).resolve().parent / ".env"
load_dotenv(ENV_FILE)

LOCAL_DEV_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5500",
    "http://127.0.0.1:5500",
]


class AdminSettings(BaseSettings):
    admin_username: str
    admin_password: str
    session_secret_key: str

    model_config = SettingsConfigDict(
        env_file=str(ENV_FILE),
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = AdminSettings()

_ALLOWED_ORIGIN_RE = re.compile(
    r"^https?://(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)(:\d+)?$"
)

# Sliding-window rate limiting storage: {key: [timestamp, ...]}
_RATE_LIMIT_BUCKETS: dict[str, list[float]] = defaultdict(list)


def _normalize_origin(value: str | None) -> str | None:
    if not value:
        return None
    normalized = value.strip().rstrip("/")
    return normalized or None


def get_allowed_origins() -> set[str]:
    configured = os.getenv("CORS_ALLOWED_ORIGINS", "")
    origins: set[str] = set()

    for item in configured.split(","):
        normalized = _normalize_origin(item)
        if normalized:
            origins.add(normalized)

    if origins:
        return origins

    env_name = (os.getenv("ENVIRONMENT") or "development").strip().lower()
    if env_name == "production":
        return set()

    return set(LOCAL_DEV_ORIGINS)


def is_allowed_origin(origin: str | None) -> bool:
    """Validate that an Origin header matches an explicitly trusted origin or local dev origin."""
    if not origin:
        return False

    normalized = _normalize_origin(origin)
    if not normalized:
        return False

    allowed = get_allowed_origins()
    env_name = (os.getenv("ENVIRONMENT") or "development").strip().lower()

    if normalized in allowed:
        return True

    if env_name == "production":
        return False

    return bool(_ALLOWED_ORIGIN_RE.match(normalized))


def get_client_ip(request: Request) -> str:
    # Prefer trusted edge headers (Cloudflare / reverse proxy) over spoofable leftmost XFF
    cf_ip = request.headers.get("cf-connecting-ip")
    if cf_ip:
        return cf_ip.strip()
    true_client_ip = request.headers.get("true-client-ip")
    if true_client_ip:
        return true_client_ip.strip()
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        parts = [p.strip() for p in forwarded.split(",") if p.strip()]
        if parts:
            return parts[-1]
    if request.client and request.client.host:
        return request.client.host
    return "unknown"


_MAX_RATE_LIMIT_KEYS = 10000


def check_rate_limit(
    key: str,
    max_requests: int,
    window_seconds: int,
    detail: str = "Өтө көп аракет жасалды. Сураныч, бир аздан кийин кайра аракет кылыңыз.",
) -> None:
    """Enforce a sliding-window rate limit for brute-force & spam protection."""
    now = time.monotonic()
    if len(_RATE_LIMIT_BUCKETS) > _MAX_RATE_LIMIT_KEYS:
        # Prune stale keys to prevent unbounded memory growth
        stale_keys = [k for k, vals in _RATE_LIMIT_BUCKETS.items() if not vals or vals[-1] < now - 3600]
        for k in stale_keys:
            _RATE_LIMIT_BUCKETS.pop(k, None)
    cutoff = now - window_seconds
    bucket = [t for t in _RATE_LIMIT_BUCKETS[key] if t > cutoff]
    if len(bucket) >= max_requests:
        _RATE_LIMIT_BUCKETS[key] = bucket
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=detail,
        )
    bucket.append(now)
    _RATE_LIMIT_BUCKETS[key] = bucket


def clear_rate_limit(key: str) -> None:
    _RATE_LIMIT_BUCKETS.pop(key, None)


def is_admin_session(request: Request) -> bool:
    """Return True if the request has a valid authenticated admin session."""
    username = request.session.get("admin_username")
    if not username or not isinstance(username, str):
        return False
    return secrets.compare_digest(username, settings.admin_username)


def require_admin(request: Request) -> str:
    """Yalnızca geçerli admin oturumu olan kullanıcılara izin ver + CSRF Origin/Referer koruma."""
    if not is_admin_session(request):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Admin login required",
        )

    # Enforce strict Origin/Referer CSRF validation on all state-changing admin requests
    if request.method.upper() in {"POST", "PUT", "PATCH", "DELETE"}:
        origin = request.headers.get("origin")
        if origin:
            if not is_allowed_origin(origin):
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Invalid request origin",
                )
        else:
            referer = request.headers.get("referer")
            if referer:
                from urllib.parse import urlparse
                parsed = urlparse(referer)
                ref_origin = f"{parsed.scheme}://{parsed.netloc}" if parsed.scheme and parsed.netloc else ""
                if not is_allowed_origin(ref_origin):
                    raise HTTPException(
                        status_code=status.HTTP_403_FORBIDDEN,
                        detail="Invalid request referer",
                    )
            elif (os.getenv("ENVIRONMENT") or "development").strip().lower() == "production":
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Missing origin header",
                )

    return settings.admin_username

