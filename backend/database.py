from __future__ import annotations

from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

BACKEND_DIR = Path(__file__).resolve().parent
ENV_FILE = BACKEND_DIR / ".env"


def _normalize_database_url(raw_url: str | None) -> str:
    if not raw_url:
        return "postgresql+psycopg://localhost:5432/elamantravelsql"

    normalized = raw_url.strip()
    if normalized.startswith("postgres://"):
        return "postgresql+psycopg://" + normalized[len("postgres://") :]
    if normalized.startswith("postgresql://"):
        return "postgresql+psycopg://" + normalized[len("postgresql://") :]
    if normalized.startswith("postgresql+psycopg://"):
        return normalized
    return normalized


class Settings(BaseSettings):
    database_url: str = "postgresql+psycopg://localhost:5432/elamantravelsql"

    model_config = SettingsConfigDict(
        env_file=str(ENV_FILE),
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
settings.database_url = _normalize_database_url(getattr(settings, "database_url", None))


def _database_connect_args(database_url: str) -> dict:
    if not database_url.startswith(("postgresql://", "postgres://", "postgresql+psycopg://")):
        return {}
    lowered = database_url.lower()
    if any(host in lowered for host in (
        "localhost",
        "127.0.0.1",
     "host.docker.internal",
    )):
        return {}
    return {"sslmode": "require"}


engine = create_engine(
    settings.database_url,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20,
    connect_args=_database_connect_args(settings.database_url),
)

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False,
)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

