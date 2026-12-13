"""Настройки pytest: env-дефолты до импорта service.settings и замены инфраструктуры.

service.config.env читает os.environ один раз при импорте, а часть значений
обязательна (int(None) падает). Поэтому дефолты задаём заранее, потом
переиспользуем продовые настройки целиком и точечно подменяем то, что в тестах
не должно трогать реальную инфраструктуру (логи в файлы, media, celery).
"""

import os
import tempfile

# ─── env-дефолты до импорта настроек ─────────────────────────────────
os.environ.setdefault("SERVICE_KEY", "test-service-key-0123456789abcdef")
os.environ.setdefault("JWT_SECRET_KEY", "test-jwt-secret-0123456789abcdef")
os.environ.setdefault("JWT_ALGORITHM", "HS256")
os.environ.setdefault("JWT_ACCESS_LIFETIME", "25")
os.environ.setdefault("JWT_REFRESH_LIFETIME", "7")
os.environ.setdefault("REDIS_PORT", "6379")
os.environ.setdefault("CACHE_BASE", "2")
os.environ.setdefault("MONEY_EXPIRED", "10")
os.environ.setdefault("LOG_LEVEL", "INFO")

# Postgres для тестов: поднимает рецепт just test (одноразовый контейнер на 55432).
# Значения из окружения (заданные just-рецептом из back/env/postgres.env) приоритетнее.
os.environ.setdefault("POSTGRES_NAME", "money_db")
os.environ.setdefault("POSTGRES_USER", "money")
os.environ.setdefault("POSTGRES_PASSWORD", "money")
os.environ.setdefault("POSTGRES_HOST", "localhost")
os.environ.setdefault("POSTGRES_PORT", "55432")

from service.settings import *  # noqa: E402,F401,F403
from service.settings import (  # noqa: F401  # явный реэкспорт: звёздочка не показывает имена линтеру
    ALLOWED_HOSTS,
    AUTHENTICATION_BACKENDS,
    DATABASES,
    INSTALLED_APPS,
    MIDDLEWARE,
    ROOT_URLCONF,
    TEMPLATES,
)

# ─── замены под тесты ────────────────────────────────────────────────
# Логи только в консоль: продовые RotatingFileHandler пишут в /home/data/media/log
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {"std": {"format": "%(levelname)s %(name)s %(message)s"}},
    "handlers": {"console": {"class": "logging.StreamHandler", "formatter": "std"}},
    "root": {"handlers": ["console"], "level": os.environ.get("LOG_LEVEL", "INFO")},
}

# Файловые помощники libs.django.func пишут в MEDIA_ROOT — в тестах во временную папку
MEDIA_ROOT = os.path.join(tempfile.gettempdir(), "money_test_media")
STATIC_ROOT = os.path.join(tempfile.gettempdir(), "money_test_static")

# Celery не используется в тестах: задачи исполняются синхронно, брокер — в памяти
CELERY_TASK_ALWAYS_EAGER = True
CELERY_BROKER_URL = "memory://"
