"""Сырое окружение сервиса: os.environ с дефолтами, словарём ENV_APP."""

import os


def create_service() -> dict:
    """Режим, секрет, разрешённые хосты и CORS-источники."""
    return {
        # dev-режим по умолчанию «0»; в docker задаётся SERVICE_DEBUG=1
        "DEBUG": os.environ.get("SERVICE_DEBUG", "0") == "1",
        "KEY": os.environ.get("SERVICE_KEY"),
        "ALLOWED": os.environ.get("SERVICE_ALLOWED"),
        "CORS": os.environ.get("SERVICE_CORS"),
    }


def create_log() -> dict:
    return {
        "LEVEL": os.environ.get("LOG_LEVEL"),
    }


def create_connect() -> dict:
    return {
        "NAME": os.environ.get("POSTGRES_NAME"),
        "USER": os.environ.get("POSTGRES_USER"),
        "PASSWORD": os.environ.get("POSTGRES_PASSWORD"),
        "HOST": os.environ.get("POSTGRES_HOST"),
        "PORT": os.environ.get("POSTGRES_PORT"),
    }


def create_celery() -> dict:
    return {
        "HOST": os.environ.get("REDIS_HOST"),
        "PORT": os.environ.get("REDIS_PORT"),
        "BROKER": os.environ.get("CELERY_BROKER"),
        "BACKEND": os.environ.get("CELERY_BACKEND"),
    }


def create_money() -> dict:
    return {
        # срок жизни денег (мин), после которого позиция считается истёкшей
        "EXPIRED": os.environ.get("MONEY_EXPIRED"),
        "HOST": os.environ.get("REDIS_HOST"),
        "PORT": os.environ.get("REDIS_PORT"),
        "BASE": os.environ.get("CACHE_BASE"),
    }


def create_jwt() -> dict:
    """Параметры JWT: секрет, алгоритм и сроки жизни токенов."""
    return {
        "SECRET_KEY": os.environ.get("JWT_SECRET_KEY"),
        "ALGORITHM_JWT": os.environ.get("JWT_ALGORITHM"),
        # access — в минутах, refresh — в днях
        "ACCESS_LIFETIME": os.environ.get("JWT_ACCESS_LIFETIME"),
        "REFRESH_LIFETIME": os.environ.get("JWT_REFRESH_LIFETIME"),
    }


ENV_APP: dict = {
    "CONNECT": create_connect(),
    "SERVICE": create_service(),
    "LOG": create_log(),
    "CELERY": create_celery(),
    "MONEY": create_money(),
    "AUTH": create_jwt(),
}
