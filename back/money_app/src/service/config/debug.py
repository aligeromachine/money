"""Режим отладки: SERVICE_DEBUG («1» — отладка)."""

from service.config.env import ENV_APP

CONFIG: dict = ENV_APP["SERVICE"]

DEBUG: bool = CONFIG["DEBUG"]
