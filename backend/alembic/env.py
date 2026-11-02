from __future__ import annotations

import os
import sys
from logging.config import fileConfig

from alembic import context
from sqlalchemy import engine_from_config, pool

BACKEND_ROOT = os.path.abspath(os.path.dirname(os.path.dirname(__file__)))
if BACKEND_ROOT not in sys.path:
    sys.path.insert(0, BACKEND_ROOT)

from database import Base, _normalize_database_url

# Import all models so Alembic can auto-generate migrations for the full schema.
from models.attraction import Attraction  # noqa: F401
from models.booking import Booking  # noqa: F401
from models.destination import Destination  # noqa: F401
from models.faq import FAQ  # noqa: F401
from models.private_inquiry import PrivateInquiry  # noqa: F401
from models.review import Review  # noqa: F401
from models.setting import SiteSetting  # noqa: F401
from models.team_member import TeamMember  # noqa: F401
from models.tour import Tour  # noqa: F401
from models.tour_departure import TourDeparture  # noqa: F401
from models.tour_details import (  # noqa: F401
    TourDay,
    TourDetail,
    TourExclusion,
    TourExtraService,
    TourInclusion,
    TourLocation,
)
from models.travel_hub import TravelHub  # noqa: F401

config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

candidate_db_url = os.getenv("DATABASE_URL")
if candidate_db_url:
    config.set_main_option("sqlalchemy.url", _normalize_database_url(candidate_db_url))
else:
    # This keeps local development compatible with the existing settings object when no env var is set.
    from database import settings

    config.set_main_option("sqlalchemy.url", _normalize_database_url(getattr(settings, "database_url", None)))

target_metadata = Base.metadata


def run_migrations_offline() -> None:
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        compare_type=True,
        compare_server_default=True,
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    connectable = engine_from_config(
        config.get_section(config.config_ini_section),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            compare_type=True,
            compare_server_default=True,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
