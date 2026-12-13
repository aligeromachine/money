"""Версия проекта — единый источник: pyproject.toml.

Приоритет определения:
1. metadata установленного пакета (uv sync / pip install -e .);
2. секция [project].version из pyproject.toml, найденного вверх по
   дереву каталогов (запуск из исходников; в контейнере pyproject.toml
   монтируется рядом с /home/src — см. docker-compose.yml);
3. строка-fallback, если пакет не установлен и pyproject.toml не найден.
"""

import importlib.metadata
import tomllib
from functools import lru_cache
from pathlib import Path

FALLBACK_VERSION: str = "0.0.0+unknown"

PROJECT_NAME: str = "money"


def _from_metadata() -> str | None:
    try:
        return importlib.metadata.version(PROJECT_NAME)
    except importlib.metadata.PackageNotFoundError:
        return None


def _from_pyproject(start: Path) -> str | None:
    for parent in [start, *start.parents]:
        candidate = parent / "pyproject.toml"
        if candidate.is_file():
            try:
                with candidate.open("rb") as f:
                    return tomllib.load(f)["project"]["version"]
            except tomllib.TOMLDecodeError, KeyError, OSError:
                # найден чужой/битый pyproject.toml — выше не ищем
                return None
    return None


@lru_cache(maxsize=1)
def read_version(start: str | None = None) -> str:
    """Версия проекта; start — точка поиска pyproject.toml (для тестов)."""
    base = Path(start).resolve() if start else Path(__file__).resolve()

    version = _from_metadata()
    if version:
        return version

    version = _from_pyproject(base)
    if version:
        return version

    return FALLBACK_VERSION
